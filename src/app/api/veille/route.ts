import { NextResponse } from "next/server";
import { searchBusinesses } from "@/lib/providers";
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
 * pas la dernière fois sont signalés (gardés sur la veille, avec un rappel). Rien n'est ajouté au CRM ni débité sans l'accord de l'utilisateur : il importe
 * les commerces de son choix depuis l'explorateur.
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
        const day = stamp.slice(0, 10);
        await repo
          .createReminder({
            prospectId: null,
            assignedTo: null,
            type: "Autre",
            title: `Veille « ${w.label} » : ${fresh.length} nouveau${fresh.length > 1 ? "x" : ""} commerce${fresh.length > 1 ? "s" : ""}`.slice(0, 200),
            dueAt: `${day}T09:00`,
            notes: "Importez ceux qui vous intéressent depuis l'explorateur.\n" + fresh.slice(0, 12).map((b) => `• ${b.name} — ${b.address}, ${b.city}`).join("\n").slice(0, 2000),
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
