import type { Metadata } from "next";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { checkoutReady, publicPlans } from "@/lib/billing/server";
import { activePromo } from "@/lib/billing/promo";

export const metadata: Metadata = {
  title: "Démarrer",
  description: "Quelques questions pour préparer votre espace de démo Websolt.",
};

export const dynamic = "force-dynamic";

export default async function Page() {
  const plans = await publicPlans();
  return <Onboarding plans={plans} checkout={checkoutReady(plans)} promo={activePromo()} />;
}
