import { Icon, type IconName } from "@/components/ui/Icon";
import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHead, Panel } from "@/components/app/CrmUi";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Communications" };

type Kind = "appel" | "document" | "relance";
interface Entry {
  at: string;
  kind: Kind;
  title: string;
  detail: string;
  prospectId: string | null;
  prospect: string;
  href: string | null;
}

const KINDS: { id: Kind | "tout"; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "appel", label: "Appels et notes" },
  { id: "document", label: "Devis et factures" },
  { id: "relance", label: "Relances" },
];
const ICON: Record<Kind, IconName> = { appel: "phone", document: "euro", relance: "refresh" };
const when = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * Historique des échanges avec les prospects et les clients, à partir de ce qui est réellement enregistré dans Websolt :
 * appels et notes, devis et factures (envoi, acceptation, paiement), relances faites.
 * Websolt n'envoie pas d'e-mail à votre place : un document « envoyé » est un document que vous avez marqué comme tel.
 */
/** Période demandée : 7 ou 30 derniers jours, ou depuis le début du mois / depuis lundi (comme les objectifs). */
function periodOf(jours: unknown, periode: unknown): { periode: string | null; depuis: string | null } {
  const now = new Date();
  if (periode === "mois") return { periode: "ce mois-ci", depuis: new Date(now.getFullYear(), now.getMonth(), 1).toISOString() };
  if (periode === "semaine") return { periode: "cette semaine", depuis: new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)).toISOString() };
  const n = jours === "7" ? 7 : jours === "30" ? 30 : null;
  return n ? { periode: `${n} derniers jours`, depuis: new Date(now.getTime() - n * 864e5).toISOString() } : { periode: null, depuis: null };
}

export default async function CommunicationsPage({ searchParams }: PageProps<"/app/communications">) {
  const q = await searchParams;
  const kind = KINDS.some((k) => k.id === q.type) ? (q.type as Kind | "tout") : "tout";
  // Résultat d'appel précis (ex. « RDV fixé »), demandé par un chiffre cliqué du tableau de bord.
  const resultat = typeof q.resultat === "string" ? q.resultat.slice(0, 40) : null;
  // Période : les 7 ou 30 derniers jours.
  const { periode, depuis } = periodOf(q.jours, q.periode);
  const { repo } = await getRepo();
  const [prospects, docs, reminders] = await Promise.all([repo.listProspects(), repo.listDocuments().catch(() => []), repo.listReminders().catch(() => [])]);
  const byId = new Map(prospects.map((p) => [p.id, p]));
  const entries: Entry[] = [];

  for (const p of prospects) {
    for (const c of p.calls ?? []) {
      if (!c.at) continue;
      entries.push({ at: c.at, kind: "appel", title: c.result || "Note", detail: [c.note, c.by && `par ${c.by}`].filter(Boolean).join(" · "), prospectId: p.id, prospect: p.name, href: `/app/prospects/${p.id}` });
    }
  }
  for (const d of docs) {
    const p = d.prospectId ? byId.get(d.prospectId) : undefined;
    const label = `${d.kind === "devis" ? "Devis" : "Facture"} ${d.number}`;
    const base = { kind: "document" as const, prospectId: d.prospectId, prospect: p?.name ?? d.data.client.name ?? "Sans commerce", href: `/app/documents/${d.id}` };
    if (d.data.sentAt) entries.push({ ...base, at: d.data.sentAt, title: `${label} marqué envoyé`, detail: `${d.total.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}` });
    if (d.data.acceptedAt) entries.push({ ...base, at: d.data.acceptedAt, title: `${label} accepté en ligne`, detail: d.data.acceptedBy ? `Bon pour accord de ${d.data.acceptedBy}` : "" });
    if (d.data.paidAt) entries.push({ ...base, at: d.data.paidAt, title: `${label} payée`, detail: "" });
  }
  for (const r of reminders) {
    if (!r.done || !r.doneAt) continue;
    const p = r.prospectId ? byId.get(r.prospectId) : undefined;
    entries.push({ at: r.doneAt, kind: "relance", title: r.title, detail: r.autoKey ? "Rappel créé par une automatisation" : r.type, prospectId: r.prospectId, prospect: p?.name ?? "Sans commerce", href: r.prospectId ? `/app/prospects/${r.prospectId}` : null });
  }
  entries.sort((a, b) => b.at.localeCompare(a.at));
  const shown = entries
    .filter((e) => (kind === "tout" || e.kind === kind) && (!resultat || (e.kind === "appel" && e.title === resultat)) && (!depuis || e.at >= depuis))
    .slice(0, 200);
  const prepared = prospects.filter((p) => p.message?.trim() && p.status !== "pas_interesse" && p.status !== "client").slice(0, 12);

  return (
    <div className="cp-page mx-auto max-w-[84rem] space-y-6 px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Communications" sub="Appels, notes, devis, factures et relances : l'historique de vos échanges, du plus récent au plus ancien." />
      <p className="rounded-xl border border-encre/10 bg-white px-4 py-3 text-sm text-encre/65">
        Websolt n&apos;envoie pas d&apos;e-mail à votre place : vous copiez le message préparé, vous l&apos;envoyez depuis votre messagerie, puis vous notez l&apos;échange sur la fiche. Un devis « envoyé » est un devis que vous avez marqué comme envoyé.
      </p>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="space-y-3">
          <nav className="flex flex-wrap gap-2" aria-label="Type d'échange">
            {KINDS.map((k) => {
              const n = k.id === "tout" ? entries.length : entries.filter((e) => e.kind === k.id).length;
              return (
                <Link
                  key={k.id}
                  href={k.id === "tout" ? "/app/communications" : `/app/communications?type=${k.id}`}
                  aria-current={kind === k.id ? "page" : undefined}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold ring-1 ${kind === k.id ? "bg-[#eef2ff] text-[#0b1230] ring-transparent" : "text-encre/70 ring-encre/15 hover:text-encre"}`}
                  data-filtre-com={k.id}
                >
                  {k.label} <span className="tabular-nums opacity-70">{n}</span>
                </Link>
              );
            })}
          </nav>
          {(resultat || periode) && (
            <p className="text-sm text-encre/65" data-filtre-com-actif>
              Filtre : <strong className="text-encre">{[resultat, periode].filter(Boolean).join(" · ")}</strong> ·{" "}
              <Link href={kind === "tout" ? "/app/communications" : `/app/communications?type=${kind}`} className="font-semibold text-cuivre-800 underline">Tout afficher</Link>
            </p>
          )}
          {!shown.length ? (
            <Empty>Aucun échange enregistré pour l&apos;instant. Notez vos appels depuis la fiche d&apos;un prospect ou la page Appels.</Empty>
          ) : (
            <ol className="divide-y divide-encre/10 rounded-2xl border border-encre/10 bg-white" data-historique>
              {shown.map((e, i) => (
                <li key={`${e.kind}-${e.at}-${i}`} className="flex gap-3 px-4 py-3" data-com={e.kind}>
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-encre/5 text-sm text-encre/70" aria-hidden><Icon name={ICON[e.kind]} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-encre">
                      <span className="font-semibold">{e.title}</span>
                      {" · "}
                      {e.href ? <Link href={e.href} className="underline-offset-2 hover:underline">{e.prospect}</Link> : e.prospect}
                    </p>
                    {e.detail && <p className="mt-0.5 text-sm text-encre/60">{e.detail}</p>}
                  </div>
                  <time dateTime={e.at} className="shrink-0 text-xs text-encre/50">{when(e.at)}</time>
                </li>
              ))}
            </ol>
          )}
          {entries.length > 200 && <p className="text-xs text-encre/50">Les 200 échanges les plus récents sont affichés.</p>}
        </section>
        <aside className="space-y-4">
          <Panel title="Messages préparés" hint="à envoyer">
            {prepared.length ? (
              <ul className="space-y-2 text-sm">
                {prepared.map((p) => (
                  <li key={p.id}>
                    <Link href={`/app/prospects/${p.id}`} className="font-semibold text-encre hover:underline">{p.name}</Link>
                    <p className="line-clamp-2 text-encre/60">{p.message}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-encre/60">Le message de prospection se prépare depuis la fiche d&apos;un prospect, avec le lien de sa démo.</p>
            )}
          </Panel>
          <Panel title="Modèles d'échange">
            <ul className="space-y-1.5 text-sm">
              <li><Link href="/app/scripts" className="text-encre underline-offset-2 hover:underline">Scripts d&apos;appel par métier →</Link></li>
              <li><Link href="/app/automatisations" className="text-encre underline-offset-2 hover:underline">Relances automatiques (rappels) →</Link></li>
              <li><Link href="/app/appels" className="text-encre underline-offset-2 hover:underline">Session d&apos;appels →</Link></li>
            </ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
