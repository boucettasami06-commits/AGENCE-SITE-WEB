import Link from "next/link";
import { Bars, Empty, Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { AddProviderForm, BudgetForm, GoogleForm, InvoiceActions, InvoiceForm, ProviderForm, RateRow, SyncButton } from "@/components/costs/CostForms";
import { BackButton } from "@/components/ui/BackButton";
import { alerts, estimateLines, evolution, featureCosts, googleCalls, monthsBack, monthView, profitability, userCosts, type Basis, type Currency, type Snapshot, type Spend } from "@/lib/costs/calc";
import { parseSettings } from "@/lib/costs/settings";

/** Clés présentes sur le serveur (jamais leur valeur) : dit ce qui est relié par API et ce qui reste à saisir. */
export interface CostKeys {
  anthropicAdmin: boolean;
  anthropicApi: boolean;
  vercel: boolean;
  google: boolean;
  server: boolean;
}

const money = (n: number, c: Currency = "EUR") => `${n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0${c === "EUR" ? "€" : "$"}`;
const int = (n: number) => Math.round(n).toLocaleString("fr-FR");
const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const dayName = (d: string | null | undefined) => (d ? new Date(d.length === 10 ? `${d}T00:00:00Z` : d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" }) : "—");

const BASIS: Record<Basis, { label: string; cls: string; title: string }> = {
  api: { label: "Réel · API", cls: "bg-sauge-100 text-sauge", title: "Montant relevé par l'API de facturation du fournisseur" },
  facture: { label: "Réel · saisi", cls: "bg-sky-100 text-sky-800", title: "Montant d'une facture saisie par un administrateur" },
  estimation: { label: "Estimation", cls: "bg-amber-100 text-amber-800", title: "Usages comptés par Websolt × tarifs de référence : ce n'est pas une facture" },
  aucune: { label: "À saisir", cls: "bg-encre/5 text-encre/60", title: "Aucune donnée : saisissez la facture du fournisseur" },
};
const Badge = ({ basis }: { basis: Basis }) => <span title={BASIS[basis].title} className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${BASIS[basis].cls}`} data-origine={basis}>{BASIS[basis].label}</span>;

const FEATURES: Record<string, string> = {
  telephone: "Numéros de téléphone, à la demande",
  verification: "Numéros de téléphone, vérification automatique",
  fiche: "Fiche Google complète (note, horaires)",
  photos: "Photos Google dans les sites",
  explorateur: "Recherche de commerces par Google",
  conception: "Conception de site par IA",
  textes: "Textes rédigés par IA",
  import: "Import d'un site : adaptation par IA",
  prospect: "Prospect créé depuis une adresse de site",
};
const MODE = { api: "API officielle", interne: "Compté par Websolt", manuel: "Saisie manuelle" } as const;
const LEVEL = { critique: "border-alerte/30 bg-alerte/5 text-alerte", attention: "border-amber-300 bg-amber-50 text-amber-900", info: "border-encre/10 bg-encre/[0.03] text-encre/70" } as const;

/** Montant d'une dépense dans sa devise, suivi de sa valeur en euros quand elle est connue. */
function SpendText({ s }: { s: Spend }) {
  if (s.basis === "aucune") return <span className="text-encre/45">—</span>;
  const parts = [s.usd ? money(s.usd, "USD") : null, s.eurNative ? money(s.eurNative, "EUR") : null].filter(Boolean);
  return (
    <span className="tabular-nums">
      {parts.join(" + ") || money(0, "EUR")}
      {s.usd > 0 && <span className="block text-xs text-encre/50">{s.eur === null ? "taux de change manquant" : `≈ ${money(s.eur)}`}</span>}
      {s.incomplete && <span className="block text-xs text-cuivre-800">incomplet : un tarif n&apos;est pas saisi</span>}
    </span>
  );
}

/**
 * Vue du module « Coûts et rentabilité » pour un mois. Ne lit rien elle-même : le relevé vient de la page,
 * qui a vérifié que le compte est administrateur.
 */
export function CostsView({ snap, month, current, today, keys }: { snap: Snapshot; month: string; current: string; today: string; keys: CostKeys }) {
  const now = new Date(`${today}T12:00:00Z`);
  const cfg = parseSettings(snap.settings);
  const view = monthView(snap);
  const evo = evolution(snap);
  const profit = profitability(snap, now);
  const costs = userCosts(snap, now);
  const features = featureCosts(snap);
  const warn = month === current ? alerts(snap, today) : [];
  /** Faux tant qu'aucun fournisseur n'a de dépense connue ce mois-ci : on affiche alors « — », jamais un zéro qui passerait pour un coût nul. */
  const known = view.rows.some((r) => r.spend.basis !== "aucune");
  const cumulative = evo.reduce((n, e) => n + e.spendEur, 0);
  const cumulativeRevenue = evo.reduce((n, e) => n + e.revenueEur, 0);
  const months = monthsBack(current, 12).reverse();
  const googleLines = estimateLines(snap, "google_places", month);
  const aiLines = estimateLines(snap, "anthropic", month);
  const gUsage = snap.usage.filter((u) => u.month === month && u.provider === "google_places");
  const g = { calls: googleCalls(snap), hits: gUsage.reduce((n, u) => n + Number(u.hits), 0), errors: gUsage.reduce((n, u) => n + Number(u.errors), 0), cached: gUsage.reduce((n, u) => n + Number(u.cached), 0) };
  const aiUsage = snap.usage.filter((u) => u.month === month && u.provider === "anthropic");
  const ai = { calls: aiUsage.reduce((n, u) => n + Number(u.calls), 0), tin: aiUsage.reduce((n, u) => n + Number(u.units_in), 0), tout: aiUsage.reduce((n, u) => n + Number(u.units_out), 0) };
  const invoices = snap.entries.filter((e) => e.kind === "facture");
  const providerName = (id: string) => snap.providers.find((p) => p.id === id)?.name ?? id;
  const connected = (id: string) => (id === "anthropic" ? keys.anthropicAdmin : id === "vercel" ? keys.vercel : false);
  const th = "py-1.5 pr-3 font-medium";
  const td = "py-2 pr-3";

  return (
    <main className="mx-auto w-full max-w-6xl min-w-0 space-y-6 px-5 py-8 lg:px-10" data-couts>
      <BackButton href="/app/admin" />
      <PageHead title="Coûts et rentabilité" sub="Dépenses techniques de Websolt, revenus et marges. Chaque montant indique son origine : relevé d'API, facture saisie ou estimation.">
        <SyncButton />
      </PageHead>

      <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Mois affiché" data-couts-mois>
        {months.map((m) => (
          <Link key={m} href={m === current ? "/app/admin/couts" : `/app/admin/couts?mois=${m}`} aria-current={m === month ? "page" : undefined} className={`rounded-full px-3 py-1 ${m === month ? "bg-encre font-semibold text-ivoire" : "border border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}>
            {new Date(`${m}-01T00:00:00Z`).toLocaleDateString("fr-FR", { month: "short", year: "2-digit", timeZone: "UTC" })}
          </Link>
        ))}
      </nav>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-encre/60" data-couts-legende>
        <span>Origine des montants :</span>
        {(Object.keys(BASIS) as Basis[]).map((b) => <span key={b} className="inline-flex items-center gap-1.5"><Badge basis={b} />{BASIS[b].title}</span>)}
      </div>

      {month === current && (
        <Panel title="Alertes" hint={warn.length ? `${warn.length}` : "aucune"} id="alertes">
          {warn.length ? (
            <ul className="space-y-2" data-couts-alertes-liste>
              {warn.map((a) => (
                <li key={a.key} className={`rounded-xl border px-3 py-2 text-sm ${LEVEL[a.level]}`} data-alerte={a.level}>
                  <strong className="font-semibold">{a.title}</strong>
                  <span className="block text-xs opacity-90">{a.body}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-encre/60">Aucune alerte. Elles apparaissent ici, et en notification dans l&apos;application, quand un plafond approche, qu&apos;un solde saisi passe sous son seuil ou qu&apos;une facture arrive à échéance.</p>
          )}
        </Panel>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi label={`Dépenses · ${monthName(month)}`} value={known ? money(view.totalEur) : "—"} hint={!known ? "aucune dépense connue : fournisseurs à relier ou factures à saisir" : `dont ${money(view.realEur)} réels et ${money(view.estimatedEur)} estimés${view.usdUnconverted ? ` · ${money(view.usdUnconverted, "USD")} non convertis` : ""}`} />
        <Kpi label="Dépenses cumulées · 12 mois" value={cumulative ? money(cumulative) : "—"} hint={`revenus encaissés sur la période : ${money(cumulativeRevenue)}`} />
        <Kpi label="Revenus encaissés du mois" value={money(view.revenueEur)} hint="abonnements et packs payés, hors comptes de test" />
        <Kpi label="Marge du mois" value={known ? money(profit.marginEur) : "—"} tone={!known ? undefined : profit.marginEur < 0 ? "alerte" : "ok"} hint={!known ? "dépenses du mois non connues" : profit.marginPct === null ? "encaissé − dépenses" : `${profit.marginPct.toLocaleString("fr-FR")} % des revenus`} />
        <Kpi label="Coût par compte actif" value={!known || profit.costPerActiveAccount === null ? "—" : money(profit.costPerActiveAccount)} hint={`${int(costs.activeAccounts)} compte${costs.activeAccounts > 1 ? "s" : ""} actif${costs.activeAccounts > 1 ? "s" : ""} ce mois-ci`} />
        <Kpi label="Coût par site généré" value={!known || profit.costPerSite === null ? "—" : money(profit.costPerSite)} hint={`${int(view.sites)} site${view.sites > 1 ? "s" : ""} créé${view.sites > 1 ? "s" : ""} ce mois-ci`} />
      </div>
      {view.totalEur === 0 && <p className="text-sm text-encre/60" data-couts-vide>Aucune dépense n&apos;est connue pour {monthName(month)} : aucun fournisseur n&apos;est encore relié par API et aucune facture n&apos;a été saisie. Rien n&apos;est affiché à la place.</p>}

      <Panel title="Fournisseurs" hint={monthName(month)} id="fournisseurs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-sm" data-couts-fournisseurs>
            <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Fournisseur</th><th className={th}>Suivi</th><th className={th}>Dépense du mois</th><th className={th}>Origine</th><th className={th}>Plafond mensuel</th><th className={th}>Solde saisi</th><th className={th}>Dernier relevé</th></tr></thead>
            <tbody>
              {view.rows.map(({ provider: p, spend }) => {
                const used = p.currency === "USD" ? spend.usd : spend.eurNative;
                const ratio = p.monthly_cap ? Math.min(100, (used / p.monthly_cap) * 100) : null;
                return (
                  <tr key={p.id} className="border-t border-encre/10 align-top" data-fournisseur={p.id}>
                    <td className={`${td} font-medium text-encre`}>{p.name}</td>
                    <td className={`${td} text-encre/70`}>
                      {MODE[p.mode]}
                      {p.mode === "api" && <span className={`block text-xs ${connected(p.id) ? "text-sauge" : "text-cuivre-800"}`}>{connected(p.id) ? "clé configurée" : "clé non configurée : saisie manuelle"}</span>}
                    </td>
                    <td className={td}><SpendText s={spend} />{spend.through && <span className="block text-xs text-encre/50">jusqu&apos;au {dayName(spend.through)}</span>}</td>
                    <td className={td}><Badge basis={spend.basis} /></td>
                    <td className={td}>
                      {p.monthly_cap ? (
                        <>
                          <span className="tabular-nums">{money(p.monthly_cap, p.currency)}</span>
                          <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-encre/10"><span className={`block h-full rounded-full ${ratio! >= 100 ? "bg-alerte" : ratio! >= cfg.alerts.budgetPct ? "bg-amber-500" : "bg-sauge"}`} style={{ width: `${ratio}%` }} /></span>
                          <span className="text-xs text-encre/50">{Math.round(ratio!)} % utilisés</span>
                        </>
                      ) : <span className="text-encre/45">aucun</span>}
                    </td>
                    <td className={td}>{p.balance === null ? <span className="text-encre/45">à saisir</span> : <><span className={`tabular-nums ${p.low_balance !== null && p.balance <= p.low_balance ? "font-semibold text-alerte" : ""}`}>{money(p.balance, p.currency)}</span><span className="block text-xs text-encre/50">saisi le {dayName(p.balance_at)}</span></>}</td>
                    <td className={`${td} text-xs text-encre/60`}>{p.sync_error ? <span className="text-alerte">{p.sync_error}</span> : p.sync_ok_at ? dayName(p.sync_ok_at) : p.mode === "api" ? "jamais" : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-encre/55">Une facture saisie pour un fournisseur déjà relevé par API n&apos;est pas ajoutée à la dépense : elle sert au suivi des paiements. Aucun fournisseur ne donne son solde prépayé par API : les soldes sont ceux que vous saisissez, avec leur date.</p>
        <div className="mt-4 space-y-3">
          {snap.providers.map((p) => (
            <details key={p.id} className="rounded-xl border border-encre/10 px-3 py-2">
              <summary className="cursor-pointer text-sm font-medium text-encre">{p.name}{!p.active && <span className="ml-2 text-xs font-normal text-encre/50">non suivi</span>} <span className="text-xs font-normal text-encre/50">· plafond, solde, seuil d&apos;alerte</span></summary>
              {p.note && <p className="mt-2 text-xs text-encre/60">{p.note}</p>}
              <div className="mt-3"><ProviderForm id={p.id} currency={p.currency} removable={p.mode === "manuel"} value={{ monthlyCap: p.monthly_cap, balance: p.balance, lowBalance: p.low_balance, note: p.note, active: p.active }} /></div>
            </details>
          ))}
          <AddProviderForm />
        </div>
      </Panel>

      <Panel title="Évolution sur 12 mois" hint="dépenses, revenus encaissés, marge" id="evolution">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-encre/55 uppercase">Dépenses par mois</p>
            <Bars rows={evo.map((e) => ({ label: monthName(e.month), value: e.spendEur, note: money(e.spendEur), href: `/app/admin/couts?mois=${e.month}` }))} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-couts-evolution>
              <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Mois</th><th className={`${th} text-right`}>Dépenses</th><th className={`${th} text-right`}>dont estimées</th><th className={`${th} text-right`}>Revenus</th><th className={`${th} text-right`}>Marge</th></tr></thead>
              <tbody>
                {[...evo].reverse().map((e) => (
                  <tr key={e.month} className="border-t border-encre/10">
                    <td className={td}>{monthName(e.month)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(e.spendEur)}</td>
                    <td className={`${td} text-right tabular-nums text-encre/55`}>{e.estimatedEur ? money(e.estimatedEur) : "—"}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(e.revenueEur)}</td>
                    <td className={`${td} text-right tabular-nums font-semibold ${e.marginEur < 0 ? "text-alerte" : e.marginEur > 0 ? "text-sauge" : "text-encre/45"}`}>{e.spendEur || e.revenueEur ? money(e.marginEur) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Panel>

      <Panel title="Rentabilité" hint={monthName(month)} id="rentabilite">
        {!known && <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" data-couts-marges-incompletes>Aucune dépense n&apos;est connue pour ce mois : les marges ci-dessous ne tiennent compte d&apos;aucun coût et ne sont pas des marges réelles. Reliez un fournisseur ou saisissez ses factures.</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <Kpi label="Marge réelle du mois" value={money(profit.marginEur)} tone={profit.marginEur < 0 ? "alerte" : "ok"} hint="revenus encaissés − dépenses" />
          <Kpi label="Revenu récurrent théorique" value={money(profit.mrrEur)} hint="abonnés actifs × prix de l'offre" />
          <Kpi label="Marge théorique" value={money(profit.mrrMarginEur)} tone={profit.mrrMarginEur < 0 ? "alerte" : "ok"} hint="revenu récurrent − dépenses du mois" />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm" data-couts-offres>
            <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Offre</th><th className={`${th} text-right`}>Prix TTC</th><th className={`${th} text-right`}>Abonnés</th><th className={`${th} text-right`}>Coût par abonné</th><th className={`${th} text-right`}>Marge par abonné</th><th className={`${th} text-right`}>Taux</th></tr></thead>
            <tbody>
              {profit.plans.map((p) => (
                <tr key={p.planId} className="border-t border-encre/10" data-offre={p.planId}>
                  <td className={`${td} font-medium`}>{p.name}</td>
                  <td className={`${td} text-right tabular-nums`}>{money(p.priceEur)}</td>
                  <td className={`${td} text-right tabular-nums`}>{int(p.subscribers)}</td>
                  <td className={`${td} text-right tabular-nums`}>{money(p.costPerSubscriber)}{p.projected && <span className="block text-xs text-amber-800">projection</span>}</td>
                  <td className={`${td} text-right tabular-nums font-semibold ${p.marginPerSubscriber < 0 ? "text-alerte" : "text-sauge"}`}>{money(p.marginPerSubscriber)}</td>
                  <td className={`${td} text-right tabular-nums`}>{p.marginPct === null ? "—" : `${p.marginPct.toLocaleString("fr-FR")} %`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-encre/55">Marges estimées : coût d&apos;un abonné = sa part des dépenses IA et Google (au prorata de ses usages) + une part égale des dépenses communes. « Projection » : aucune offre de ce type n&apos;a d&apos;abonné réel, le coût moyen d&apos;un compte actif est utilisé. Les frais de paiement et la TVA éventuelle ne sont comptés que si leurs factures sont saisies.</p>
      </Panel>

      <Panel title="Coût par utilisateur" hint={`${monthName(month)} · ${int(costs.users.length)} compte${costs.users.length > 1 ? "s" : ""}`} id="utilisateurs">
        {costs.users.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[60rem] text-sm" data-couts-utilisateurs>
              <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Compte</th><th className={th}>Offre</th><th className={`${th} text-right`}>Encaissé</th><th className={`${th} text-right`}>IA</th><th className={`${th} text-right`}>Google</th><th className={`${th} text-right`}>Part commune</th><th className={`${th} text-right`}>Coût</th><th className={`${th} text-right`}>Marge</th><th className={`${th} text-right`}>Sites</th><th className={`${th} text-right`}>Crédits CRM</th><th className={`${th} text-right`}>Jetons</th></tr></thead>
              <tbody>
                {costs.users.slice(0, 100).map((u) => (
                  <tr key={u.ownerId} className="border-t border-encre/10">
                    <td className={td}>{u.email ?? <code className="text-xs">{u.ownerId.slice(0, 8)}</code>}{u.beta && <span className="ml-1.5 rounded-full bg-encre/5 px-1.5 py-0.5 text-[11px] text-encre/60">compte de test</span>}</td>
                    <td className={`${td} text-encre/70`}>{u.planName ?? "—"}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(u.revenueEur)}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(u.aiEur)}{u.tokens > 0 && <span className="block text-xs text-encre/50">{int(u.tokens)} tokens</span>}</td>
                    <td className={`${td} text-right tabular-nums`}>{money(u.googleEur)}{u.googleCalls + u.googleCached > 0 && <span className="block text-xs text-encre/50">{int(u.googleCalls)} recherches · {int(u.googleCached)} en mémoire</span>}</td>
                    <td className={`${td} text-right tabular-nums text-encre/70`}>{money(u.sharedEur)}</td>
                    <td className={`${td} text-right tabular-nums font-semibold`}>{money(u.costEur)}</td>
                    <td className={`${td} text-right tabular-nums font-semibold ${u.marginEur < 0 ? "text-alerte" : "text-sauge"}`}>{u.beta ? "—" : money(u.marginEur)}</td>
                    <td className={`${td} text-right tabular-nums`}>{int(u.sites)}</td>
                    <td className={`${td} text-right tabular-nums`}>{int(u.credits)}</td>
                    <td className={`${td} text-right tabular-nums`}>{int(u.generations)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>Aucun compte actif sur {monthName(month)}.</Empty>}
        <p className="mt-3 text-xs text-encre/55">Dépenses communes du mois : {money(costs.sharedEur)}, réparties à parts égales entre les {int(costs.activeAccounts)} comptes actifs (hors comptes de test). Les crédits CRM et les jetons sont des compteurs d&apos;usage : ils ne coûtent rien par eux-mêmes à Websolt.</p>
      </Panel>

      <Panel title="Coût par fonctionnalité" hint={`${monthName(month)} · estimations`} id="fonctionnalites">
        {features.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm" data-couts-fonctions>
              <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Fonctionnalité</th><th className={`${th} text-right`}>Appels payants</th><th className={`${th} text-right`}>Réussis</th><th className={`${th} text-right`}>Servis par la mémoire</th><th className={`${th} text-right`}>Erreurs</th><th className={`${th} text-right`}>Tokens</th><th className={`${th} text-right`}>Coût estimé</th></tr></thead>
              <tbody>
                {features.map((f) => (
                  <tr key={`${f.provider}|${f.feature}`} className="border-t border-encre/10">
                    <td className={td}>{FEATURES[f.feature] ?? f.feature}<span className="block text-xs text-encre/45">{providerName(f.provider)}</span></td>
                    <td className={`${td} text-right tabular-nums`}>{int(f.calls)}</td>
                    <td className={`${td} text-right tabular-nums`}>{int(f.hits)}</td>
                    <td className={`${td} text-right tabular-nums`}>{int(f.cached)}</td>
                    <td className={`${td} text-right tabular-nums`}>{int(f.errors)}</td>
                    <td className={`${td} text-right tabular-nums`}>{f.tokens ? int(f.tokens) : "—"}</td>
                    <td className={`${td} text-right tabular-nums`}>{f.estimate === null ? <span className="text-cuivre-800">tarif à saisir</span> : money(f.estimate, f.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>Aucun usage payant compté sur {monthName(month)}. Les générations à partir des modèles et la prospection gratuite ne coûtent rien en service externe.</Empty>}
        <p className="mt-3 text-xs text-encre/55">Estimations avant quota gratuit du fournisseur : usages comptés par Websolt × tarifs de référence ci-dessous.</p>
      </Panel>

      <Panel title="Google Places" hint={cfg.google.enabled ? (keys.google ? "activé" : "activé, clé absente") : "désactivé"} id="google">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Recherches payantes du mois" value={`${int(g.calls)} / ${int(cfg.google.globalMonthlyCap)}`} hint={`plafond par compte : ${int(cfg.google.userMonthlyCap)}`} tone={g.calls >= cfg.google.globalMonthlyCap && cfg.google.enabled ? "alerte" : undefined} />
          <Kpi label="Réponses servies par la mémoire" value={int(g.cached)} hint="commerces déjà introuvables : aucun coût" tone="ok" />
          <Kpi label="Numéros et fiches trouvés" value={int(g.hits)} hint={`${int(g.errors)} erreur${g.errors > 1 ? "s" : ""} de Google`} />
          <Kpi label="Coût estimé du mois" value={googleLines.some((l) => l.amount === null) ? "—" : money(googleLines.reduce((n, l) => n + (l.amount ?? 0), 0), "USD")} hint="après quota gratuit, d'après les tarifs ci-dessous" />
        </div>
        <div className="mt-4"><GoogleForm keyPresent={keys.google} value={cfg.google} /></div>
        {googleLines.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Type de recherche</th><th className={`${th} text-right`}>Appels comptés</th><th className={`${th} text-right`}>dont gratuits (quota du mois)</th><th className={`${th} text-right`}>Coût estimé</th></tr></thead>
              <tbody>{googleLines.map((l) => <tr key={l.sku} className="border-t border-encre/10"><td className={td}>{l.label}</td><td className={`${td} text-right tabular-nums`}>{int(l.units)}</td><td className={`${td} text-right tabular-nums`}>{int(l.free)}</td><td className={`${td} text-right tabular-nums`}>{l.amount === null ? "tarif à saisir" : money(l.amount, l.currency)}</td></tr>)}</tbody>
            </table>
          </div>
        )}
        <details className="mt-4 rounded-xl border border-encre/10 px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium text-encre">Tarifs de référence Google Places <span className="text-xs font-normal text-encre/50">· prix par appel et quota gratuit mensuel</span></summary>
          <p className="mt-2 text-xs text-cuivre-800">Valeurs indicatives, non vérifiées sur le site de Google au moment de leur saisie : comparez-les à la grille tarifaire de votre console Google Cloud, corrigez-les, puis cochez « vérifié par moi ». La facture réelle se lit dans Google Cloud et se saisit plus bas.</p>
          <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[46rem] text-sm"><thead><tr className="text-left text-xs text-encre/50"><th className={th}>Tarif</th><th className={th}>Prix</th><th className={th}>Gratuits / mois</th><th className={th} /><th /></tr></thead><tbody>{snap.rates.filter((r) => r.provider === "google_places").map((r) => <RateRow key={r.sku} provider={r.provider} sku={r.sku} label={r.label} unit={r.unit} price={r.price_micros === null ? null : r.price_micros / 1e6} free={r.free_monthly} verified={r.verified} currency={r.currency} />)}</tbody></table></div>
        </details>
        <p className="mt-3 text-xs text-encre/55">Une recherche Google n&apos;a lieu qu&apos;au clic, pour un commerce sans numéro, et jamais pour un compte de démonstration ou de test. Le numéro est affiché sans être enregistré : seul l&apos;identifiant du lieu est gardé. Revoir un numéro plus tard compte donc comme une nouvelle consultation. Elle ne consomme aucun crédit CRM.</p>
      </Panel>

      <Panel title="Anthropic (IA)" hint={keys.anthropicApi ? "clé d'utilisation configurée" : "IA non activée : aucune clé"} id="ia">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Appels à l'IA du mois" value={int(ai.calls)} />
          <Kpi label="Tokens envoyés" value={int(ai.tin)} />
          <Kpi label="Tokens produits" value={int(ai.tout)} />
          <Kpi label="Coût estimé" value={aiLines.length && !aiLines.some((l) => l.amount === null) ? money(aiLines.reduce((n, l) => n + (l.amount ?? 0), 0), "USD") : "—"} hint={aiLines.some((l) => l.amount === null) ? "tarif par million de tokens à saisir" : "tokens comptés × tarif saisi"} />
        </div>
        <ul className="mt-3 space-y-1 text-sm text-encre/70">
          <li><strong className="font-semibold text-encre">Dépense réelle :</strong> {keys.anthropicAdmin ? "relevée chaque jour par l'API d'analyse des coûts d'Anthropic (clé d'administration configurée)." : "non relevée : la clé d'administration (ANTHROPIC_ADMIN_KEY) n'est pas configurée. Saisissez les factures plus bas, ou ajoutez la clé dans Vercel."}</li>
          <li><strong className="font-semibold text-encre">Solde prépayé :</strong> Anthropic ne le fournit par aucune API. Saisissez-le dans « Fournisseurs » ; il est affiché avec sa date de saisie.</li>
          <li><strong className="font-semibold text-encre">Tokens :</strong> comptés par Websolt à chaque appel, par compte et par fonctionnalité, depuis la mise en service de ce module.</li>
        </ul>
        <details className="mt-4 rounded-xl border border-encre/10 px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium text-encre">Tarifs de référence de l&apos;IA <span className="text-xs font-normal text-encre/50">· prix par million de tokens</span></summary>
          <p className="mt-2 text-xs text-encre/60">Aucun prix n&apos;est prérempli : reportez ceux de la grille tarifaire d&apos;Anthropic pour obtenir une estimation par compte quand la dépense réelle n&apos;est pas relevée.</p>
          <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[46rem] text-sm"><thead><tr className="text-left text-xs text-encre/50"><th className={th}>Tarif</th><th className={th}>Prix</th><th className={th}>Gratuits / mois</th><th className={th} /><th /></tr></thead><tbody>{snap.rates.filter((r) => r.provider === "anthropic").map((r) => <RateRow key={r.sku} provider={r.provider} sku={r.sku} label={r.label} unit={r.unit} price={r.price_micros === null ? null : r.price_micros / 1e6} free={r.free_monthly} verified={r.verified} currency={r.currency} />)}</tbody></table></div>
        </details>
      </Panel>

      <Panel title="Factures et paiements" hint={`${invoices.length} sur 12 mois`} id="factures">
        {invoices.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm" data-couts-factures>
              <thead><tr className="text-left text-xs text-encre/50"><th className={th}>Fournisseur</th><th className={th}>Période</th><th className={`${th} text-right`}>Montant</th><th className={th}>État</th><th className={th}>Échéance</th><th className={th}>N°</th><th /></tr></thead>
              <tbody>
                {invoices.map((e) => {
                  const late = e.status === "a_payer" && e.due_date !== null && e.due_date < today;
                  return (
                    <tr key={e.id} className="border-t border-encre/10 align-top">
                      <td className={td}>{providerName(e.provider_id)}{e.label && <span className="block text-xs text-encre/50">{e.label}</span>}</td>
                      <td className={`${td} whitespace-nowrap text-encre/70`}>{dayName(e.period_start)}{e.period_end !== e.period_start && ` → ${dayName(e.period_end)}`}</td>
                      <td className={`${td} text-right tabular-nums font-medium`}>{money(Number(e.amount), e.currency)}</td>
                      <td className={td}><span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${e.status === "payee" ? "bg-sauge-100 text-sauge" : late ? "bg-alerte/10 text-alerte" : "bg-amber-100 text-amber-800"}`}>{e.status === "payee" ? `payée${e.paid_at ? ` le ${dayName(e.paid_at)}` : ""}` : late ? "en retard" : "à payer"}</span></td>
                      <td className={`${td} whitespace-nowrap ${late ? "font-semibold text-alerte" : "text-encre/70"}`}>{dayName(e.due_date)}</td>
                      <td className={`${td} text-encre/70`}>{e.reference ?? "—"}</td>
                      <td className="py-2"><InvoiceActions id={e.id} paid={e.status === "payee"} manual={e.source === "manuel"} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-encre/60">Aucune facture saisie. Reportez ici les factures de chaque fournisseur (montant, période, échéance) : elles alimentent les dépenses des fournisseurs sans API et le suivi des paiements.</p>}
        <div className="mt-4 rounded-xl border border-encre/10 p-3"><InvoiceForm today={today} providers={snap.providers.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, currency: p.currency }))} /></div>
      </Panel>

      <Panel title="Budget, alertes et taux de change" id="reglages">
        <BudgetForm alerts={cfg.alerts} fx={cfg.fx} teamShare={cfg.vercel.teamShare} />
        <p className="mt-3 text-xs text-encre/55">
          Taux appliqué : {cfg.fx.usdEur ? `1 $ = ${cfg.fx.usdEur.toLocaleString("fr-FR", { maximumFractionDigits: 4 })} € (${cfg.fx.source === "manuel" ? "saisi à la main" : "Banque centrale européenne"}${cfg.fx.at ? `, ${dayName(cfg.fx.at)}` : ""})` : "aucun pour le moment : les montants en dollars ne sont pas convertis. Il est relevé à la synchronisation, ou saisissez-le."}
          {" "}Les plafonds par fournisseur se règlent dans « Fournisseurs ».
        </p>
      </Panel>

      <Panel title="Ce qui est relié, ce qui reste à saisir" id="etat">
        <ul className="space-y-1.5 text-sm text-encre/75" data-couts-etat>
          <li><strong className="font-semibold text-encre">Anthropic :</strong> {keys.anthropicAdmin ? "dépenses relevées par API." : "dépenses à saisir (clé d'administration absente)."} Solde : toujours à saisir.</li>
          <li><strong className="font-semibold text-encre">Vercel :</strong> {keys.vercel ? `charges relevées par API (projet Websolt + ${cfg.vercel.teamShare} % des frais d'équipe).` : "charges à saisir (jeton VERCEL_API_TOKEN absent)."}</li>
          <li><strong className="font-semibold text-encre">Google Places :</strong> recherches comptées par Websolt, coût estimé ; la facture réelle se lit dans Google Cloud et se saisit ici.</li>
          <li><strong className="font-semibold text-encre">Supabase, Whop, noms de domaine, autres services :</strong> aucune API de facturation reliée : factures à saisir.</li>
          <li><strong className="font-semibold text-encre">Revenus :</strong> factures d&apos;abonnement et achats de packs enregistrés comme payés dans Websolt, hors comptes de test.</li>
          <li><strong className="font-semibold text-encre">Synchronisation automatique :</strong> une fois par jour ; le bouton en haut de page la lance tout de suite.{!keys.server && " Indisponible sur ce serveur (clé des tâches de fond absente)."}</li>
        </ul>
      </Panel>
    </main>
  );
}
