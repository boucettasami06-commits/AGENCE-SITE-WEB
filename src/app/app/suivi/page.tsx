import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Kpi, PageHead } from "@/components/app/CrmUi";
import { STATUS_STYLE } from "@/components/ui/styles";
import { fmtWhen, nextState } from "@/lib/crm";
import { crmData, isOpen } from "@/lib/crm-data";
import { DOC_STATUS, DOC_STATUS_STYLE, money } from "@/lib/documents";
import { StageName } from "@/components/app/Stages";
import type { Doc } from "@/lib/types";

export const metadata: Metadata = { title: "Suivi des affaires" };

const DocCell = ({ d }: { d: Doc | undefined }) =>
  d ? (
    <Link href={`/app/documents/${d.id}`} className="block hover:underline">
      <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${DOC_STATUS_STYLE[d.status]}`}>{DOC_STATUS[d.status]}</span>
      <span className="ml-2 text-xs text-encre/60 tabular-nums">{money(d.total)}</span>
    </Link>
  ) : <span className="text-encre/35">—</span>;

export default async function DealsPage() {
  const { all, team, repo, nameOf, today } = await crmData();
  const docs = await repo.listDocuments();
  const last = (id: string, kind: Doc["kind"]) => docs.filter((d) => d.prospectId === id && d.kind === kind).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  // Une affaire : un commerce déjà appelé, ou qui a un devis ou une facture.
  const rows = all
    .filter((p) => p.calls.some((c) => c.result !== "Remarque") || docs.some((d) => d.prospectId === p.id))
    .map((p) => ({ p, call: p.calls.find((c) => c.result !== "Remarque"), quote: last(p.id, "devis"), bill: last(p.id, "facture") }))
    .sort((a, b) => (b.call?.at ?? b.p.updatedAt).localeCompare(a.call?.at ?? a.p.updatedAt));
  const pendingQuotes = rows.filter((r) => r.quote?.status === "envoye").length;
  const unpaid = rows.filter((r) => r.bill?.status === "envoye");

  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Suivi des affaires" sub="Qui a appelé qui, et où en est chaque contrat." />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi href="/app/prospects?statut=en_cours" label="Affaires en cours" value={rows.filter((r) => isOpen(r.p)).length} hint="Commerces déjà appelés" />
        <Kpi href="/app/documents?type=devis&etat=envoye" label="Devis en attente" value={pendingQuotes} hint="Envoyés, sans réponse" />
        <Kpi href="/app/documents?type=facture&etat=envoye" label="Factures à encaisser" value={unpaid.length} hint={money(unpaid.reduce((s, r) => s + (r.bill?.total ?? 0), 0))} tone={unpaid.length ? "alerte" : undefined} />
        <Kpi href="/app/clients" label="Clients signés" value={rows.filter((r) => r.p.status === "client").length} tone="ok" />
      </div>
      {rows.length === 0 ? (
        <div className="mt-6"><Empty>Aucune affaire pour l&apos;instant. Dès qu&apos;un appel est enregistré, le commerce apparaît dans ce suivi.</Empty></div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-encre/10 bg-white" data-deals>
          {/* Téléphone : une carte par affaire, sans défilement de côté. */}
          <ul className="divide-y divide-encre/8 md:hidden">
            {rows.map(({ p, call, quote, bill }) => {
              const n = nextState(p, today);
              return (
                <li key={p.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/app/prospects/${p.id}`} className="block text-[15px] font-medium text-encre">{p.name}</Link>
                      <p className="mt-0.5 text-[13px] text-encre-500">{p.activity} · {p.city}{team ? ` · ${nameOf(p.assignedTo) ?? "Non attribué"}` : ""}</p>
                    </div>
                    <span className={`rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_STYLE[p.status]}`}><StageName id={p.status} /></span>
                  </div>
                  <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-y-1.5 text-[13px]">
                    {call && <><dt className="text-encre-500">Dernier appel</dt><dd className="text-encre">{call.result}, {new Date(call.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}{call.by ? ` · ${call.by}` : ""}</dd></>}
                    {quote && <><dt className="text-encre-500">Devis</dt><dd><DocCell d={quote} /></dd></>}
                    {bill && <><dt className="text-encre-500">Facture</dt><dd><DocCell d={bill} /></dd></>}
                    {n && <><dt className="text-encre-500">À venir</dt><dd className={n.late ? "font-medium text-alerte" : "text-encre"}>{n.type} · {fmtWhen(n.date, n.time, today)}</dd></>}
                  </dl>
                </li>
              );
            })}
          </ul>
          <table className="hidden w-full min-w-[820px] text-left text-sm md:table">
            <thead className="border-b border-encre/10 bg-encre/[0.03] text-xs font-semibold tracking-wide text-encre/55 uppercase">
              <tr><th className="px-4 py-3">Commerce</th>{team && <th className="px-3 py-3">Responsable</th>}<th className="px-3 py-3">Dernier appel</th><th className="px-3 py-3">Étape</th><th className="px-3 py-3">Devis</th><th className="px-3 py-3">Facture</th><th className="px-3 py-3">Prochaine étape</th></tr>
            </thead>
            <tbody>
              {rows.map(({ p, call, quote, bill }) => {
                const n = nextState(p, today);
                return (
                  <tr key={p.id} className="border-b border-encre/5 last:border-0">
                    <td className="px-4 py-3"><Link href={`/app/prospects/${p.id}`} className="font-semibold text-encre hover:underline">{p.name}</Link><small className="block text-xs text-encre/55">{p.activity} · {p.city}</small></td>
                    {team && <td className="px-3 py-3 text-encre/70">{nameOf(p.assignedTo) ?? "—"}</td>}
                    <td className="px-3 py-3">{call ? <><span className="block text-encre">{call.result}</span><small className="text-xs text-encre/55">{new Date(call.at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}{call.by ? ` · ${call.by}` : ""}</small></> : <span className="text-encre/35">—</span>}</td>
                    <td className="px-3 py-3"><span className={`rounded-md px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[p.status]}`}><StageName id={p.status} /></span></td>
                    <td className="px-3 py-3"><DocCell d={quote} /></td>
                    <td className="px-3 py-3"><DocCell d={bill} /></td>
                    <td className="px-3 py-3">{n ? <span className={n.late ? "font-semibold text-alerte" : "text-encre/70"}>{n.type} · {fmtWhen(n.date, n.time, today)}</span> : <span className="text-encre/35">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
