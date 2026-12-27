import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Empty, PageHead } from "@/components/app/CrmUi";
import { CostsView } from "@/components/costs/CostsView";
import { BackButton } from "@/components/ui/BackButton";
import { billingAdmin } from "@/lib/billing/admin";
import { isMonth, type Snapshot } from "@/lib/costs/calc";
import { syncKeys } from "@/lib/costs/sync";

export const metadata: Metadata = { title: "Coûts et rentabilité", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Module « Coûts et rentabilité » : réservé aux comptes inscrits dans billing_admins (vérifié ici et par la base). */
export default async function CostsPage({ searchParams }: PageProps<"/app/admin/couts">) {
  const admin = await billingAdmin();
  if (!admin) notFound();
  const sp = await searchParams;
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const current = today.slice(0, 7);
  const asked = Array.isArray(sp.mois) ? sp.mois[0] : sp.mois;
  const month = isMonth(asked) && asked <= current ? asked : current;
  const { data, error } = await admin.db.rpc("cost_snapshot_admin", { p_month: month });
  if (error || !data) {
    return (
      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 lg:px-10">
        <BackButton href="/app/admin" />
        <PageHead title="Coûts et rentabilité" />
        <Empty>Le relevé des coûts n&apos;a pas pu être lu. Réessayez dans un instant.</Empty>
      </main>
    );
  }
  return <CostsView snap={data as Snapshot} month={month} current={current} today={today} keys={syncKeys()} />;
}
