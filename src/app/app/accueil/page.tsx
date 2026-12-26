import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CashChart, Spark } from "@/components/app/CashChart";
import { Icon, type IconName } from "@/components/app/nav-items";
import { btn } from "@/components/ui/styles";
import { billingView, lockedFeature } from "@/lib/billing/server";
import { planLegalLine } from "@/lib/billing/plans";
import { fmtWhen, nextState } from "@/lib/crm";
import { allCalls, crmData, dayOffset, isOpen } from "@/lib/crm-data";
import { totals } from "@/lib/documents";
import { DEFAULT_RATES, formatMoney, goalPlan, paidOn, realRates, recommend, sentOn } from "@/lib/goals";
import { isFresh, type Doc } from "@/lib/types";

export const metadata: Metadata = { title: "Vue d'ensemble" };

type Tone = "alerte" | "accent" | "ok" | undefined;
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("fr-FR")} ${n > 1 ? many : one}`;
const sum = (docs: Doc[]) => docs.reduce((s, d) => s + totals(d.data).ht, 0);

function Lock({ lock, i, className = "" }: { lock: NonNullable<Awaited<ReturnType<typeof lockedFeature>>>; i: number; className?: string }) {
  return (
    <section className={`wb-card flex flex-col items-start justify-center gap-3 p-5 ${className}`} style={{ "--i": i } as React.CSSProperties} data-verrouille>
      <span className="wb-ico"><Icon name="lock" /></span>
      <div>
        <h2 className="wb-title">{lock.label}</h2>
        <p className="mt-1 max-w-md text-sm text-[#a0a6b1]">{lock.what} {lock.required ? `Inclus à partir de l'offre ${lock.required}.` : "Non disponible dans les offres actuelles."}</p>
      </div>
      <Link href="/app/offres" className={btn.small}>{lock.subscribed ? "Changer d'offre" : "Voir les offres"}</Link>
    </section>
  );
}

const Head = ({ title, sub, href, cta }: { title: string; sub?: ReactNode; href?: string; cta?: string }) => (
  <div className="flex items-baseline justify-between gap-3 px-4 pt-4 pb-2.5">
    <h2 className="wb-title">{title}{sub && <span className="wb-sub ml-2 font-normal">{sub}</span>}</h2>
    {href && <Link href={href} className="shrink-0 text-xs font-medium text-[#a9c3ff] hover:underline">{cta}</Link>}
  </div>
);

/**
 * Tableau de bord de Websolt B. Tous les chiffres sont calculés sur les données enregistrées (prospects, appels, démos,
 * devis, factures) ; les blocs hors offre restent verrouillés, avec les mêmes règles que les pages qu'ils résument.
 */
export default async function HomePage() {
  const { all, mine, repo, session, me, today, stages, team } = await crmData();
  const [goals, docs, sites, reminders, noPlan, noStats, noQuotes, noRdv, billing] = await Promise.all([
    repo.getGoals().catch(() => null),
    repo.listDocuments(),
    repo.listSites().catch(() => []),
    repo.listReminders().catch(() => []),
    lockedFeature(repo, session, "business_plan"),
    lockedFeature(repo, session, "stats"),
    lockedFeature(repo, session, "quotes"),
    lockedFeature(repo, session, "rdv"),
    billingView(repo, session).catch(() => null),
  ]);
  const m = (n: number) => formatMoney(n, goals?.currency ?? "EUR");
  const calls = allCalls(mine);
  const month = today.slice(0, 7);
  const monthName = new Date(`${today}T12:00:00Z`).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" });
  const dayOfMonth = Number(today.slice(8, 10));
  const days = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();

  /* Chiffre d'affaires du mois : factures payées, hors taxes. */
  const paidMonth = docs.filter((d) => d.kind === "facture" && d.status === "paye" && paidOn(d).slice(0, 7) === month);
  const cash = sum(paidMonth);
  const cumul = Array.from({ length: dayOfMonth }, (_, i) => sum(paidMonth.filter((d) => Number(paidOn(d).slice(8, 10)) <= i + 1)));
  const expected = goals ? (goals.monthly * dayOfMonth) / days : 0;
  const gap = cash - expected;
  const done = goals ? Math.round((cash / goals.monthly) * 100) : 0;

  /* Revenus potentiels : ce qui est déjà chiffré et pas encore encaissé. */
  const invoiced = new Set(docs.filter((d) => d.kind === "facture" && d.data.fromQuote).map((d) => d.data.fromQuote));
  const unpaid = docs.filter((d) => d.kind === "facture" && d.status === "envoye");
  const toInvoice = docs.filter((d) => d.kind === "devis" && d.status === "accepte" && !invoiced.has(d.number));
  const pending = docs.filter((d) => d.kind === "devis" && d.status === "envoye");
  const parts = [
    { label: "Devis en attente", value: sum(pending), n: pending.length, color: "#5b8cff", href: "/app/documents?type=devis&etat=envoyes" },
    { label: "Acceptés, à facturer", value: sum(toInvoice), n: toInvoice.length, color: "#d97b3a", href: "/app/documents?type=devis&etat=accepte" },
    { label: "Factures à encaisser", value: sum(unpaid), n: unpaid.length, color: "#2f9e6b", href: "/app/documents?type=facture&etat=envoye" },
  ];
  const potential = parts.reduce((s, p) => s + p.value, 0);
  const rr = realRates(calls, docs, goals?.rates ?? DEFAULT_RATES, dayOffset(-90));
  const likely = parts[1].value + parts[2].value + (parts[0].value * rr.quoteToSale.value) / 100;
  const quoted = new Set([...pending, ...toInvoice, ...unpaid].map((d) => d.prospectId));
  const warm = mine.filter((p) => (p.status === "r2" || p.status === "rdv") && !quoted.has(p.id));

  /* Progression commerciale du mois, face au plan. */
  const plan = goals && !noPlan ? goalPlan(goals, { contactToRdv: rr.contactToRdv.value, rdvToQuote: rr.rdvToQuote.value, quoteToSale: rr.quoteToSale.value }) : null;
  const monthCalls = calls.filter((c) => c.at.slice(0, 7) === month);
  const sentMonth = docs.filter((d) => d.kind === "devis" && d.status !== "brouillon" && sentOn(d).slice(0, 7) === month);
  const steps = [
    { label: "Appels passés", value: monthCalls.length, target: plan?.contacts, href: "/app/communications?type=appel&periode=mois" },
    { label: "Rendez-vous fixés", value: monthCalls.filter((c) => c.result === "RDV fixé").length, target: plan?.rdv, href: "/app/communications?type=appel&periode=mois&resultat=RDV%20fix%C3%A9" },
    ...(noQuotes ? [] : [
      { label: "Devis envoyés", value: sentMonth.length, target: plan?.quotes, href: "/app/documents?type=devis&etat=envoyes" },
      { label: "Sites vendus", value: paidMonth.length, target: plan?.sales, href: "/app/clients" },
    ]),
  ];
  const byStage = stages.map((s) => ({ ...s, n: mine.filter((p) => p.status === s.id).length }));
  const maxStage = Math.max(1, ...byStage.map((s) => s.n));

  /* Compteurs et tendances sur 14 jours. */
  const span = Array.from({ length: 14 }, (_, i) => dayOffset(i - 13).slice(0, 10));
  const labels = span.map((d) => `${d.slice(8)}/${d.slice(5, 7)}`);
  const trend = (dates: string[]) => span.map((d) => dates.filter((x) => x.slice(0, 10) === d).length);
  const fresh = mine.filter(isFresh);
  const noSite = fresh.filter((p) => !p.website).length;
  const online = sites.filter((s) => s.published).length;
  const open = mine.filter(isOpen);
  const week = dayOffset(-7);

  /* Actions prioritaires, de la plus urgente à la moins urgente. */
  const due = open.flatMap((p) => { const n = nextState(p, today); return n && (n.late || n.today) ? [{ p, n }] : []; }).sort((a, b) => `${a.n.date}${a.n.time ?? ""}`.localeCompare(`${b.n.date}${b.n.time ?? ""}`));
  const remDue = reminders.filter((r) => !r.done && r.dueAt.slice(0, 10) <= today && (!team || !r.assignedTo || r.assignedTo === session.ownerId));
  const overdue = unpaid.filter((d) => d.data.dueAt < today);
  const stale = pending.filter((d) => sentOn(d).slice(0, 10) <= dayOffset(-7).slice(0, 10));
  const hasDemo = new Set(sites.map((s) => s.prospectId));
  const best = fresh.filter((p) => !p.website && !hasDemo.has(p.id)).map((p) => ({ p, s: recommend(p, goals).score })).sort((a, b) => b.s - a.s)[0]?.p;
  const drafts = sites.filter((s) => !s.published && !s.content.preview);
  const todo: { icon: IconName; tone: Tone; title: string; sub: string; href: string }[] = [];
  for (const { p, n } of due.slice(0, 2)) todo.push({ icon: n.type.startsWith("RDV") || n.type === "Visio" ? "cal" : "phone", tone: n.late ? "alerte" : "accent", title: p.name, sub: `${n.type} · ${n.late ? "en retard, prévu " : ""}${fmtWhen(n.date, n.time, today)}`, href: `/app/appels?p=${p.id}` });
  if (due.length > 2) todo.push({ icon: "sun", tone: "accent", title: `${plural(due.length - 2, "autre étape", "autres étapes")} à traiter`, sub: "Rendez-vous et relances du jour ou en retard", href: "/app/aujourdhui" });
  for (const r of remDue.slice(0, 1)) todo.push({ icon: "bell", tone: r.dueAt.slice(0, 10) < today ? "alerte" : "accent", title: r.title, sub: remDue.length > 1 ? `Rappel · et ${plural(remDue.length - 1, "autre")}` : "Rappel du jour", href: "/app/aujourdhui" });
  if (!noQuotes) {
    if (toInvoice.length) todo.push({ icon: "doc", tone: "ok", title: `Facturer ${plural(toInvoice.length, "devis accepté", "devis acceptés")}`, sub: `${m(sum(toInvoice))} hors taxes`, href: "/app/documents?type=devis&etat=accepte" });
    if (overdue.length) todo.push({ icon: "euro", tone: "alerte", title: `Relancer ${plural(overdue.length, "facture échue", "factures échues")}`, sub: `${m(sum(overdue))} hors taxes`, href: "/app/documents?type=facture&etat=envoye" });
    if (stale.length) todo.push({ icon: "chat", tone: "accent", title: `Relancer ${plural(stale.length, "devis", "devis")} sans réponse`, sub: "Envoyés il y a 7 jours ou plus", href: "/app/documents?type=devis&etat=envoyes" });
  }
  if (billing?.enforced && billing.subscribed && (billing.low.prospect || billing.low.generation)) todo.push({ icon: "coin", tone: "alerte", title: "Crédits bientôt épuisés", sub: `${plural(billing.balance.prospect.total, "prospect")} · ${plural(billing.balance.generation.total, "génération")}`, href: "/app/credits" });
  if (best) todo.push({ icon: "spark", tone: undefined, title: `Créer la démo de ${best.name}`, sub: `${[best.activity, best.city].filter(Boolean).join(" · ")} · sans site`, href: `/app/prospects/${best.id}/demo` });
  if (drafts.length) todo.push({ icon: "screen", tone: undefined, title: `Publier ${plural(drafts.length, "démo")} en brouillon`, sub: "Pour obtenir un lien à partager", href: "/app/sites" });
  if (fresh.length < (plan?.week.contacts ?? 10)) todo.push({ icon: "search", tone: undefined, title: "Trouver de nouveaux commerces", sub: `Il reste ${plural(fresh.length, "prospect")} à contacter`, href: "/app/explorer" });

  /* Activité récente : uniquement des faits enregistrés. */
  const nameById = new Map(all.map((p) => [p.id, p.name]));
  const feed: { at: string; icon: IconName; tone: Tone; title: string; sub: string; href: string }[] = [
    ...calls.slice(0, 8).map((c) => ({ at: c.at, icon: "phone" as const, tone: (c.result === "RDV fixé" || c.result === "Intéressé" ? "ok" : undefined) as Tone, title: c.prospect.name, sub: `Appel · ${c.result}${team && c.by ? ` · ${c.by}` : ""}`, href: `/app/prospects/${c.prospect.id}` })),
    ...sites.map((s) => ({ at: s.publishedAt ?? s.createdAt, icon: "screen" as const, tone: "accent" as Tone, title: s.content.preview ? (nameById.get(s.prospectId) ?? "Démo en attente") : s.content.businessName || nameById.get(s.prospectId) || "Démo", sub: s.published ? "Démo publiée" : "Site généré", href: `/app/sites/${s.id}` })),
    ...(noQuotes ? [] : docs.filter((d) => d.status !== "brouillon").map((d) => ({
      at: d.status === "paye" ? paidOn(d) : d.status === "envoye" ? sentOn(d) : d.updatedAt,
      icon: (d.status === "paye" ? "euro" : "doc") as IconName,
      tone: (d.status === "paye" || d.status === "accepte" ? "ok" : d.status === "refuse" ? "alerte" : undefined) as Tone,
      title: d.data.client.name || d.number,
      sub: `${d.kind === "devis" ? "Devis" : "Facture"} ${{ paye: "payée", envoye: d.kind === "devis" ? "envoyé" : "envoyée", accepte: "accepté", refuse: "refusé", brouillon: "" }[d.status]} · ${m(totals(d.data).ht)}`,
      href: `/app/documents/${d.id}`,
    }))),
    ...Object.entries(Object.groupBy(mine, (p) => p.createdAt.slice(0, 10))).map(([, l]) => ({ at: l!.map((p) => p.createdAt).sort().at(-1)!, icon: "users" as const, tone: undefined as Tone, title: `${plural(l!.length, "prospect ajouté", "prospects ajoutés")}`, sub: [...new Set(l!.map((p) => p.city))].slice(0, 3).join(", "), href: "/app/prospects" })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  const ago = (iso: string) => {
    const min = Math.max(0, Math.round((new Date().getTime() - new Date(iso).getTime()) / 60000));
    return min < 1 ? "à l'instant" : min < 60 ? `${min} min` : min < 1440 ? `${Math.floor(min / 60)} h` : `${Math.floor(min / 1440)} j`;
  };

  const tiles: { label: string; value: number; sub: string; href: string; icon: IconName; spark?: { values: number[]; unit: string } }[] = [
    { label: "Prospects disponibles", value: fresh.length, sub: `${noSite} sans site · jamais contactés`, href: "/app/prospects?statut=jamais", icon: "users", spark: { values: trend(mine.map((p) => p.createdAt)), unit: "ajoutés" } },
    { label: "Sites générés", value: sites.length, sub: `${plural(online, "démo publiée", "démos publiées")}`, href: "/app/sites", icon: "spark", spark: { values: trend(sites.map((s) => s.createdAt)), unit: "générés" } },
    { label: "Appels sur 7 jours", value: calls.filter((c) => c.at >= week).length, sub: `${plural(monthCalls.length, "appel")} ce mois-ci`, href: "/app/communications?type=appel&jours=7", icon: "phone", spark: { values: trend(calls.map((c) => c.at)), unit: "appels" } },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-4 px-4 py-5 sm:px-6 lg:px-7 lg:py-6" data-tableau-b>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-encre">{me ? `Bonjour ${me.name}` : "Vue d'ensemble"}</h1>
          <p className="mt-0.5 text-sm text-[#a0a6b1] first-letter:uppercase">{new Date(`${today}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/modeles" className={btn.ghost}>Modèles de sites</Link>
          <Link href="/app/explorer" className={btn.copper}>Trouver des commerces</Link>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        {/* Objectif de chiffre d'affaires */}
        {noPlan ? <Lock lock={noPlan} i={0} className="min-h-72" /> : (
          <section className="wb-card wb-hero p-5" data-bloc="objectif">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="wb-title text-[#a0a6b1]">Encaissé en {monthName}, hors taxes</h2>
                <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
                  <span className="text-[44px] leading-none font-semibold tracking-[-0.035em] text-white sm:text-[52px]" data-ca>{m(cash)}</span>
                  {goals && <span className="text-[#a0a6b1]">sur {m(goals.monthly)}</span>}
                </p>
              </div>
              <Link href="/app/objectifs/modifier" className={btn.small}>{goals ? "Modifier l'objectif" : "Fixer un objectif"}</Link>
            </div>
            {goals ? (
              <>
                <div className="mt-4 flex items-center gap-3">
                  <span className="wb-track flex-1" role="progressbar" aria-label="Objectif du mois" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, done)}><span style={{ width: `${Math.min(100, done)}%` }} /></span>
                  <span className="text-sm font-semibold tabular-nums">{done} %</span>
                </div>
                <p className="mt-2 text-sm text-[#cfd3db]" data-rythme>
                  {cash >= goals.monthly ? "Objectif atteint ce mois-ci." : (
                    <>
                      {gap >= 0 ? <><b className="font-semibold text-[#6fdca6]">{m(gap)} d&apos;avance</b> sur le rythme du mois.</> : <><b className="font-semibold text-[#ff9c92]">{m(-gap)} de retard</b> sur le rythme du mois.</>}
                      {" "}Encore {m(goals.monthly - cash)}, soit {plural(Math.ceil((goals.monthly - cash) / goals.avgPrice), "site")} à {m(goals.avgPrice)}.
                    </>
                  )}
                </p>
                <div className="mt-4"><CashChart cumul={cumul} goal={goals.monthly} days={days} currency={goals.currency} month={monthName} /></div>
                <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#a0a6b1]">
                  <span className="flex items-center gap-2"><i className="h-0.5 w-4 bg-[#5b8cff]" />Encaissé cumulé</span>
                  <span className="flex items-center gap-2"><i className="w-4 border-t-2 border-dashed border-[#a0a6b1]" />Rythme pour atteindre {m(goals.monthly)}</span>
                </p>
              </>
            ) : (
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#cfd3db]" data-sans-objectif>
                Indiquez le chiffre d&apos;affaires que vous visez : Websolt calcule le nombre d&apos;appels, de rendez-vous et de devis nécessaires, et suit votre rythme jour après jour.
              </p>
            )}
          </section>
        )}

        {/* Revenus potentiels */}
        {noQuotes ? <Lock lock={noQuotes} i={1} className="min-h-60" /> : (
          <section className="wb-card flex flex-col p-5" style={{ "--i": 1 } as React.CSSProperties} data-bloc="potentiel">
            <h2 className="wb-title text-[#a0a6b1]">Revenus potentiels, hors taxes</h2>
            <p className="mt-1.5 text-[32px] leading-none font-semibold tracking-[-0.03em] text-white" data-potentiel>{m(potential)}</p>
            <p className="mt-2 text-sm text-[#a0a6b1]">
              {potential ? <>Dont environ <b className="font-semibold text-[#eceef2]">{m(likely)}</b> probables, avec {rr.quoteToSale.value} % de devis acceptés{rr.quoteToSale.real ? " (vos résultats)" : " (hypothèse)"}.</> : "Aucun devis ni facture en attente pour le moment."}
            </p>
            {potential > 0 && <div className="mt-4 flex h-2 gap-[2px]" aria-hidden>{parts.filter((p) => p.value).map((p) => <span key={p.label} className="rounded-full" style={{ flexGrow: p.value, background: p.color }} />)}</div>}
            <ul className="-mx-2 mt-3">
              {parts.map((p) => (
                <li key={p.label}>
                  <Link href={p.href} className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition hover:bg-white/4">
                    <i className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: p.color }} aria-hidden />
                    <span className="flex-1 text-[#cfd3db]">{p.label} <span className="text-[#868c98]">({p.n})</span></span>
                    <span className="font-medium tabular-nums">{m(p.value)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {warm.length > 0 && (
              <p className="mt-auto border-t border-white/6 pt-3 text-xs leading-relaxed text-[#a0a6b1]">
                En plus : {plural(warm.length, "prospect intéressé ou en rendez-vous", "prospects intéressés ou en rendez-vous")} sans devis{goals ? `, soit ${m(warm.length * goals.avgPrice)} si tous signaient à votre prix moyen` : ""}.
              </p>
            )}
          </section>
        )}
      </div>

      {/* Compteurs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t, i) => (
          <Link key={t.label} href={t.href} className="wb-card flex flex-col p-4" style={{ "--i": i + 2 } as React.CSSProperties} data-tuile={t.label}>
            <span className="flex items-center gap-2 text-[13px] text-[#a0a6b1]"><Icon name={t.icon} className="h-4 w-4 shrink-0" />{t.label}</span>
            <span className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-white">{t.value.toLocaleString("fr-FR")}</span>
            <span className="mt-1.5 text-xs text-[#a0a6b1]">{t.sub}</span>
            {t.spark && <span className="mt-auto block pt-3"><Spark values={t.spark.values} labels={labels} unit={t.spark.unit} /></span>}
          </Link>
        ))}
        <Link href="/app/credits" className="wb-card flex flex-col p-4" style={{ "--i": 5 } as React.CSSProperties} data-tuile="Crédits">
          <span className="flex items-center gap-2 text-[13px] text-[#a0a6b1]"><Icon name="coin" className="h-4 w-4 shrink-0" />Crédits{billing?.enforced && billing.subscribed ? ` · ${billing.plan.name}` : ""}</span>
          {billing?.enforced ? (
            <span className="mt-3 space-y-3">
              {([["Prospects", "prospect", billing.plan.prospectQuota], ["Générations", "generation", billing.plan.generationQuota]] as const).map(([l, w, q]) => (
                <span key={w} className="block" title={w === "prospect" && q ? planLegalLine(q) : undefined}>
                  <span className="mb-1.5 flex justify-between text-xs"><span className="text-[#a0a6b1]">{l}</span><span className="font-medium tabular-nums">{billing.balance[w].total.toLocaleString("fr-FR")}{q ? <span className="text-[#868c98]"> / {q.toLocaleString("fr-FR")}</span> : null}</span></span>
                  <span className="wb-track"><span style={{ width: `${q ? Math.min(100, (billing.balance[w].total / q) * 100) : 0}%`, background: billing.low[w] ? "#e0a33a" : undefined }} /></span>
                </span>
              ))}
            </span>
          ) : (
            <>
              <span className="mt-2 text-[19px] leading-7 font-semibold tracking-[-0.02em] text-white">Non décomptés</span>
              <span className="mt-1.5 text-xs text-[#a0a6b1]">{session.demo ? "L'espace de démo ne consomme aucun crédit." : "Les offres ne sont pas encore lancées."}</span>
            </>
          )}
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {/* Actions prioritaires */}
        <section className="wb-card pb-2 lg:row-span-1" style={{ "--i": 6 } as React.CSSProperties} data-bloc="priorites">
          <Head title="Actions prioritaires" href="/app/aujourdhui" cta="Ma journée" />
          {todo.length ? (
            <ul>
              {todo.slice(0, 7).map((t) => (
                <li key={t.title + t.href}>
                  <Link href={t.href} className="wb-row" data-action>
                    <span className="wb-ico" data-tone={t.tone}><Icon name={t.icon} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{t.title}</span><span className="block truncate text-xs text-[#a0a6b1]">{t.sub}</span></span>
                    <Icon name="arrow" className="wb-go h-4 w-4 shrink-0 text-[#8fb0ff]" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="px-4 py-8 text-center text-sm text-[#a0a6b1]">Rien d&apos;urgent. Profitez-en pour prospecter.</p>}
        </section>

        {/* Progression commerciale */}
        {noStats ? <Lock lock={noStats} i={7} /> : (
          <section className="wb-card pb-4" style={{ "--i": 7 } as React.CSSProperties} data-bloc="progression">
            <Head title="Progression commerciale" sub={plan ? "face au plan" : "ce mois-ci"} href="/app/tableau" cta="Tableau de bord" />
            <ul className="space-y-1 px-2">
              {steps.map((s) => (
                <li key={s.label}>
                  <Link href={s.href} className="block rounded-lg px-2 py-1.5 transition hover:bg-white/4">
                    <span className="mb-1.5 flex justify-between text-sm"><span className="text-[#cfd3db]">{s.label}</span><span className="font-medium tabular-nums">{s.value}{s.target ? <span className="text-[#868c98]"> / {s.target}</span> : null}</span></span>
                    {s.target ? <span className="wb-track"><span style={{ width: `${Math.min(100, (s.value / s.target) * 100)}%` }} /></span> : null}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="wb-sub mt-4 px-4">{plural(mine.length, "prospect")} par étape</h3>
            <div className="mt-2 flex h-20 items-end gap-1.5 px-4">
              {byStage.map((s) => (
                <Link key={s.id} href={s.id === "client" && !noRdv ? "/app/clients" : `/app/prospects?statut=${s.id}`} title={`${s.label} : ${s.n}`} aria-label={`${s.label} : ${s.n}`} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[11px] font-medium tabular-nums text-[#cfd3db]">{s.n}</span>
                  <span className="w-full max-w-6 rounded-t-[4px] bg-[#5b8cff] transition group-hover:bg-[#8fb0ff]" style={{ height: `${Math.max(3, (s.n / maxStage) * 100)}%`, opacity: s.n ? 1 : 0.25 }} />
                </Link>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5 px-4" aria-hidden>
              {byStage.map((s) => <span key={s.id} className="min-w-0 flex-1 text-center text-[10px] leading-tight break-words text-[#a0a6b1] hyphens-auto" lang="fr">{s.label}</span>)}
            </div>
          </section>
        )}

        {/* Activité récente */}
        <section className="wb-card pb-2 lg:col-span-2 xl:col-span-1" style={{ "--i": 8 } as React.CSSProperties} data-bloc="activite">
          <Head title="Activité récente" href="/app/communications" cta="Tout l'historique" />
          {feed.length ? (
            <ul>
              {feed.slice(0, 7).map((f, i) => (
                <li key={i}>
                  <Link href={f.href} className="wb-row">
                    <span className="wb-ico" data-tone={f.tone}><Icon name={f.icon} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{f.title}</span><span className="block truncate text-xs text-[#a0a6b1]">{f.sub}</span></span>
                    <time dateTime={f.at} className="shrink-0 text-xs tabular-nums text-[#868c98]">{ago(f.at)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-[#a0a6b1]">Vos appels, démos et devis apparaîtront ici.</p>
              <Link href="/app/explorer" className={`${btn.small} mt-3`}>Trouver un premier commerce</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
