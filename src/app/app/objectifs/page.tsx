import type { Metadata } from "next";
import { ACTIVE_STATUSES, isFresh } from "@/lib/types";
import { sortDemos } from "@/lib/store/sort-demos";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import Link from "next/link";
import { Empty, PageHead, Panel } from "@/components/app/CrmUi";
import { btn } from "@/components/ui/styles";
import { tradeForActivity } from "@/lib/catalog";
import { nextState } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { totals } from "@/lib/documents";
import { formatMoney, goalPlan, paidOn, realRates, recommend, sameCity, sentOn } from "@/lib/goals";
import type { Prospect } from "@/lib/types";
import { ActivityGoals } from "@/components/calendar/ActivityGoals";
import { activityCounts, type ActivitySource, type ActivityTargets } from "@/lib/calendar-stats";

export const metadata: Metadata = { title: "Objectifs" };

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;
/** Lien vers l'explorateur : une ville, ou toutes les villes de l'objectif d'un coup. */
const explorerLink = (city?: string | string[], trade?: string) => {
  const list = (Array.isArray(city) ? city : city ? [city] : []).filter(Boolean);
  return `/app/explorer?${new URLSearchParams({ ...(list[0] && { q: list[0] }), ...(list.length > 1 && { villes: list.slice(1).join(";") }), ...(trade && { metier: trade }) })}`;
};

function Meter({ value, max, tone = "bg-cuivre" }: { value: number; max: number; tone?: string }) {
  const w = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-encre/8" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span className={`block h-full rounded-full ${tone} transition-[width] duration-700`} style={{ width: `${w}%` }} />
    </span>
  );
}

function Step({ done, target, title, hint, href, cta }: { done: number; target: number; title: string; hint: string; href: string; cta: string }) {
  const ok = target > 0 && done >= target;
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-encre/5 py-3 last:border-0">
      <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${ok ? "bg-sauge text-white" : "bg-encre/8 text-encre/60"}`} aria-hidden>{ok ? "✓" : ""}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-encre">{title}</p>
        <p className="text-xs text-encre/55">{hint}</p>
      </div>
      <span className="text-sm font-semibold text-encre tabular-nums">{done} / {target}</span>
      <Link href={href} className={btn.small}>{cta}</Link>
    </li>
  );
}

export default async function GoalsPage() {
  const lock = await pageLock("business_plan");
  if (lock) return <LockedFeature {...lock} />;
  const { all, mine, repo, today, me } = await crmData();
  const [goals, docs, sites, activity, events, reminders] = await Promise.all([
    repo.getGoals().catch(() => null),
    repo.listDocuments(),
    repo.listSites().catch(() => []),
    repo.getActivityGoals().catch(() => null),
    repo.listEvents().catch(() => []),
    repo.listReminders().catch(() => []),
  ]);
  const calls = allCalls(mine);
  const month = today.slice(0, 7);
  const monday = (() => {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  })();

  // Résultats réels du mois et de la semaine.
  const paid = docs.filter((d) => d.kind === "facture" && d.status === "paye");
  const paidMonth = paid.filter((d) => paidOn(d).slice(0, 7) === month);
  const cash = paidMonth.reduce((s, d) => s + totals(d.data).ht, 0);
  const sentQuotes = docs.filter((d) => d.kind === "devis" && d.status !== "brouillon");
  const callsIn = (from: string) => calls.filter((c) => c.at.slice(0, 10) >= from);
  const real = {
    month: { contacts: callsIn(`${month}-01`).length, rdv: callsIn(`${month}-01`).filter((c) => c.result === "RDV fixé").length, quotes: sentQuotes.filter((d) => sentOn(d).slice(0, 7) === month).length, sales: paidMonth.length },
    week: { contacts: callsIn(monday).length, rdv: callsIn(monday).filter((c) => c.result === "RDV fixé").length, quotes: sentQuotes.filter((d) => sentOn(d).slice(0, 10) >= monday).length },
    today: callsIn(today).length,
  };

  const rr = goals ? realRates(calls, docs, goals.rates, dayOffset(-90)) : null;
  const rates = rr ? { contactToRdv: rr.contactToRdv.value, rdvToQuote: rr.rdvToQuote.value, quoteToSale: rr.quoteToSale.value } : null;
  const plan = goals && rates ? goalPlan(goals, rates) : null;
  const m = (n: number) => formatMoney(n, goals?.currency ?? "EUR");

  // Rythme du mois : où l'on devrait en être aujourd'hui.
  const dayOfMonth = Number(today.slice(8, 10));
  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const expected = goals ? Math.round((goals.monthly * dayOfMonth) / daysInMonth) : 0;

  // À relancer, à faire aujourd'hui.
  const due = mine.filter(isOpen).filter((p) => { const n = nextState(p, today); return n && (n.late || n.today); });
  const staleQuotes = docs.filter((d) => d.kind === "devis" && d.status === "envoye" && sentOn(d).slice(0, 10) <= dayOffset(-7).slice(0, 10));
  const unpaid = docs.filter((d) => d.kind === "facture" && d.status === "envoye");

  // Commerces recommandés : à contacter, triés par intérêt (pas de site, ville et métier visés, priorité).
  const withSite = new Map(sortDemos(sites).reverse().map((s) => [s.prospectId, s.id]));
  const pool = mine.filter(isFresh);
  const inArea = (p: Prospect) => !goals?.cities.length || goals.cities.some((c) => sameCity(c, p.geo?.communeName ?? "") || sameCity(c, p.city));
  const ranked = pool.map((p) => ({ p, ...recommend(p, goals) })).sort((a, b) => b.score - a.score || b.p.createdAt.localeCompare(a.p.createdAt));
  const picks = [...ranked.filter((r) => inArea(r.p)), ...ranked.filter((r) => !inArea(r.p))].slice(0, 6);
  const firstNoSite = picks.find((r) => !r.p.website && !withSite.has(r.p.id))?.p;

  // Par ville.
  const cityRows = (goals?.cities ?? []).map((c) => {
    const here = all.filter((p) => sameCity(c, p.geo?.communeName ?? "") || sameCity(c, p.city));
    const hereCalls = allCalls(here);
    return { city: c, total: here.length, todo: here.filter(isFresh).length, active: here.filter((p) => ACTIVE_STATUSES.includes(p.status)).length, clients: here.filter((p) => p.status === "client").length, calls: hereCalls.length, rdv: hereCalls.filter((x) => x.result === "RDV fixé").length };
  });

  // Conseils tirés des vraies données uniquement.
  const tips: { text: string; href: string; cta: string }[] = [];
  const areaPool = pool.filter(inArea).length;
  if (plan && areaPool < plan.week.contacts) tips.push({ text: `Il reste ${plural(areaPool, "commerce")} à appeler${goals?.cities.length ? " dans vos villes" : ""}, pour ${plan.week.contacts} appels prévus cette semaine. Lancez une recherche pour en trouver d'autres.`, href: explorerLink(goals?.cities, goals?.trades[0]), cta: "Chercher des commerces" });
  if (staleQuotes.length) tips.push({ text: `${plural(staleQuotes.length, "devis envoyé", "devis envoyés")} sans réponse depuis plus de 7 jours : une relance aujourd'hui peut débloquer une vente.`, href: "/app/documents", cta: "Voir les devis" });
  if (unpaid.length) tips.push({ text: `${plural(unpaid.length, "facture envoyée", "factures envoyées")} pas encore ${unpaid.length > 1 ? "payées" : "payée"} (${m(unpaid.reduce((s, d) => s + totals(d.data).ht, 0))} HT).`, href: "/app/documents", cta: "Voir les factures" });
  if (goals && rr?.contactToRdv.real && rr.contactToRdv.value < goals.rates.contactToRdv - 2) tips.push({ text: `Vos appels donnent ${rr.contactToRdv.value} % de rendez-vous (vous aviez prévu ${goals.rates.contactToRdv} %). Le plan en tient compte ; un script d'appel retravaillé peut faire monter ce taux.`, href: "/app/scripts", cta: "Scripts d'appel" });
  const bestCity = cityRows.filter((c) => c.calls >= 10).sort((a, b) => b.rdv / b.calls - a.rdv / a.calls)[0];
  if (bestCity && cityRows.filter((c) => c.calls >= 10).length > 1) tips.push({ text: `C'est à ${bestCity.city} que vos appels marchent le mieux : ${pct(bestCity.rdv, bestCity.calls)} % de rendez-vous.`, href: explorerLink(bestCity.city, goals?.trades[0]), cta: `Prospecter ${bestCity.city}` });

  // Objectifs d'activité : progression réelle du jour, de la semaine et du mois.
  const source: ActivitySource = {
    calls: calls.map((c) => ({ at: c.at, prospectId: c.prospect.id })),
    sites: sites.filter((x) => mine.some((p) => p.id === x.prospectId)),
    quotesSent: sentQuotes.map((d) => sentOn(d)),
    invoicesPaid: paid.map((d) => paidOn(d)),
    events: events.filter((e) => !e.assignedTo || !me || e.assignedTo === me.userId),
    reminders: reminders.filter((r) => !r.assignedTo || !me || r.assignedTo === me.userId),
  };
  const activityDone = { day: activityCounts(source, today, today), week: activityCounts(source, monday, today), month: activityCounts(source, `${month}-01`, today) };
  const suggested: ActivityTargets | null = plan
    ? {
        day: { calls: plan.perDay, contacted: plan.perDay, followUps: 0, demos: 0, quotes: 0, sales: 0 },
        week: { calls: plan.week.contacts, contacted: plan.week.contacts, followUps: 0, demos: plan.week.rdv, quotes: plan.week.quotes, sales: plan.week.sales },
        month: { calls: plan.contacts, contacted: plan.contacts, followUps: 0, demos: plan.rdv, quotes: plan.quotes, sales: plan.sales },
      }
    : null;

  const templates = (goals?.trades ?? []).map((t) => ({ t, model: tradeForActivity(t) })).filter((x) => x.model);

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8" data-objectifs>
      <PageHead title={me ? `Objectifs de ${me.name}` : "Mes objectifs"} sub={goals ? `Objectif : ${m(goals.monthly)} par mois${goals.cities.length ? ` · ${goals.cities.join(", ")}` : ""}` : "Votre objectif du mois et le plan pour l'atteindre."}>
        <Link href="/app/objectifs/modifier" className={btn.ghost}>{goals ? "Modifier mes objectifs" : "Fixer mon objectif"}</Link>
      </PageHead>

      <ActivityGoals targets={activity} done={activityDone} suggested={suggested} />

      {!goals || !plan ? (
        <section className="mt-6 rounded-2xl bg-gradient-to-br from-cuivre/20 to-transparent p-6 ring-1 ring-cuivre/30" data-sans-objectif>
          <h2 className="font-display text-2xl text-encre">Combien voulez-vous gagner par mois ?</h2>
          <p className="mt-2 max-w-xl text-encre/70">Indiquez votre objectif, vos villes et vos métiers : Websolt calcule combien d&apos;appels, de rendez-vous et de devis il vous faut, et vous montre chaque jour quoi faire.</p>
          <Link href="/app/objectifs/modifier" className={`${btn.copper} mt-4`}>Fixer mon objectif</Link>
        </section>
      ) : (
        <>
          <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="rounded-2xl border border-encre/10 bg-white p-5 sm:p-6" data-progression>
              <p className="flex justify-between text-xs font-semibold tracking-wide text-encre/55 uppercase">Encaissé ce mois-ci <Link href="/app/documents?type=facture&etat=paye" className="normal-case tracking-normal text-cuivre-800 hover:underline" data-kpi-lien>Voir les factures payées →</Link></p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-4xl text-encre tabular-nums">{m(cash)}</span>
                <span className="text-encre/55">sur {m(goals.monthly)}</span>
              </p>
              <div className="mt-4"><Meter value={cash} max={goals.monthly} tone={cash >= goals.monthly ? "bg-sauge" : "bg-cuivre"} /></div>
              <p className="mt-2 text-sm text-encre/65">
                {cash >= goals.monthly
                  ? "Objectif atteint ce mois-ci."
                  : `${pct(cash, goals.monthly)} % de l'objectif · encore ${m(goals.monthly - cash)}, soit ${plural(Math.ceil((goals.monthly - cash) / goals.avgPrice), "site")} à ${m(goals.avgPrice)}.`}
                {cash < goals.monthly && cash > 0 && (cash >= expected ? " Vous êtes en avance sur le rythme du mois." : ` Au rythme du mois, vous devriez être à ${m(expected)}.`)}
              </p>
              <p className="mt-1 text-xs text-encre/45">D&apos;après vos factures marquées « payée » ({plural(paidMonth.length, "facture")}), hors taxes.</p>
            </div>

            <div className="rounded-2xl border border-encre/10 bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold tracking-wide text-encre/55 uppercase">Ce mois-ci <span className="ml-1 rounded-full bg-cuivre/15 px-2 py-0.5 text-[10px] text-cuivre-800 normal-case">réel / estimation</span></p>
              <ul className="mt-3 space-y-3">
                {([
                  ["Appels passés", real.month.contacts, plan.contacts, "/app/communications?type=appel&periode=mois"],
                  ["Rendez-vous", real.month.rdv, plan.rdv, "/app/communications?type=appel&periode=mois&resultat=RDV%20fix%C3%A9"],
                  ["Devis envoyés", real.month.quotes, plan.quotes, "/app/documents?type=devis&etat=envoyes"],
                  ["Sites vendus", real.month.sales, plan.sales, "/app/clients"],
                ] as const).map(([t, v, max, href]) => (
                  <li key={t}>
                    <Link href={href} className="-mx-2 block rounded-lg px-2 py-1 transition hover:bg-encre/5" data-barre-lien>
                      <div className="flex justify-between text-sm"><span className="text-encre/70">{t}</span><span className="font-semibold text-encre tabular-nums">{v} <span className="font-normal text-encre/45">/ {max}</span></span></div>
                      <div className="mt-1"><Meter value={v} max={max} tone="bg-encre/60" /></div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            <Panel title="Aujourd'hui" hint="Votre plan du jour">
              <ul data-plan-jour>
                <Step done={real.today} target={plan.perDay} title={`Passer ${plural(plan.perDay, "appel")}`} hint="Pour tenir votre objectif du mois" href="/app/appels" cta="Lancer les appels" />
                {due.length > 0 && <Step done={0} target={due.length} title={`${plural(due.length, "relance ou rendez-vous", "relances ou rendez-vous")} prévus`} hint="Étapes du jour ou en retard" href="/app/aujourdhui" cta="Voir" />}
                {staleQuotes.length > 0 && <Step done={0} target={staleQuotes.length} title={`Relancer ${plural(staleQuotes.length, "devis", "devis")}`} hint="Envoyés il y a plus de 7 jours" href="/app/documents" cta="Relancer" />}
                {firstNoSite && <Step done={0} target={1} title={`Préparer la démo de ${firstNoSite.name}`} hint="Le commerce n'a pas de site : montrez-lui le sien" href={`/app/prospects/${firstNoSite.id}/demo`} cta="Créer la démo" />}
              </ul>
            </Panel>
            <Panel title="Cette semaine" hint={`depuis lundi · estimation sur ${plural(goals.daysPerWeek, "jour")}`}>
              <ul className="space-y-3" data-plan-semaine>
                {([
                  ["Appels", real.week.contacts, plan.week.contacts, "/app/communications?type=appel&periode=semaine"],
                  ["Rendez-vous", real.week.rdv, plan.week.rdv, "/app/communications?type=appel&periode=semaine&resultat=RDV%20fix%C3%A9"],
                  ["Devis envoyés", real.week.quotes, plan.week.quotes, "/app/documents?type=devis&etat=envoyes"],
                ] as const).map(([t, v, max, href]) => (
                  <li key={t}>
                    <Link href={href} className="-mx-2 block rounded-lg px-2 py-1 transition hover:bg-encre/5" data-barre-lien>
                      <div className="flex justify-between text-sm"><span className="text-encre/70">{t}</span><span className="font-semibold text-encre tabular-nums">{v} / {max}</span></div>
                      <div className="mt-1"><Meter value={v} max={max} /></div>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-encre/50">
                Taux utilisés : {rates!.contactToRdv} % des appels → rendez-vous{rr!.contactToRdv.real ? " (vos résultats)" : ""}, {rates!.rdvToQuote} % → devis{rr!.rdvToQuote.real ? " (vos résultats)" : ""}, {rates!.quoteToSale} % de devis acceptés{rr!.quoteToSale.real ? " (vos résultats)" : ""}. Une estimation, pas une garantie.
              </p>
            </Panel>
          </section>
        </>
      )}

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="À appeler en premier" hint={goals?.cities.length ? "Dans vos villes et vos métiers" : "Parmi vos prospects à contacter"}>
          {picks.length ? (
            <ul data-recommandes>
              {picks.map(({ p, why }) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 border-b border-encre/5 py-3 last:border-0">
                  <div className="min-w-0 flex-1">
                    <Link href={`/app/prospects/${p.id}`} className="font-semibold text-encre hover:text-cuivre-800 hover:underline">{p.name}</Link>
                    <p className="truncate text-xs text-encre/55">{[p.activity, p.city, p.phone].filter(Boolean).join(" · ")}</p>
                    <p className="mt-1 flex flex-wrap gap-1.5">{why.map((w) => <span key={w} className="rounded-full bg-encre/6 px-2 py-0.5 text-[11px] font-semibold text-encre/70">{w}</span>)}</p>
                  </div>
                  {p.phone && <a href={`tel:${p.phone.replace(/\s/g, "")}`} className={btn.small}>Appeler</a>}
                  {withSite.has(p.id) ? <Link href={`/app/sites/${withSite.get(p.id)}`} className={btn.small}>Voir la démo</Link> : <Link href={`/app/prospects/${p.id}/demo`} className={btn.small}>Créer la démo</Link>}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>
              Aucun prospect à contacter pour l&apos;instant.{" "}
              <Link href={explorerLink(goals?.cities, goals?.trades[0])} className="font-semibold text-cuivre-800 underline">Chercher des commerces</Link>
            </Empty>
          )}
        </Panel>

        <Panel title="Conseils" hint="D'après vos résultats">
          {tips.length ? (
            <ul className="space-y-3" data-conseils>
              {tips.map((t) => (
                <li key={t.text} className="rounded-xl bg-encre/4 p-3 text-sm text-encre/80 ring-1 ring-encre/8">
                  {t.text}
                  <Link href={t.href} className="mt-2 block text-xs font-semibold text-cuivre-800 hover:underline">{t.cta} →</Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Pas encore assez de résultats pour des conseils personnalisés : ils apparaîtront avec vos premiers appels et devis.</Empty>
          )}
        </Panel>
      </section>

      {goals && (cityRows.length > 0 || templates.length > 0) && (
        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          {cityRows.length > 0 && (
            <Panel title="Par ville" hint="Prospects enregistrés">
              <table className="w-full text-left text-sm" data-par-ville>
                <thead className="text-xs font-semibold tracking-wide text-encre/55 uppercase"><tr><th className="py-2">Ville</th><th>À appeler</th><th>En cours</th><th>Clients</th><th className="text-right">Rendez-vous</th></tr></thead>
                <tbody>
                  {cityRows.map((c) => (
                    <tr key={c.city} className="border-t border-encre/5">
                      <td className="py-2.5"><Link href={explorerLink(c.city, goals.trades[0])} className="font-semibold text-encre hover:underline">{c.city}</Link></td>
                      <td className="tabular-nums"><Link href={`/app/prospects?ville=${encodeURIComponent(c.city)}&statut=jamais`} className="hover:underline" data-cellule-lien>{c.todo}</Link></td>
                      <td className="tabular-nums"><Link href={`/app/prospects?ville=${encodeURIComponent(c.city)}&statut=actifs`} className="hover:underline" data-cellule-lien>{c.active}</Link></td>
                      <td className="tabular-nums"><Link href={`/app/prospects?ville=${encodeURIComponent(c.city)}&statut=client`} className="hover:underline" data-cellule-lien>{c.clients}</Link></td>
                      <td className="text-right tabular-nums">{c.calls ? `${c.rdv} (${pct(c.rdv, c.calls)} %)` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          )}
          {templates.length > 0 && (
            <Panel title="Modèles pour vos métiers" hint="À montrer en rendez-vous">
              <ul className="grid gap-2 sm:grid-cols-2" data-modeles-metiers>
                {templates.map(({ t, model }) => (
                  <li key={t} className="flex items-center justify-between gap-2 rounded-xl p-3 ring-1 ring-encre/10">
                    <span className="min-w-0"><span className="block truncate font-semibold text-encre">{model!.name}</span><span className="text-xs text-encre/55">pour « {t} »</span></span>
                    <Link href={`/app/modeles?metier=${model!.id}`} className={btn.small}>Voir</Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </section>
      )}
    </div>
  );
}
