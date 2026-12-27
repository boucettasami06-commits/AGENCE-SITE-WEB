import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutBox } from "@/components/billing/CheckoutBox";
import { PackColumn } from "@/components/billing/CreditsBar";
import { OfferCards, OfferTable } from "@/components/billing/OfferCards";
import { billingView, checkoutReady, offersFor, publicPacks, publicPlans } from "@/lib/billing/server";
import { activePromo, firstMonthCents, promoFor } from "@/lib/billing/promo";
import { crmCreditsLine, priceLabel } from "@/lib/billing/plans";
import { TERMS_DRAFT } from "@/lib/legal/terms";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Mes achats" };

export default async function AbonnementPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const { session, repo } = await getRepo();
  const plans = await publicPlans();
  if (!one(q.offre)) return <Overview />;
  const view = await billingView(repo, session).catch(() => null);
  const plan = plans.find((p) => p.id === one(q.offre) && p.priceCents > 0) ?? plans.find((p) => p.id === "pro") ?? plans.find((p) => p.priceCents > 0)!;
  const promo = view?.subscribed ? null : promoFor(activePromo(), plan.id);
  const first = firstMonthCents(plan.priceCents, promo);
  const open = checkoutReady(plans) && !TERMS_DRAFT && Boolean(plan.whopPlanId);
  return (
    <CheckoutBox
      title={`Offre ${plan.name}`}
      sub="Abonnement mensuel, résiliable à tout moment."
      lines={[
        first < plan.priceCents ? `${priceLabel(first, plan.currency)} le premier mois (${promo!.label}, −${promo!.percent} %), puis ${priceLabel(plan.priceCents, plan.currency)} par mois` : `${priceLabel(plan.priceCents, plan.currency)} par mois`,
        `${plan.features.users} utilisateur${plan.features.users > 1 ? "s" : ""}`,
        `${plan.generationQuota.toLocaleString("fr-FR")} jetons par mois : 1 jeton par site généré`,
        crmCreditsLine(plan.prospectQuota),
        "Renouvellement automatique chaque mois ; la résiliation prend effet à la fin du mois payé.",
      ]}
      kind="offre"
      id={plan.id}
      site={one(q.site) || undefined}
      open={open && !view?.member}
      demo={session.demo}
      beta={Boolean(session.beta)}
      error={one(q.erreur) || undefined}
      backHref="/app/abonnement"
    />
  );
}

const n = (x: number) => x.toLocaleString("fr-FR");

/** « Mes achats » : l'offre en cours, les packs de jetons et de crédits, les abonnements et le tableau comparatif. */
async function Overview() {
  const { session, repo } = await getRepo();
  const [view, team, all, packs] = await Promise.all([billingView(repo, session), repo.getTeam().catch(() => null), publicPlans(), publicPacks()]);
  const { plans, ready } = offersFor(all, session);
  const promo = view.subscribed ? null : activePromo();
  const current = view.subscribed ? view.plan.id : null;
  const users = view.plan.features.users;
  const facts: [string, string, string?][] = view.enforced
    ? [
        ["Offre", view.subscribed ? view.plan.name : "Aucune", view.subscribed ? `${priceLabel(view.plan.priceCents, view.plan.currency)} par mois` : "Choisissez une offre ci-dessous"],
        ["Renouvellement", view.renewal ? new Date(view.renewal).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : "—", view.data.subscription?.cancelAtPeriodEnd ? "Résiliation demandée : l'accès s'arrête à cette date" : undefined],
        ["Utilisateurs", view.subscribed ? `${n(Math.max(1, team?.members.length ?? 1))} sur ${n(users)}` : "—", users > 1 ? "Soldes partagés par l'équipe" : undefined],
        ["Soldes", `${n(view.balance.generation.total)} jeton${view.balance.generation.total > 1 ? "s" : ""}`, `${n(view.balance.prospect.total)} crédit${view.balance.prospect.total > 1 ? "s" : ""} CRM`],
      ]
    : [];
  const canBuy = ready && !view.member && !session.demo;
  const date = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
  // Packs achetés (et remboursements) : les mouvements « achat » du journal des soldes, le plus récent d'abord.
  const bought = view.data.ledger.filter((e) => e.reason === "achat" || e.reason === "remboursement").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 font-ui text-white sm:px-8" data-abonnement>
      <h1 className="text-3xl font-bold tracking-tight">Mes achats</h1>
      <p className="mt-1.5 max-w-2xl text-white/70">
        {session.demo
          ? "Espace de démonstration : aucun abonnement n'est nécessaire et rien n'est décompté."
          : !view.enforced
            ? "Votre compte n'est pas limité pour le moment. Voici les offres telles qu'elles seront proposées."
            : view.member
              ? "L'abonnement de votre équipe est géré par son responsable : vous utilisez ses jetons et ses crédits."
              : "Votre abonnement, les packs de jetons et de crédits, et le comparatif des formules."}
      </p>
      {facts.length > 0 && (
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-offre-en-cours={current ?? "aucune"}>
          {facts.map(([label, value, note]) => (
            <div key={label} className="rounded-2xl bg-[#0a0e24]/75 p-4 ring-1 ring-white/15">
              <dt className="text-sm text-white/60">{label}</dt>
              <dd className="mt-1 text-lg font-semibold">{value}{note && <span className="block text-sm font-normal text-white/65">{note}</span>}</dd>
            </div>
          ))}
        </dl>
      )}
      {view.enforced && !session.demo && (
        <p className="mt-4 text-sm"><Link href="/app/credits" className="font-semibold text-[#a9baff] underline underline-offset-4 hover:text-white">Voir le détail des jetons et des crédits</Link></p>
      )}
      <h2 id="packs" className="mt-10 scroll-mt-20 text-xl font-semibold">Packs de jetons et de crédits</h2>
      <p className="mt-1.5 max-w-2xl text-sm text-white/70">
        {!ready
          ? "Le paiement en ligne n'est pas encore ouvert : voici les prix, les achats seront possibles à l'ouverture."
          : view.member
            ? "Le responsable de votre équipe gère les packs : demandez-lui d'en ajouter."
            : "Un pack s'ajoute à votre solde et reste valable 12 mois, même quand le solde inclus se renouvelle."}
      </p>
      <div className="mt-5 grid gap-7 rounded-3xl border border-[#2a3672] bg-[#0a1130]/85 p-5 text-[#f3f6ff] sm:p-7 md:grid-cols-2 md:gap-6" data-packs-page>
        <PackColumn wallet="generation" packs={packs} canBuy={canBuy} beta={Boolean(session.beta)} />
        <PackColumn wallet="prospect" packs={packs} canBuy={canBuy} beta={Boolean(session.beta)} />
      </div>
      {view.enforced && !session.demo && (
        <section className="mt-6" data-packs-achetes>
          <h3 className="text-base font-semibold">Packs achetés</h3>
          {bought.length === 0 ? (
            <p className="mt-1.5 text-sm text-white/60">Aucun pack acheté pour le moment.</p>
          ) : (
            <ul className="mt-2 divide-y divide-white/10 rounded-2xl bg-[#0a0e24]/75 text-sm ring-1 ring-white/15">
              {bought.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5">
                  <span>
                    <strong className="font-semibold">{e.delta > 0 ? "+" : "−"}{n(Math.abs(e.delta))}</strong> {e.wallet === "generation" ? `jeton${Math.abs(e.delta) > 1 ? "s" : ""}` : `crédit${Math.abs(e.delta) > 1 ? "s" : ""} CRM`}
                    {e.reason === "remboursement" && <span className="text-white/60"> · achat remboursé</span>}
                  </span>
                  <span className="text-white/60">{date(e.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      <h2 id="abonnements" className="mt-12 scroll-mt-20 text-xl font-semibold">Abonnements{current ? " : changer d'offre" : ""}</h2>
      {!ready && <p className="mt-1.5 text-sm text-white/70" data-offres-fermees>Le paiement en ligne n&apos;est pas encore ouvert : aucun achat n&apos;est possible pour le moment.</p>}
      <div className="mt-8"><OfferCards plans={plans} ready={ready} promo={promo} context="app" current={current} member={view.member} /></div>
      <h2 id="comparatif" className="mt-12 mb-4 scroll-mt-20 text-xl font-semibold">Tableau comparatif</h2>
      <OfferTable plans={plans} promo={promo} current={current} />
      <p className="mt-5 text-sm text-white/60">
        Prix toutes taxes comprises. Jetons et crédits inclus reviennent à leur niveau de départ chaque mois ; ceux achetés en plus s&apos;y ajoutent et restent valables 12 mois. <Link href="/conditions#credits" className="underline underline-offset-4 hover:text-white">Règles complètes</Link>
      </p>
    </main>
  );
}
