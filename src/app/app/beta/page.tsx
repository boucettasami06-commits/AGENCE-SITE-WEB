import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, Panel } from "@/components/app/CrmUi";
import { AccountCard, ArrivalForm, Checklist, ModeSwitch } from "@/components/beta/BetaPanel";
import { modelsText } from "@/components/billing/OfferCards";
import { BETA_CHECKS } from "@/lib/beta/checks";
import { betaAccess, betaOverview, type BetaAccount, type BetaEvent } from "@/lib/beta/server";
import { FEATURES, hasFeature, planById, priceLabel, requiredPlan, type Feature, type Plan } from "@/lib/billing/plans";
import { publicPlans } from "@/lib/billing/server";
import { supabasePublic } from "@/lib/supabase/server";
import { BetaReferralForm } from "@/components/referral/AdminForms";

export const metadata: Metadata = { title: "Environnement bêta", robots: { index: false } };
export const dynamic = "force-dynamic";

const n = (x: number) => x.toLocaleString("fr-FR");
const PLAN_NAME: Record<string, string> = { starter: "Starter", pro: "Pro", business: "Business" };
const PAGES: Record<Feature, string> = {
  business_plan: "Objectifs",
  stats: "Tableau de bord",
  rdv: "Calendrier",
  clients: "Clients",
  quotes: "Devis et factures",
  automations: "Automatisations",
  team: "Équipe, commissions",
  scripts: "Scripts commerciaux",
  from_prospect: "Bouton « Créer une démo » d'un prospect",
};

/** Offre réellement appliquée à un compte : celle de l'abonnement s'il est actif, sinon l'accès sans abonnement. */
function appliedPlan(plans: Plan[], a: BetaAccount) {
  const s = a.subscription;
  const active = Boolean(s && (s.status === "active" || s.status === "trialing") && (!s.period_end || new Date(s.period_end) > new Date()));
  return planById(plans, active ? s!.plan : "decouverte");
}

const KIND: Record<string, string> = {
  mode: "Mode bêta",
  ouverture: "Ouverture du compte",
  abonnement: "Abonnement",
  paiement: "Paiement simulé",
  remboursement: "Remboursement simulé",
  credits: "Crédits fictifs",
  temps: "Avance du temps",
  remise_a_zero: "Remise à zéro",
  parrainage: "Parrainage de test",
  prospects: "Arrivée de prospects",
  erreur: "Erreur",
};

/** Résumé lisible d'un événement du journal. */
function summary(e: BetaEvent): string {
  const d = e.detail as Record<string, unknown>;
  const res = (d.resultat ?? {}) as Record<string, unknown>;
  switch (e.kind) {
    case "mode": return d.active ? "activé" : "désactivé";
    case "abonnement": return `${String(d.action).replace(/_/g, " ")} · offre ${PLAN_NAME[String(d.offre)] ?? d.offre}${res.granted ? " · crédits du mois crédités" : ""}${res.prospect != null ? ` · soldes ${res.prospect} / ${res.generation}` : ""}`;
    case "paiement": return `${d.type === "pack" ? "pack" : "offre"} ${d.produit} · ${d.issue === "accepte" ? "accepté" : d.issue === "refuse" ? "refusé" : "en attente"} · ${priceLabel(Number(d.montant ?? 0))} (simulé)`;
    case "remboursement": return `achat ${String(d.reference).slice(0, 14)}…`;
    case "credits": return `${d.portefeuille === "prospect" ? "prospects" : "générations"} ${Number(d.variation) > 0 ? "+" : ""}${d.variation} · solde ${d.solde}`;
    case "temps": return `+${d.jours} jours`;
    case "remise_a_zero": return d.offre ? `rétabli avec l'offre ${PLAN_NAME[String(d.offre)] ?? d.offre}` : "sans abonnement";
    case "prospects": return `${d.found} trouvés · ${d.saved} enregistrés · ${d.rejected} incomplets · ${d.duplicates} doublons · ${d.overLimit} hors limite · ${d.consumed} crédits · ${d.coherent ? "cohérent" : "INCOHÉRENT"}`;
    default: return Object.keys(d).length ? JSON.stringify(d).slice(0, 160) : "";
  }
}

/** Environnement bêta : réservé à l'administrateur et aux comptes de test qu'il a ouverts. */
export default async function BetaPage() {
  const access = await betaAccess();
  if (!access) notFound();
  const [overview, plans, packs] = await Promise.all([
    betaOverview(access.db),
    publicPlans(),
    supabasePublic().from("billing_packs").select("id, name, wallet").eq("active", true).order("sort").then((r) => (r.data ?? []) as { id: string; name: string; wallet: string }[]),
  ]);
  if (!overview) notFound();
  const paid = plans.filter((p) => p.priceCents > 0).sort((a, b) => a.priceCents - b.priceCents);
  const me = overview.accounts.find((a) => a.owner === access.session.ownerId) ?? null;
  const features = Object.keys(FEATURES) as Feature[];
  const lockedFor = (a: BetaAccount) => {
    const plan = appliedPlan(plans, a);
    return features.filter((f) => !hasFeature(plan, f)).map((f) => {
      const req = requiredPlan(plans, { feature: f });
      return `${FEATURES[f].label}${req ? ` (offre ${req.name})` : ""}`;
    });
  };
  const yes = (b: boolean) => (b ? "✓" : "🔒");
  const matrix: [string, (p: Plan) => string][] = [
    ["Prix TTC par mois", (p) => priceLabel(p.priceCents, p.currency)],
    ["Crédits CRM par mois", (p) => n(p.prospectQuota)],
    ["Jetons par mois", (p) => n(p.generationQuota)],
    ["Utilisateurs", (p) => n(p.features.users)],
    ["CRM", (p) => ({ basique: "Limité (basique)", complet: "Complet", avance: "Avancé" })[p.features.crm]],
    ["Modèles de sites", (p) => modelsText(p)],
    ...features.map((f): [string, (p: Plan) => string] => [`${FEATURES[f].label} — ${PAGES[f]}`, (p) => yes(hasFeature(p, f))]),
    ["Niveau des automatisations", (p) => ({ aucune: "Aucune", limitees: "Relances du suivi", avancees: "Toutes" })[p.features.automations]],
  ];
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 lg:px-10" data-beta>
      <PageHead title="Environnement bêta" sub="Trois comptes de test pour essayer Websolt comme un client Starter, Pro ou Business. Rien de réel ne part d'ici.">
        {access.actor === "admin" && <Link href="/app/admin" className="text-sm font-semibold text-cuivre-800 underline">Administration des offres</Link>}
      </PageHead>

      <Panel title="Mode bêta">
        <ModeSwitch enabled={overview.enabled} admin={access.actor === "admin"} />
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-encre/70">
          <li>Aucun paiement réel : les achats des comptes de test sont simulés ici, jamais envoyés à Whop.</li>
          <li>Aucun vrai compte touché : chaque commande est refusée par la base si elle ne vise pas un compte de test.</li>
          <li>Données fictives uniquement, marquées « fictif » ; aucun e-mail réel ne part d&apos;un compte de test.</li>
          <li>Les comptes de test ne comptent pas dans les statistiques d&apos;administration.</li>
          <li>Les offres et les crédits s&apos;appliquent aux comptes de test comme ils s&apos;appliqueront aux clients, même tant que les offres ne sont pas lancées.</li>
        </ul>
      </Panel>

      <section className="space-y-3">
        <h2 className="font-semibold text-white">Comptes de test</h2>
        {overview.accounts.map((a) => (
          <AccountCard key={`${a.owner}:${a.subscription?.plan ?? ""}`} account={a} packs={packs} current={a.owner === me?.owner} locked={lockedFor(a)} open={me ? a.owner === me.owner : false} />
        ))}
      </section>

      <Panel title="Parrainage de test" hint="entre comptes de test">
        <BetaReferralForm accounts={overview.accounts.map((a) => ({ owner: a.owner, profile: a.profile }))} />
        <p className="mt-3 text-sm text-encre/65">
          Déroulé : créez le parrainage, ouvrez le compte invité et simulez son paiement (refusé, en attente, accepté), avancez son temps de 15 jours, puis passez les validations.
          Le suivi se lit dans la page « Parrainage » de chaque compte de test. Les factures simulées appliquent les réductions comme le fera le prestataire de paiement.
        </p>
      </Panel>

      <Panel title="Arrivée de prospects" hint="simulation, commerces fictifs">
        {me ? (
          <ArrivalForm balance={me.balance.prospect} />
        ) : (
          <p className="text-sm text-encre/70" data-beta-arrivee-fermee>
            Ouvrez d&apos;abord un compte de test : les prospects arrivent dans le compte lui-même, par le même chemin que pour un client. Le panneau bêta reste accessible depuis le bandeau du compte de test.
          </p>
        )}
      </Panel>

      <Panel title="Matrice des droits" hint="ce que chaque offre ouvre, telle qu'elle est réglée aujourd'hui">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm" data-beta-matrice>
            <thead>
              <tr className="text-left text-xs text-encre/50">
                <th className="py-1.5 font-medium">Droit</th>
                {paid.map((p) => <th key={p.id} className="font-medium">{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {matrix.map(([label, cell]) => (
                <tr key={label} className="border-t border-encre/5">
                  <td className="py-1.5 pr-3 text-encre/75">{label}</td>
                  {paid.map((p) => <td key={p.id} className="py-1.5 pr-3 font-medium text-encre" data-droit={p.id}>{cell(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-encre/55">
          Sans abonnement actif (jamais abonné, impayé, résilié ou expiré), seul l&apos;explorateur reste ouvert ; les prospects et les sites déjà créés sont conservés. Les réglages des offres se modifient dans l&apos;administration des offres.
        </p>
      </Panel>

      <Panel title="Checklist de validation" hint="statut et commentaire par test">
        <Checklist groups={BETA_CHECKS} state={overview.checks} />
      </Panel>

      <Panel title="Journal" hint={`${overview.events.length} dernières actions`}>
        {overview.events.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm" data-beta-journal>
              <thead><tr className="text-left text-xs text-encre/50"><th className="py-1.5 font-medium">Date</th><th className="font-medium">Compte</th><th className="font-medium">Action</th><th className="font-medium">Détail</th><th className="font-medium">Par</th></tr></thead>
              <tbody>
                {overview.events.map((e) => (
                  <tr key={e.id} className="border-t border-encre/5 align-top" data-beta-evenement={e.kind}>
                    <td className="py-1.5 pr-3 whitespace-nowrap text-encre/60">{new Date(e.at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" })}</td>
                    <td className="py-1.5 pr-3 text-encre">{e.profile ? PLAN_NAME[e.profile] : "—"}</td>
                    <td className="py-1.5 pr-3 text-encre">{KIND[e.kind] ?? e.kind}</td>
                    <td className="py-1.5 pr-3 text-encre/75">{summary(e)}</td>
                    <td className="py-1.5 text-encre/60">{e.by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-encre/60">Aucune action pour le moment.</p>
        )}
      </Panel>
    </main>
  );
}
