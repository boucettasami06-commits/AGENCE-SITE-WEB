import Link from "next/link";
import { planLegalLine, priceLabel, rolloverCap, type Plan } from "@/lib/billing/plans";
import { firstMonthCents, promoEndLabel, type Promo } from "@/lib/billing/promo";

const n = (x: number) => x.toLocaleString("fr-FR");

/** Modèles accessibles, en clair. */
export function modelsText(p: Plan, short = false) {
  const f = p.features;
  if (f.styles === null && f.sectors === null) return short ? "Tous" : "Tous les modèles, tous les métiers";
  if (f.styleChoice > 0) return short ? `${f.styleChoice} au choix parmi ${f.styles?.length ?? 3}` : `${f.styleChoice} modèle au choix parmi les ${f.styles?.length ?? 3}`;
  return short ? "Modèles étendus" : `Les ${f.styles?.length ?? 3} modèles, métiers principaux`;
}
const CRM: Record<Plan["features"]["crm"], string> = { basique: "CRM basique", complet: "CRM complet", avance: "CRM avancé" };

function rows(p: Plan): string[] {
  const f = p.features;
  return [
    `${n(p.generationQuota)} générations de sites par mois`,
    CRM[f.crm] + (f.crm === "basique" ? " : prospects, statuts, notes" : f.crm === "complet" ? " : rendez-vous, clients, statistiques" : " : équipe, devis et factures"),
    ...(f.automations === "avancees" ? ["Automatisations avancées"] : f.automations === "limitees" ? ["Relances automatisées"] : []),
    modelsText(p),
    ...(f.businessPlan ? ["Business plan et suivi de l'objectif"] : []),
    p.rolloverMonths ? `Report des crédits prospects ${p.rolloverMonths} mois` : "",
  ].filter(Boolean);
}

/** Offre mise en avant par Websolt. */
export const FEATURED_PLAN = "pro";

/**
 * Les offres payantes. Pro est mise en avant (au centre sur ordinateur, en premier sur mobile).
 * « paywall » : écran affiché quand un site vient d'être généré (bouton principal « Débloquer mon site avec Pro »).
 * Sans état : utilisable côté serveur comme côté client.
 */
export function OfferCards({
  plans,
  ready,
  promo = null,
  context = "default",
  demoHref = "/demo",
  siteId = null,
}: {
  plans: Plan[];
  ready: boolean;
  promo?: Promo | null;
  context?: "default" | "paywall";
  demoHref?: string;
  siteId?: string | null;
}) {
  const paid = plans.filter((p) => p.priceCents > 0).sort((a, b) => a.priceCents - b.priceCents);
  return (
    <div data-offres>
      {promo && (
        <p className="mb-8 border-l-4 border-cuivre pl-4 text-left text-lg leading-snug font-semibold text-encre" data-promo>
          {promo.label} · –{promo.percent} % sur le premier mois
          <span className="block text-sm font-normal text-encre/70">
            Pour un nouvel abonnement{promoEndLabel(promo) ? `, jusqu'au ${promoEndLabel(promo)} inclus` : ""}. Le tarif mensuel habituel s&apos;applique ensuite.
          </span>
        </p>
      )}
      <div className="grid items-stretch border-y border-encre md:grid-cols-3">
        {paid.map((p) => {
          const featured = p.id === FEATURED_PLAN;
          const first = firstMonthCents(p.priceCents, promo);
          const href = `/app/abonnement?offre=${p.id}${siteId ? `&site=${encodeURIComponent(siteId)}` : ""}`;
          const canPay = ready && Boolean(p.whopPlanId);
          return (
            <article
              key={p.id}
              data-offre={p.id}
              data-mise-en-avant={featured ? "" : undefined}
              className={`relative flex flex-col px-0 py-6 text-left md:px-6 md:first:pl-0 md:last:pr-0 ${
                featured
                  ? "order-first bg-cuivre px-6 text-[#fff] md:order-none"
                  : "border-t border-encre bg-ivoire text-encre md:border-t-0"
              }`}
            >
              <p className={`text-sm font-medium ${featured ? "" : "invisible hidden md:block"}`} {...(featured ? { "data-recommandee": "" } : { "aria-hidden": true })}>Recommandé par Websolt</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em]">{p.name}</h2>
              <p className="mt-8" data-prix>
                <span className="block font-display text-[clamp(3.5rem,7vw,6rem)] tabular-nums">{priceLabel(first, p.currency)}</span>
                <span className="mt-2 block text-[15px]">TTC{promo ? " le premier mois" : " / mois"}</span>
              </p>
              {promo && (
                <p className="mt-1 text-[15px]" data-prix-ensuite>
                  puis {priceLabel(p.priceCents, p.currency)} TTC / mois
                </p>
              )}
              <p className="mt-8 text-2xl font-semibold tracking-[-0.03em]">{n(p.prospectQuota)} <span className="text-base font-normal tracking-normal">prospects par mois</span></p>
              <p className="mt-1 text-[13px] leading-snug" data-mention>{planLegalLine(p.prospectQuota)}</p>
              <ul className="mt-6 flex-1 text-[15px]">
                {rows(p).map((text) => (
                  <li key={text} className={`border-t py-2 leading-snug ${featured ? "border-[#fff]/40" : "border-encre/15"}`}>{text}</li>
                ))}
              </ul>
              <div className="mt-6 space-y-2">
                {canPay ? (
                  <Link
                    href={href}
                    data-choisir={p.id}
                    className={
                      featured
                        ? "block bg-ivoire px-4 py-3 text-center text-sm font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire"
                        : "block border border-encre px-4 py-3 text-center text-sm font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire"
                    }
                  >
                    {featured && context === "paywall" ? "Débloquer mon site avec Pro" : `Choisir ${p.name}`}
                  </Link>
                ) : (
                  <>
                    <span className="block border border-current px-4 py-3 text-center text-sm font-medium" data-ouverture>Ouverture prochaine</span>
                    {featured && (
                      <Link href={demoHref} data-voir-demo className="block bg-ivoire px-4 py-3 text-center text-sm font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire">
                        Voir la démo
                      </Link>
                    )}
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Tableau comparatif : uniquement des fonctionnalités réellement disponibles dans Websolt. */
export function OfferTable({ plans }: { plans: Plan[] }) {
  const paid = plans.filter((p) => p.priceCents > 0);
  const yes = (b: boolean) => (b ? "Oui" : "Non");
  const lines: [string, (p: Plan) => string][] = [
    ["Prix mensuel TTC", (p) => priceLabel(p.priceCents, p.currency)],
    ["Prospects maximum par mois", (p) => n(p.prospectQuota)],
    ["Générations de sites par mois", (p) => n(p.generationQuota)],
    ["Report des crédits prospects", (p) => (p.rolloverMonths ? `${p.rolloverMonths} mois, jusqu'à ${n(rolloverCap(p))}` : "Non")],
    ["Recherche multi-villes", () => "Oui"],
    ["Modèles disponibles", (p) => modelsText(p, true)],
    ["Site à partir d'un prospect du CRM", (p) => yes(p.features.fromProspect)],
    ["CRM", (p) => ({ basique: "Basique", complet: "Complet", avance: "Avancé" })[p.features.crm]],
    ["Rendez-vous, calendrier, clients", (p) => yes(p.features.crm !== "basique")],
    ["Tableau de bord commercial", (p) => yes(p.features.crm !== "basique")],
    ["Business plan", (p) => yes(p.features.businessPlan)],
    ["Automatisations", (p) => ({ aucune: "Non", limitees: "Relances", avancees: "Avancées" })[p.features.automations]],
    ["Devis et factures", (p) => yes(p.features.quotes)],
    ["Équipe et commissions", (p) => yes(p.features.team)],
  ];
  return (
    <div className="overflow-x-auto border-y border-encre">
      <table className="w-full min-w-[34rem] text-[15px] text-encre" data-comparatif>
        <thead>
          <tr className="text-left">
            <th className="py-3 pr-4 font-medium text-encre/70">Fonctionnalité</th>
            {paid.map((p) => <th key={p.id} className="px-4 py-3 text-lg font-semibold">{p.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {lines.map(([label, cell]) => (
            <tr key={label} className="border-t border-encre/15">
              <td className="py-2.5 pr-4 text-encre/80">{label}</td>
              {paid.map((p) => <td key={p.id} className={`px-4 py-2.5 ${cell(p) === "Non" ? "text-encre/50" : ""}`}>{cell(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
