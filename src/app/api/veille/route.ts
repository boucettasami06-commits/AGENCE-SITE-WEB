import { NextResponse } from "next/server";
import { searchBusinesses } from "@/lib/providers";
import { billingView, charge } from "@/lib/billing/server";
import { allow } from "@/lib/rate-limit";
import { getRepo } from "@/lib/session";
import type { Business, DataSource, Watch } from "@/lib/types";

export const maxDuration = 120;

/** Une veille repasse au plus une fois toutes les vingt heures. */
const EVERY_MS = 20 * 3600 * 1000;
/** Veilles traitées par appel (chaque recherche complète prend une dizaine de secondes). */
const PER_CALL = 3;

/**
 * Passage des veilles de l'utilisateur : chaque recherche enregistrée est relancée, et les commerces qui n'y figuraient
 * pas la dernière fois sont signalés (gardés sur la veille, ajoutés aux prospects s'ils ont un numéro, et un rappel est créé).
 * Appelé par l'application à l'ouverture de l'outil, au plus une fois par jour et par personne.
 */
export async function POST() {
  let repo: Awaited<ReturnType<typeof getRepo>>["repo"];
  let session: Awaited<ReturnType<typeof getRepo>>["session"];
  try {
    ({ repo, session } = await getRepo());
  } catch {
    return NextResponse.json({ error: "Session expirée." }, { status: 401 });
  }
  if (!(await allow("veille", session.ownerId))) return NextResponse.json({ report: [] }, { status: 429 });
  // Offres lancées : un commerce ajouté par une veille consomme un crédit prospect, comme depuis l'explorateur.
  const view = await billingView(repo, session).catch(() => null);
  let left = view?.enforced ? view.balance.prospect.total : Infinity;
  const watches = await repo.listWatches().catch(() => [] as Watch[]);
  const due = watches.filter((w) => !w.lastRun || Date.now() - new Date(w.lastRun).getTime() > EVERY_MS).slice(0, PER_CALL);
  const report: { id: string; label: string; found: number }[] = [];
  for (const w of due) {
    try {
      const source: DataSource = "osm";
      const res = await searchBusinesses(source, w.params.q, w.params.pays || "France", 5, w.params.metier, true);
      const results: Business[] = res?.results ?? [];
      // Recherche vide (source en panne ?) : on ne conclut rien, la veille repassera.
      if (!results.length) continue;
      const known = new Set(await repo.getWatchKnown(w.id));
      // En France, seul le registre officiel fait foi pour dire qu'un commerce est « apparu » : la source secondaire
      // (OpenStreetMap) ne répond pas tous les jours, et ses commerces sembleraient nouveaux à chaque retour.
      const official = results.some((b) => b.externalId.startsWith("sirene-"));
      const fresh = results.filter((b) => !known.has(b.externalId) && (!official || b.externalId.startsWith("sirene-")));
      const stamp = new Date().toISOString();
      const all = [...new Set([...known, ...results.map((b) => b.externalId)])].slice(-6000);
      await repo.updateWatch(w.id, {
        known: all,
        lastRun: stamp,
        ...(fresh.length && { fresh: [...fresh.slice(0, 60).map((b) => ({ ...b, seenAt: stamp })), ...w.fresh].slice(0, 80) }),
      });
      if (fresh.length) {
        const zone = w.params.q || w.params.pays;
        const callable = fresh.filter((b) => b.phone).slice(0, 100);
        if (callable.length && left > 0) {
          const out = await repo
            .createProspects(
              callable.map((b) => ({
                externalId: b.externalId, source: b.source, fictitious: b.fictitious, name: b.name.slice(0, 120), activity: b.activity.slice(0, 80), trade: b.trade,
                address: b.address.slice(0, 160), postalCode: b.postalCode.slice(0, 10), city: b.city.slice(0, 80), phone: b.phone, website: b.website, lat: b.lat, lng: b.lng,
                presence: b.presence ?? {}, zone,
              })),
              Number.isFinite(left) ? { maxNew: left } : undefined,
            )
            .catch(() => null);
          if (out && view?.enforced && out.created.length) {
            await charge(repo, "prospect", out.created).catch(() => undefined);
            left -= out.created.length;
          }
        }
        const day = stamp.slice(0, 10);
        await repo
          .createReminder({
            prospectId: null,
            assignedTo: null,
            type: "Autre",
            title: `Veille « ${w.label} » : ${fresh.length} nouveau${fresh.length > 1 ? "x" : ""} commerce${fresh.length > 1 ? "s" : ""}`.slice(0, 200),
            dueAt: `${day}T09:00`,
            notes: fresh.slice(0, 12).map((b) => `• ${b.name} — ${b.address}, ${b.city}`).join("\n").slice(0, 2000),
            autoKey: `veille:${w.id}:${day}`,
          })
          .catch(() => undefined);
      }
      report.push({ id: w.id, label: w.label, found: fresh.length });
    } catch (e) {
      console.warn(`[veille] ${w.label} : ${(e as Error).message}`);
    }
  }
  return NextResponse.json({ ran: report, remaining: Math.max(0, watches.filter((w) => !w.lastRun || Date.now() - new Date(w.lastRun).getTime() > EVERY_MS).length - due.length) });
}
