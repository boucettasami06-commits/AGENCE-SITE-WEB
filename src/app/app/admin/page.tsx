import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { AdjustForm, PackRow, PlanForm } from "@/components/billing/AdminForms";
import { adminStats, billingAdmin } from "@/lib/billing/admin";
import { priceLabel } from "@/lib/billing/plans";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Administration des offres", robots: { index: false } };

const n = (x: number) => x.toLocaleString("fr-FR");

/** Administration des offres, packs et crédits : réservée aux comptes inscrits dans billing_admins. */
export default async function BillingAdminPage() {
  const admin = await billingAdmin();
  if (!admin) notFound();
  const s = await adminStats(admin.db);
  const paid = s.plans.filter((p) => p.priceCents > 0);
  const mrr = Object.values(s.mrrCents).reduce((a, b) => a + b, 0);
  return (
    <main className="max-w-6xl space-y-10 px-[var(--marge)] pt-8 pb-24" data-admin>
      <BackButton href="/app/credits" />
      <PageHead title="Administration des offres" sub="Offres, packs, crédits et abonnés. Les prix sont TTC. Les comptes de test de l'environnement bêta ne sont pas comptés.">
        <Link href="/app/beta" className="text-sm font-semibold text-cuivre-800 underline" data-vers-beta>Environnement bêta</Link>
      </PageHead>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {paid.map((p) => <Kpi key={p.id} label={`Abonnés ${p.name}`} value={n(s.subscribers[p.id] ?? 0)} hint={`${priceLabel(s.mrrCents[p.id] ?? 0)} / mois`} />)}
        <Kpi label="Revenu mensuel récurrent" value={priceLabel(mrr)} hint="abonnés actifs × prix" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Prospects consommés ce mois" value={n(s.month.prospectUsed)} />
        <Kpi label="Générations ce mois" value={n(s.month.generationUsed)} />
        <Kpi label="Crédits achetés ce mois" value={`${n(s.month.prospectBought)} / ${n(s.month.generationBought)}`} hint="prospects / générations" />
        <Kpi label="Ventes de packs" value={priceLabel(s.purchases.amountCents)} hint={`${s.purchases.count} achats · ${s.purchases.refunded} remboursés`} />
      </div>
      <Panel title="Coûts">
        <p className="text-sm text-encre/70">
          Les générations à partir des modèles ne coûtent rien en service externe. Les recherches Google (numéros manquants) sont comptées par compte, sans total centralisé pour le moment : le coût réel se lit dans la console Google Cloud.
        </p>
      </Panel>
      <Panel title="Offres">
        <div className="space-y-3">{s.plans.map((p) => <PlanForm key={p.id} plan={p} />)}</div>
      </Panel>
      <Panel title="Packs de crédits" hint="un pack n'est achetable qu'avec un produit Whop relié">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead><tr className="text-left text-xs text-encre/50"><th className="py-1.5 font-medium">Nom</th><th className="font-medium">Quantité</th><th className="font-medium">Prix TTC (€)</th><th className="font-medium">Validité (mois)</th><th className="font-medium">Proposé</th><th className="font-medium">Produit Whop</th><th /></tr></thead>
            <tbody>{s.packs.map((p) => <PackRow key={p.id} pack={p as never} />)}</tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Comptes à court de crédits" hint={`${s.atLimit.length}`}>
        {s.atLimit.length ? (
          <ul className="space-y-1 text-sm text-encre/70">
            {s.atLimit.slice(0, 50).map((x) => <li key={`${x.ownerId}:${x.wallet}`}><code className="text-xs">{x.ownerId}</code> · {x.plan} · {x.wallet === "prospect" ? "prospects" : "générations"}</li>)}
          </ul>
        ) : <p className="text-sm text-encre/60">Aucun abonné à zéro crédit.</p>}
      </Panel>
      <Panel title="Ajuster un solde">
        <AdjustForm />
      </Panel>
    </main>
  );
}
