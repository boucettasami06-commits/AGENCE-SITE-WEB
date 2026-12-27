import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutBox } from "@/components/billing/CheckoutBox";
import { OfferCards, OfferTable } from "@/components/billing/OfferCards";
import { billingView, checkoutReady, offersFor, publicPlans } from "@/lib/billing/server";
import { activePromo, firstMonthCents, promoFor } from "@/lib/billing/promo";
import { crmCreditsLine, priceLabel } from "@/lib/billing/plans";
import { TERMS_DRAFT } from "@/lib/legal/terms";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Abonnement" };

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

/** Abonnement en cours, choix de l'offre et tableau comparatif. */
async function Overview() {
  const { session, repo } = await getRepo();
  const [view, team, all] = await Promise.all([billingView(repo, session), repo.getTeam().catch(() => null), publicPlans()]);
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
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 font-ui text-white sm:px-8" data-abonnement>
      <h1 className="text-3xl font-bold tracking-tight">Abonnement</h1>
      <p className="mt-1.5 max-w-2xl text-white/70">
        {session.demo
          ? "Espace de démonstration : aucun abonnement n'est nécessaire et rien n'est décompté."
          : !view.enforced
            ? "Votre compte n'est pas limité pour le moment. Voici les offres telles qu'elles seront proposées."
            : view.member
              ? "L'abonnement de votre équipe est géré par son responsable : vous utilisez ses jetons et ses crédits."
              : "Votre offre, vos soldes et le comparatif des formules."}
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
      <h2 className="mt-10 text-xl font-semibold">{current ? "Changer d'offre" : "Choisir une offre"}</h2>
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
