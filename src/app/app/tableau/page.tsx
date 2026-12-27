import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { Bars, Empty, Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { CALL_RESULTS } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { money, totals } from "@/lib/documents";
import Link from "next/link";
import { addDays, addMonths, validDay, weekStart } from "@/lib/calendar";
import { activityCounts, METRICS, planningStats, type ActivitySource } from "@/lib/calendar-stats";
import { paidOn, sentOn } from "@/lib/goals";

export const metadata: Metadata = { title: "Tableau de bord" };

const NO_CONTACT = ["Pas de réponse", "Messagerie", "Mauvais numéro"];
const res = (v: string) => `/app/communications?type=appel&jours=30&resultat=${encodeURIComponent(v)}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");

const PERIODS = [
  { id: "jour", label: "Jour" },
  { id: "semaine", label: "Semaine" },
  { id: "mois", label: "Mois" },
  { id: "perso", label: "Personnalisée" },
] as const;

export default async function BoardPage({ searchParams }: PageProps<"/app/tableau">) {
  const lock = await pageLock("stats");
  if (lock) return <LockedFeature {...lock} />;
  const { all, team, repo, nameOf, stages, today } = await crmData();
  const sp = await searchParams;
  const [docs, events, reminders, sites] = await Promise.all([repo.listDocuments(), repo.listEvents().catch(() => []), repo.listReminders().catch(() => []), repo.listSites().catch(() => [])]);
  // Activité : période choisie (jour, semaine, mois ou dates libres), chiffres tirés de ce qui est enregistré.
  const period = PERIODS.some((p) => p.id === sp.periode) ? (sp.periode as (typeof PERIODS)[number]["id"]) : "semaine";
  const custom = validDay(sp.du) && validDay(sp.au) && sp.du <= sp.au ? { from: sp.du, to: sp.au } : null;
  const range =
    period === "jour" ? { from: today, to: today }
    : period === "mois" ? { from: `${today.slice(0, 7)}-01`, to: addDays(addMonths(today, 1), -1) }
    : period === "perso" && custom ? custom
    : { from: weekStart(today), to: addDays(weekStart(today), 6) };
  const source: ActivitySource = {
    calls: allCalls(all).map((c) => ({ at: c.at, prospectId: c.prospect.id })),
    sites,
    quotesSent: docs.filter((d) => d.kind === "devis" && d.status !== "brouillon").map((d) => sentOn(d)),
    invoicesPaid: docs.filter((d) => d.kind === "facture" && d.status === "paye").map((d) => paidOn(d)),
    events,
    reminders,
  };
  const activity = activityCounts(source, range.from, range.to);
  const planning = planningStats(events, range.from, range.to, today);
  const byMember = team?.members.map((m) => {
    const own = events.filter((e) => e.assignedTo === m.userId);
    const st = planningStats(own, range.from, range.to, today);
    return { name: m.name, planned: st.planned, held: st.held, tasks: st.tasksDone, late: st.late };
  });
  const fr = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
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

  const members = team?.members.map((m) => {
    const mine = all.filter((p) => p.assignedTo === m.userId);
    const mc = recent.filter((c) => c.by === m.name);
    return { name: m.name, open: mine.filter(isOpen).length, calls: mc.length, rdv: mc.filter((c) => c.result === "RDV fixé").length, won: mine.filter((p) => p.status === "client").length };
  });

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Tableau de bord" sub={team ? "Les chiffres de l'équipe, à partir des appels, devis et factures enregistrés." : "Vos chiffres, à partir des appels, devis et factures enregistrés."} />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi href="/app/prospects?statut=en_cours" label="Prospects en cours" value={all.filter(isOpen).length} hint={`${all.length} au total`} />
        <Kpi href="/app/communications?type=appel&jours=30" label="Appels (30 jours)" value={recent.length} hint={`${calls.length} depuis le début`} />
        <Kpi href="/app/communications?type=appel&jours=30" label="Taux de contact" value={pct(reached.length, recent.length)} hint="Appels où quelqu'un a répondu" />
        <Kpi href={res("RDV fixé")} label="RDV fixés (30 jours)" value={rdv} hint={`${pct(rdv, reached.length)} des contacts`} />
        <Kpi href="/app/documents?type=devis&etat=envoyes" label="Devis envoyés" value={sent.length} hint={`${quotes.length - sent.length} en brouillon`} />
        <Kpi href="/app/documents?type=devis&etat=accepte" label="Devis acceptés" value={accepted.length} hint={`${pct(accepted.length, sent.length)} des envoyés`} tone={accepted.length ? "ok" : undefined} />
        <Kpi href="/app/documents?type=facture&etat=paye" label="Encaissé HT" value={money(cash)} hint={`${paid.length} facture${paid.length > 1 ? "s" : ""} payée${paid.length > 1 ? "s" : ""}`} tone={cash ? "ok" : undefined} />
        <Kpi href="/app/documents?type=facture&etat=envoye" label="En attente de paiement" value={money(waiting)} hint="Factures envoyées, TTC" />
      </div>

      <section id="activite" className="mt-6 scroll-mt-20 rounded-2xl border border-encre/10 bg-white p-5" data-activite>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-semibold text-encre">Activité</h2>
          <nav className="flex rounded-full border border-encre/15 p-0.5 text-xs font-semibold" aria-label="Période">
            {PERIODS.map((p) => (
              <Link key={p.id} href={p.id === "perso" ? `/app/tableau?periode=perso&du=${range.from}&au=${range.to}#activite` : `/app/tableau?periode=${p.id}`} scroll={false} aria-current={period === p.id ? "true" : undefined} data-periode={p.id} className={`rounded-full px-3 py-1.5 ${period === p.id ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{p.label}</Link>
            ))}
          </nav>
          <span className="text-sm text-encre/60" data-periode-texte>{range.from === range.to ? `Le ${fr(range.from)}` : `Du ${fr(range.from)} au ${fr(range.to)}`}</span>
        </div>
        {period === "perso" && (
          <form action="/app/tableau" className="mt-3 flex flex-wrap items-end gap-2 text-sm" data-periode-libre>
            <input type="hidden" name="periode" value="perso" />
            <label className="block"><span className="mb-1 block text-xs font-semibold text-encre/60">Du</span><input type="date" name="du" defaultValue={range.from} required className="rounded-xl border border-encre/15 bg-white px-3 py-2 text-encre" /></label>
            <label className="block"><span className="mb-1 block text-xs font-semibold text-encre/60">Au</span><input type="date" name="au" defaultValue={range.to} required className="rounded-xl border border-encre/15 bg-white px-3 py-2 text-encre" /></label>
            <button className="rounded-full border border-encre/15 px-4 py-2 font-semibold text-encre hover:border-encre/40">Afficher</button>
          </form>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-6">
          {METRICS.map((m) => <Kpi key={m.id} href={m.href} label={m.label} value={activity[m.id]} hint={m.hint} />)}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-6">
          <Kpi href="/app/calendrier" label="Rendez-vous prévus" value={planning.planned} hint="Dans le calendrier, hors annulés" />
          <Kpi href="/app/calendrier" label="Rendez-vous tenus" value={planning.held} hint={planning.rate === null ? "Marqués terminés" : `${planning.rate} % des rendez-vous échus`} tone={planning.held ? "ok" : undefined} />
          <Kpi href="/app/calendrier?vue=agenda" label="Tâches terminées" value={planning.tasksDone} hint="Tâches et relances du calendrier" />
          <Kpi href="/app/calendrier?vue=agenda" label="En retard" value={planning.late} hint="Ni terminés ni annulés" tone={planning.late ? "alerte" : undefined} />
          <Kpi href="/app/calendrier" label="Reportés" value={planning.moved} hint="Déplacés au moins une fois" />
          <Kpi href="/app/calendrier" label="Annulés ou manqués" value={planning.cancelled + planning.missed} hint={`${planning.cancelled} annulé${planning.cancelled > 1 ? "s" : ""} · ${planning.missed} manqué${planning.missed > 1 ? "s" : ""}`} />
        </div>
        {byMember && byMember.length > 1 && (
          <table className="mt-4 w-full text-left text-sm" data-activite-membres>
            <thead className="text-xs font-semibold tracking-wide text-encre/55 uppercase"><tr><th className="py-2">Membre</th><th>RDV prévus</th><th>RDV tenus</th><th>Tâches terminées</th><th>En retard</th></tr></thead>
            <tbody>{byMember.map((m) => <tr key={m.name} className="border-t border-encre/5"><td className="py-2.5 font-semibold text-encre">{m.name}</td><td className="tabular-nums">{m.planned}</td><td className="tabular-nums">{m.held}</td><td className="tabular-nums">{m.tasks}</td><td className="tabular-nums">{m.late}</td></tr>)}</tbody>
          </table>
        )}
        <p className="mt-3 text-xs text-encre/50">Chiffres calculés à partir des appels, démos, devis, factures et événements enregistrés. Un événement privé d&apos;un autre membre n&apos;est pas compté.</p>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Appels par jour" hint="14 derniers jours">
          <div className="flex h-36 items-end gap-1.5" role="img" aria-label="Nombre d'appels par jour sur 14 jours">
            {perDay.map((x) => (
              <div key={x.d} className="flex flex-1 flex-col items-center gap-1" title={`${x.d} : ${x.n} appel${x.n > 1 ? "s" : ""}`}>
                <span className="text-[10px] text-encre/55 tabular-nums">{x.n || ""}</span>
                <span className="w-full rounded-t bg-cuivre" style={{ height: `${Math.max(2, (x.n / maxDay) * 100)}px`, opacity: x.n ? 1 : 0.15 }} />
                <span className="text-[10px] text-encre/45 tabular-nums">{x.d.slice(8)}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Prospects par étape">
          <Bars rows={stages.map((s) => ({ label: s.label, value: all.filter((p) => p.status === s.id).length, href: s.id === "client" ? "/app/clients" : `/app/prospects?statut=${s.id}` }))} />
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
