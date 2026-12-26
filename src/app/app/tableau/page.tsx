import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import Link from "next/link";
import { Bars, Empty, Panel } from "@/components/app/CrmUi";
import { CadranMission } from "@/components/galactic/CadranMission";
import { GxIcon, type GxIconName } from "@/components/galactic/icons";
import { btn } from "@/components/ui/styles";
import { formatMoney, goalPlan, paidOn, realRates, sentOn } from "@/lib/goals";
import { isFresh } from "@/lib/types";
import { CALL_RESULTS } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { totals } from "@/lib/documents";

export const metadata: Metadata = { title: "Tableau de bord" };

const NO_CONTACT = ["Pas de réponse", "Messagerie", "Mauvais numéro"];
const res = (v: string) => `/app/communications?type=appel&jours=30&resultat=${encodeURIComponent(v)}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : "—");

export default async function BoardPage() {
  const lock = await pageLock("stats");
  if (lock) return <LockedFeature {...lock} />;
  const { all, mine, me, team, repo, nameOf, stages, today } = await crmData();
  // L'objectif du mois dépend de l'offre (« Business plan ») : même contrôle que la page Objectifs.
  const goalLock = await pageLock("business_plan");
  const [docs, sites, goals] = await Promise.all([repo.listDocuments(), repo.listSites().catch(() => []), goalLock ? null : repo.getGoals().catch(() => null)]);
  const money = (n: number) => formatMoney(n, goals?.currency ?? "EUR");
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
  const perDay = days.map((d) => {
    const list = calls.filter((c) => c.at.slice(0, 10) === d);
    return { d, n: list.length, rdv: list.filter((c) => c.result === "RDV fixé").length };
  });
  const maxDay = Math.max(1, ...perDay.map((x) => x.n));

  const members = team?.members.map((m) => {
    const mine = all.filter((p) => p.assignedTo === m.userId);
    const mc = recent.filter((c) => c.by === m.name);
    return { name: m.name, open: mine.filter(isOpen).length, calls: mc.length, rdv: mc.filter((c) => c.result === "RDV fixé").length, won: mine.filter((p) => p.status === "client").length };
  });

  // Objectif du mois : mêmes calculs que la page Objectifs (factures payées du mois, hors taxes).
  const month = today.slice(0, 7);
  const paidMonth = paid.filter((d) => paidOn(d).slice(0, 7) === month);
  const cashMonth = paidMonth.reduce((s, d) => s + totals(d.data).ht, 0);
  const dayNow = Number(today.slice(8, 10));
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const percent = goals ? Math.round((cashMonth / goals.monthly) * 100) : null;
  const expected = goals ? Math.round((goals.monthly * dayNow) / daysInMonth) : 0;
  const left = goals ? Math.max(0, goals.monthly - cashMonth) : 0;
  const myCalls = allCalls(mine);
  const monthCalls = myCalls.filter((c) => c.at.slice(0, 7) === month);
  const rr = goals ? realRates(myCalls, docs, goals.rates, dayOffset(-90)) : null;
  const plan = goals && rr ? goalPlan(goals, { contactToRdv: rr.contactToRdv.value, rdvToQuote: rr.rdvToQuote.value, quoteToSale: rr.quoteToSale.value }) : null;
  const steps: [string, number, number, string][] = plan
    ? [
        ["Appels passés", monthCalls.length, plan.contacts, "/app/communications?type=appel&periode=mois"],
        ["Rendez-vous fixés", monthCalls.filter((c) => c.result === "RDV fixé").length, plan.rdv, "/app/communications?type=appel&periode=mois&resultat=RDV%20fix%C3%A9"],
        ["Devis envoyés", sent.filter((d) => sentOn(d).slice(0, 7) === month).length, plan.quotes, "/app/documents?type=devis&etat=envoyes"],
        ["Sites vendus", paidMonth.length, plan.sales, "/app/clients"],
      ]
    : [];
  const monthName = new Date(`${today}T12:00:00Z`).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" });

  // Ce qui peut encore rentrer : devis envoyés dont le client n'a pas répondu.
  const pendingQuotes = quotes.filter((d) => d.status === "envoye");
  const potential = pendingQuotes.reduce((s, d) => s + totals(d.data).ht, 0);
  const fresh = mine.filter(isFresh).length;
  const sitesMonth = sites.filter((x) => x.createdAt.slice(0, 7) === month).length;
  const live = sites.filter((x) => x.publishedAt).length;
  const nf = (n: number) => n.toLocaleString("fr-FR");
  const tiles: { label: string; value: string; hint: string; href: string; icon: GxIconName }[] = [
    { label: "Revenus potentiels", value: money(potential), hint: pendingQuotes.length ? `${pendingQuotes.length} devis en attente de réponse, HT` : "Aucun devis en attente de réponse", href: "/app/documents?type=devis&etat=envoyes", icon: "revenus" },
    { label: "Prospects disponibles", value: nf(fresh), hint: "Jamais contactés, à appeler", href: "/app/prospects?statut=jamais", icon: "prospects" },
    { label: "Sites générés", value: nf(sites.length), hint: `${nf(sitesMonth)} ce mois-ci`, href: "/app/sites", icon: "sites" },
    { label: "Démonstrations publiées", value: nf(live), hint: sites.length > live ? `${nf(sites.length - live)} encore en brouillon` : "Avec un lien à partager", href: "/app/sites", icon: "demos" },
  ];
  const signals: { label: string; value: string; hint: string; href: string }[] = [
    { label: "Prospects en cours", value: nf(all.filter(isOpen).length), hint: `${nf(all.length)} au total`, href: "/app/prospects?statut=en_cours" },
    { label: "Appels, 30 jours", value: nf(recent.length), hint: `${nf(calls.length)} depuis le début`, href: "/app/communications?type=appel&jours=30" },
    { label: "Taux de contact", value: pct(reached.length, recent.length), hint: "Quelqu'un a répondu", href: "/app/communications?type=appel&jours=30" },
    { label: "Rendez-vous, 30 jours", value: nf(rdv), hint: `${pct(rdv, reached.length)} des contacts`, href: res("RDV fixé") },
    { label: "Devis envoyés", value: nf(sent.length), hint: `${quotes.length - sent.length} en brouillon`, href: "/app/documents?type=devis&etat=envoyes" },
    { label: "Devis acceptés", value: nf(accepted.length), hint: `${pct(accepted.length, sent.length)} des envoyés`, href: "/app/documents?type=devis&etat=accepte" },
    { label: "Encaissé HT", value: money(cash), hint: `${paid.length} facture${paid.length > 1 ? "s" : ""} payée${paid.length > 1 ? "s" : ""}`, href: "/app/documents?type=facture&etat=paye" },
    { label: "À encaisser", value: money(waiting), hint: "Factures envoyées, TTC", href: "/app/documents?type=facture&etat=envoye" },
  ];

  return (
    <div className="mx-auto max-w-[88rem] px-4 py-6 sm:px-8 sm:py-8" data-tableau>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl text-encre sm:text-3xl">Bonjour{me ? ` ${me.name}` : ""}, bienvenue sur Websolt</h1>
          <p className="mt-1.5 text-encre/60">{team ? "L'activité de votre équipe et le cap du mois." : "Votre activité et le cap du mois."}</p>
        </div>
        <Link href="/app/explorer" className={btn.copper}><GxIcon name="prospection" className="h-[18px] w-[18px]" />Prospecter</Link>
      </header>

      <section className="gx-hero mt-6 grid items-center gap-x-6 gap-y-7 p-5 sm:p-8 md:grid-cols-2 xl:grid-cols-[1fr_minmax(20rem,25rem)_1fr]" aria-label="Objectif du mois">
        <div className="order-2 min-w-0 xl:order-1">
          <h2 className="text-sm font-medium text-[#b7bcda]">Encaissé en {monthName}</h2>
          <p className="mt-2 font-display text-[clamp(2.6rem,5vw,3.9rem)] leading-none text-white tabular-nums">{money(cashMonth)}</p>
          {goals ? (
            <>
              <p className="mt-3 text-lg text-[#d5d8f0]">sur un objectif de <strong className="font-semibold text-white">{money(goals.monthly)}</strong></p>
              <p className="mt-4 max-w-sm leading-relaxed text-[#b7bcda]">
                {left === 0
                  ? "Objectif atteint ce mois-ci."
                  : `Encore ${money(left)}, soit ${Math.ceil(left / goals.avgPrice)} site${Math.ceil(left / goals.avgPrice) > 1 ? "s" : ""} à ${money(goals.avgPrice)}.${cashMonth >= expected ? " Vous êtes en avance sur le calendrier." : ` Au rythme du mois, vous seriez à ${money(expected)}.`}`}
              </p>
              <p className="mt-2 text-xs text-[#8a91b4]">D&apos;après vos factures marquées « payée », hors taxes.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/app/objectifs" className={btn.primary}>Voir mon plan d&apos;action</Link>
                <Link href="/app/objectifs/modifier" className={btn.ghost}>Modifier l&apos;objectif</Link>
              </div>
            </>
          ) : goalLock ? (
            <>
              <p className="mt-4 max-w-sm leading-relaxed text-[#b7bcda]" data-objectif-verrou>{goalLock.what} {goalLock.required ? `Inclus à partir de l'offre ${goalLock.required}.` : ""}</p>
              <Link href="/app/offres" className={`${btn.primary} mt-5`}>Voir les offres</Link>
            </>
          ) : (
            <>
              <p className="mt-4 max-w-sm leading-relaxed text-[#b7bcda]">Fixez un chiffre d&apos;affaires à atteindre : le cadran suivra vos encaissements jour après jour.</p>
              <Link href="/app/objectifs/modifier" className={`${btn.primary} mt-5`} data-fixer-objectif>Fixer mon objectif</Link>
            </>
          )}
        </div>

        <div className="order-1 md:col-span-2 xl:order-2 xl:col-span-1">
          <CadranMission percent={percent} day={dayNow} days={daysInMonth} label={goals ? `${percent} % de l'objectif du mois encaissé, au jour ${dayNow} sur ${daysInMonth}` : `Aucun objectif fixé. Jour ${dayNow} sur ${daysInMonth}`} />
          <p className="mt-3 text-center text-xs text-[#a3a9c9]">Couronne : jour {dayNow} sur {daysInMonth}{goals ? ". Orbite : part encaissée." : "."}</p>
        </div>

        <div className="order-3 min-w-0">
          {plan ? (
            <>
              <h2 className="text-sm font-medium text-[#b7bcda]">Pour atteindre le cap <span className="text-[#8a91b4]">· réel / estimation</span></h2>
              <ul className="mt-3 space-y-1">
                {steps.map(([label, v, max, href]) => (
                  <li key={label}>
                    <Link href={href} className="-mx-3 block rounded-[10px] px-3 py-2.5 transition hover:bg-white/5" data-barre-lien>
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="text-[#d5d8f0]">{label}</span>
                        <span className="font-semibold text-white tabular-nums">{nf(v)} <span className="font-normal text-[#a3a9c9]">/ {nf(max)}</span></span>
                      </span>
                      <span className="gx-jauge mt-2"><span style={{ width: `${max ? Math.min(100, (v / max) * 100) : 0}%` }} /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <h2 className="text-sm font-medium text-[#b7bcda]">Ce mois-ci</h2>
              <dl className="mt-3 divide-y divide-white/10">
                {[["Appels passés", monthCalls.length], ["Rendez-vous fixés", monthCalls.filter((c) => c.result === "RDV fixé").length], ["Devis envoyés", sent.filter((d) => sentOn(d).slice(0, 7) === month).length], ["Sites vendus", paidMonth.length]].map(([l, v]) => (
                  <div key={l} className="flex justify-between py-3"><dt className="text-[#d5d8f0]">{l}</dt><dd className="font-semibold text-white tabular-nums">{v}</dd></div>
                ))}
              </dl>
            </>
          )}
        </div>
      </section>

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {tiles.map((t, i) => (
          <li key={t.label}>
            <Link href={t.href} className="gx-tuile h-full" style={{ animationDelay: `${i * 60}ms` }} data-kpi-lien>
              <span className="flex flex-col gap-2 text-sm font-medium text-[#d5d8f0] sm:flex-row sm:items-center sm:gap-2.5"><GxIcon name={t.icon} />{t.label}</span>
              <span className="mt-3 block font-display text-[1.6rem] sm:text-[1.9rem] leading-none text-white tabular-nums">{t.value}</span>
              <span className="mt-2 block text-[13px] text-[#a3a9c9]">{t.hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Panel title="Activité commerciale" hint="Appels des 14 derniers jours">
          <div className="mb-4 flex gap-5 text-xs text-[#b7bcda]" aria-hidden>
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-[3px] bg-[#438cff]" />Appels</span>
            <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-[3px] bg-[#a996ff]" />dont rendez-vous fixés</span>
          </div>
          <div className="flex h-52 items-end gap-1.5 border-b border-white/10 sm:gap-2.5" role="img" aria-label={`Appels par jour sur 14 jours : ${perDay.reduce((s, x) => s + x.n, 0)} appels, dont ${perDay.reduce((s, x) => s + x.rdv, 0)} rendez-vous fixés`}>
            {perDay.map((x, i) => (
              <div key={x.d} className="group flex h-full flex-1 flex-col justify-end" title={`${x.d.slice(8)}/${x.d.slice(5, 7)} : ${x.n} appel${x.n > 1 ? "s" : ""}, ${x.rdv} rendez-vous`}>
                <span className="mb-1.5 text-center text-xs text-[#d5d8f0] tabular-nums">{x.n || ""}</span>
                {x.n > 0 && (
                  <span className="gx-col flex w-full flex-col overflow-hidden rounded-t-[5px] transition-[filter] group-hover:brightness-125" style={{ height: `${(x.n / maxDay) * 84}%`, "--i": i } as React.CSSProperties}>
                    <span className="block bg-[#a996ff]" style={{ height: `${(x.rdv / x.n) * 100}%` }} />
                    <span className="block flex-1 bg-gradient-to-b from-[#438cff] to-[#2b56b8]" />
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5 sm:gap-2.5" aria-hidden>
            {perDay.map((x) => <span key={x.d} className={`flex-1 text-center text-xs tabular-nums ${x.d === today ? "font-semibold text-white" : "text-[#8a91b4]"}`}>{x.d.slice(8)}</span>)}
          </div>
        </Panel>
        <Panel title="Prospects par étape">
          <Bars rows={stages.map((s) => ({ label: s.label, value: all.filter((p) => p.status === s.id).length, href: s.id === "client" ? "/app/clients" : `/app/prospects?statut=${s.id}` }))} />
        </Panel>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-[#a3a9dc]/14 bg-[#a3a9dc]/10 lg:grid-cols-4" data-releves>
        {signals.map((k) => (
          <Link key={k.label} href={k.href} className="block bg-[#0c1023] px-4 py-3.5 transition hover:bg-[#151b36] sm:px-5" data-kpi-lien>
            <dt className="text-[13px] text-[#b7bcda]">{k.label}</dt>
            <dd className="mt-1 text-xl font-semibold text-white tabular-nums">{k.value}</dd>
            <dd className="text-xs text-[#8a91b4]">{k.hint}</dd>
          </Link>
        ))}
      </dl>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Résultats des appels" hint="30 derniers jours">
          {recent.length ? <Bars rows={CALL_RESULTS.map((r) => ({ label: r.v, value: recent.filter((c) => c.result === r.v).length, href: res(r.v) })).filter((r) => r.value)} /> : <Empty>Aucun appel enregistré sur la période.</Empty>}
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
          ) : <Empty>Créez une <Link href="/app/equipe" className="font-semibold text-cuivre-800 underline">équipe</Link> pour comparer les chiffres par membre.</Empty>}
          {members && all.some((p) => !p.assignedTo) && <p className="mt-3 text-xs text-encre/55">{all.filter((p) => !p.assignedTo).length} prospect(s) non attribué(s) à {nameOf(null) ?? "un membre"}.</p>}
        </Panel>
      </div>
    </div>
  );
}
