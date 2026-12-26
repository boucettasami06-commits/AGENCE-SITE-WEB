import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { Bars, Empty, Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { CALL_RESULTS } from "@/lib/crm";
import { STATUS_DOT } from "@/components/ui/styles";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { money, totals } from "@/lib/documents";

export const metadata: Metadata = { title: "Tableau de bord" };

const NO_CONTACT = ["Pas de réponse", "Messagerie", "Mauvais numéro"];
const res = (v: string) => `/app/communications?type=appel&jours=30&resultat=${encodeURIComponent(v)}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");

export default async function BoardPage() {
  const lock = await pageLock("stats");
  if (lock) return <LockedFeature {...lock} />;
  const { all, team, repo, nameOf, stages } = await crmData();
  const docs = await repo.listDocuments();
  const calls = allCalls(all);
  const since = dayOffset(-30);
  const recent = calls.filter((c) => c.at >= since);
  const reached = recent.filter((c) => !NO_CONTACT.includes(c.result));
  const rdv = recent.filter((c) => c.result === "RDV fixé").length;
  const quotes = docs.filter((d) => d.kind === "devis");
  const sent = quotes.filter((d) => d.status !== "brouillon");
  const accepted = quotes.filter((d) => d.status === "accepte");
  const paid = docs.filter((d) => d.kind === "facture" && d.status === "paye");
  const cash = paid.reduce((s, d) => s + totals(d.data).ht, 0);
  const waiting = docs.filter((d) => d.kind === "facture" && d.status === "envoye").reduce((s, d) => s + d.total, 0);

  // Appels par jour sur 14 jours.
  const days = Array.from({ length: 14 }, (_, i) => dayOffset(i - 13).slice(0, 10));
  const perDay = days.map((d) => ({ d, n: calls.filter((c) => c.at.slice(0, 10) === d).length }));
  const maxDay = Math.max(1, ...perDay.map((x) => x.n));

  const maxOf = Math.max(...perDay.map((x) => x.n));

  const members = team?.members.map((m) => {
    const mine = all.filter((p) => p.assignedTo === m.userId);
    const mc = recent.filter((c) => c.by === m.name);
    return { name: m.name, open: mine.filter(isOpen).length, calls: mc.length, rdv: mc.filter((c) => c.result === "RDV fixé").length, won: mine.filter((p) => p.status === "client").length };
  });

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Tableau de bord" sub={team ? "Les chiffres de l'équipe, à partir des appels, devis et factures enregistrés." : "Vos chiffres, à partir des appels, devis et factures enregistrés."} />
      <div className="vr-suite mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi href="/app/prospects?statut=en_cours" label="Prospects en cours" value={all.filter(isOpen).length} hint={`${all.length} au total`} />
        <Kpi href="/app/communications?type=appel&jours=30" label="Appels (30 jours)" value={recent.length} hint={`${calls.length} depuis le début`} />
        <Kpi href="/app/communications?type=appel&jours=30" label="Taux de contact" value={pct(reached.length, recent.length)} hint="Appels où quelqu'un a répondu" />
        <Kpi href={res("RDV fixé")} label="RDV fixés (30 jours)" value={rdv} hint={`${pct(rdv, reached.length)} des contacts`} />
        <Kpi href="/app/documents?type=devis&etat=envoyes" label="Devis envoyés" value={sent.length} hint={`${quotes.length - sent.length} en brouillon`} />
        <Kpi href="/app/documents?type=devis&etat=accepte" label="Devis acceptés" value={accepted.length} hint={`${pct(accepted.length, sent.length)} des envoyés`} tone={accepted.length ? "ok" : undefined} />
        <Kpi href="/app/documents?type=facture&etat=paye" label="Encaissé HT" value={money(cash)} hint={`${paid.length} facture${paid.length > 1 ? "s" : ""} payée${paid.length > 1 ? "s" : ""}`} tone={cash ? "ok" : undefined} />
        <Kpi href="/app/documents?type=facture&etat=envoye" label="En attente de paiement" value={money(waiting)} hint="Factures envoyées, TTC" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Appels par jour" hint="14 derniers jours">
          <div className="relative flex h-52 items-end gap-1 sm:gap-2" role="img" aria-label={`Nombre d'appels par jour sur 14 jours : ${perDay.reduce((n, x) => n + x.n, 0)} appels, ${maxOf} au maximum en un jour`}>
            {perDay.map((x, i) => (
              <div key={x.d} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className={`pointer-events-none text-xs font-semibold tabular-nums transition-colors ${x.n ? "text-encre group-hover:text-cuivre-800" : "text-encre/60 opacity-0 group-hover:opacity-100"}`}>{x.n}</span>
                <span className={`vr-colonne w-full max-w-9 rounded-[0.6rem] transition-colors duration-300 ${x.n ? "bg-cuivre/85 group-hover:bg-cuivre" : "bg-encre/8"}`} style={{ height: x.n ? `${Math.max(6, (x.n / maxDay) * 74)}%` : "6px", "--i": i } as CSSProperties} />
                <span className="text-[11px] text-encre/60 tabular-nums" title={new Date(`${x.d}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}>{x.d.slice(8)}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Prospects par étape">
          <Bars rows={stages.map((s) => ({ color: STATUS_DOT[s.id], label: s.label, value: all.filter((p) => p.status === s.id).length, href: s.id === "client" ? "/app/clients" : `/app/prospects?statut=${s.id}` }))} />
        </Panel>
        <Panel title="Résultats des appels" hint="30 derniers jours">
          {recent.length ? <Bars color="bg-encre" rows={CALL_RESULTS.map((r) => ({ label: r.v, value: recent.filter((c) => c.result === r.v).length, href: res(r.v) })).filter((r) => r.value)} /> : <Empty>Aucun appel enregistré sur la période.</Empty>}
        </Panel>
        <Panel title="Par membre" hint="30 derniers jours">
          {members?.length ? (
            <table className="w-full text-left text-sm">
              <thead className="text-xs font-semibold tracking-wide text-encre/55 uppercase"><tr><th className="py-2">Membre</th><th>En cours</th><th>Appels</th><th>RDV</th><th>Signés</th></tr></thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.name} className="border-t border-encre/5"><td className="py-2.5 font-semibold text-encre">{m.name}</td><td className="tabular-nums">{m.open}</td><td className="tabular-nums">{m.calls}</td><td className="tabular-nums">{m.rdv}</td><td className="tabular-nums">{m.won}</td></tr>
                ))}
              </tbody>
            </table>
          ) : <Empty>Créez une équipe pour comparer les chiffres par membre.</Empty>}
          {members && all.some((p) => !p.assignedTo) && <p className="mt-3 text-xs text-encre/55">{all.filter((p) => !p.assignedTo).length} prospect(s) non attribué(s) à {nameOf(null) ?? "un membre"}.</p>}
        </Panel>
      </div>
    </div>
  );
}
