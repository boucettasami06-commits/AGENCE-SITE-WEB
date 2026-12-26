import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutBox } from "@/components/billing/CheckoutBox";
import { billingView, checkoutReady, publicPlans } from "@/lib/billing/server";
import { priceLabel, WALLET_LABEL, type Wallet } from "@/lib/billing/plans";
import { TERMS_DRAFT } from "@/lib/legal/terms";
import { getRepo } from "@/lib/session";
import { supabaseEnabled } from "@/lib/config";
import { supabasePublic } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ajouter un pack" };

export default async function AcheterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const { session, repo } = await getRepo();
  if (!supabaseEnabled()) notFound();
  const { data: pack } = await supabasePublic().from("billing_packs").select("id, name, wallet, quantity, price_cents, currency, validity_months, whop_plan_id").eq("id", one(q.pack)).eq("active", true).maybeSingle();
  if (!pack) notFound();
  const open = checkoutReady(await publicPlans()) && !TERMS_DRAFT && Boolean(pack.whop_plan_id) && !(await billingView(repo, session).catch(() => null))?.member;
  return (
    <CheckoutBox
      title={pack.name as string}
      sub={`${WALLET_LABEL[pack.wallet as Wallet]}, en plus de votre offre.`}
      lines={[
        `${priceLabel(pack.price_cents as number, pack.currency as string)}, paiement unique`,
        `Valables ${pack.validity_months} mois à compter de l'achat, conservés si vous changez d'offre`,
        "S'ajoutent à votre solde ; le solde inclus dans votre offre est utilisé en premier",
      ]}
      kind="pack"
      id={pack.id as string}
      open={open}
      demo={session.demo}
      beta={Boolean(session.beta)}
      error={one(q.erreur) || undefined}
      backHref="/app/credits"
    />
  );
}
