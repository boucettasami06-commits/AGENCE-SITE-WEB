import type { Metadata } from "next";
import { CheckoutBox } from "@/components/billing/CheckoutBox";
import { checkoutReady, publicPlans } from "@/lib/billing/server";
import { activePromo, firstMonthCents } from "@/lib/billing/promo";
import { planLegalLine, priceLabel } from "@/lib/billing/plans";
import { TERMS_DRAFT } from "@/lib/legal/terms";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "S'abonner" };

export default async function AbonnementPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const { session } = await getRepo();
  const plans = await publicPlans();
  const plan = plans.find((p) => p.id === one(q.offre) && p.priceCents > 0) ?? plans.find((p) => p.id === "pro") ?? plans.find((p) => p.priceCents > 0)!;
  const promo = activePromo();
  const first = firstMonthCents(plan.priceCents, promo);
  const open = checkoutReady(plans) && !TERMS_DRAFT && Boolean(plan.whopPlanId);
  return (
    <CheckoutBox
      title={`Offre ${plan.name}`}
      sub="Abonnement mensuel, résiliable à tout moment."
      lines={[
        first < plan.priceCents ? `${priceLabel(first, plan.currency)} le premier mois (${promo!.label}, −${promo!.percent} %), puis ${priceLabel(plan.priceCents, plan.currency)} par mois` : `${priceLabel(plan.priceCents, plan.currency)} par mois`,
        planLegalLine(plan.prospectQuota),
        `${plan.generationQuota.toLocaleString("fr-FR")} générations de sites par mois`,
        "Renouvellement automatique chaque mois ; la résiliation prend effet à la fin du mois payé.",
      ]}
      kind="offre"
      id={plan.id}
      site={one(q.site) || undefined}
      open={open}
      demo={session.demo}
      beta={Boolean(session.beta)}
      error={one(q.erreur) || undefined}
      backHref="/offres"
    />
  );
}
