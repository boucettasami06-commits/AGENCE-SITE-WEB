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
        <p className="vr-verre mx-auto mb-8 w-fit rounded-full px-6 py-2.5 text-center text-sm font-semibold text-encre" data-promo>
          {promo.label} · –{promo.percent} % sur le premier mois
          <span className="block text-xs font-normal text-encre/70">
            Pour un nouvel abonnement{promoEndLabel(promo) ? `, jusqu'au ${promoEndLabel(promo)} inclus` : ""}. Le tarif mensuel habituel s&apos;applique ensuite.
          </span>
        </p>
      )}
      <div className="grid items-stretch gap-5 md:grid-cols-3">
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
              className={`vr-lueur relative flex flex-col rounded-[1.9rem] p-6 text-left ${
                featured
                  ? "order-first bg-white ring-2 ring-cuivre shadow-[0_40px_70px_-36px_rgb(42_92_240/0.55)] md:order-none md:-my-3 md:py-9"
                  : "vr-verre"
              }`}
            >
              {featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full z-[2] bg-cuivre px-3.5 py-1 text-xs font-semibold text-white" data-recommandee>
                  Recommandé par Websolt
                </span>
              )}
              <h2 className="text-lg font-semibold text-encre">{p.name}</h2>
              <p className="mt-3 text-encre" data-prix>
                <span className="font-display text-[2.9rem] leading-none">{priceLabel(first, p.currency)}</span>
                <span className="text-encre/60"> TTC{promo ? " le premier mois" : " / mois"}</span>
              </p>
              {promo && (
                <p className="mt-1.5 text-sm text-encre/70" data-prix-ensuite>
                  puis {priceLabel(p.priceCents, p.currency)} TTC / mois
                </p>
              )}
              <p className="mt-5 font-display text-2xl text-encre">{n(p.prospectQuota)} <span className="font-sans text-base font-normal tracking-normal text-encre/70">prospects par mois</span></p>
              <p className="mt-1 text-xs leading-snug text-encre/60" data-mention>{planLegalLine(p.prospectQuota)}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {rows(p).map((text) => (
                  <li key={text} className="flex gap-2 text-encre-700">
                    <span aria-hidden className="shrink-0 font-bold text-cuivre">✓</span>
                    <span className={featured ? "font-medium" : ""}>{text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-2">
                {canPay ? (
                  <Link
                    href={href}
                    data-choisir={p.id}
                    className={
                      featured
                        ? "relative z-[2] block rounded-full bg-cuivre px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-cuivre-700"
                        : "relative z-[2] block rounded-full bg-white/80 px-4 py-3 text-center text-sm font-semibold text-encre ring-1 ring-encre/12 transition hover:bg-white"
                    }
                  >
                    {featured && context === "paywall" ? "Débloquer mon site avec Pro" : `Choisir ${p.name}`}
                  </Link>
                ) : (
                  <>
                    <span className="block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-encre/60 ring-1 ring-encre/12" data-ouverture>Ouverture prochaine</span>
                    {featured && (
                      <Link href={demoHref} data-voir-demo className="relative z-[2] block rounded-full bg-cuivre px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-cuivre-700">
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
    <div className="overflow-x-auto rounded-[1.75rem] bg-white shadow-[var(--vr-ombre)] ring-1 ring-encre/8">
      <table className="w-full min-w-[34rem] text-sm text-encre-700" data-comparatif>
        <thead>
          <tr className="text-left">
            <th className="px-4 py-3 font-medium text-encre/60">Fonctionnalité</th>
            {paid.map((p) => <th key={p.id} className="px-4 py-3 font-semibold text-encre">{p.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {lines.map(([label, cell]) => (
            <tr key={label} className="border-t border-encre/7">
              <td className="px-4 py-2.5 text-encre/70">{label}</td>
              {paid.map((p) => <td key={p.id} className={`px-4 py-2.5 ${cell(p) === "Non" ? "text-encre/60" : ""}`}>{cell(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
