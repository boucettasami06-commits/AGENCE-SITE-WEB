import Link from "next/link";
import { crmCreditsLine, priceLabel, type Plan } from "@/lib/billing/plans";
import { firstMonthCents, promoEndLabel, promoFor, type Promo } from "@/lib/billing/promo";

const n = (x: number) => x.toLocaleString("fr-FR");

/** Modèles accessibles, en clair. */
export function modelsText(p: Plan, short = false) {
  const f = p.features;
  if (f.styles === null && f.sectors === null) return short ? "Les 3, tous les métiers" : "Les 3 styles, tous les métiers";
  if (f.styleChoice > 0) return short ? "1 au choix, métiers principaux" : "1 style au choix : Studio, Immersif ou Signature";
  return short ? `Les ${f.styles?.length ?? 3}, métiers principaux` : `Les ${f.styles?.length ?? 3} styles, métiers principaux`;
}
const CRM: Record<Plan["features"]["crm"], string> = { basique: "CRM basique", complet: "CRM complet", avance: "CRM avancé" };

function rows(p: Plan): string[] {
  const f = p.features;
  return [
    `${f.users} utilisateur${f.users > 1 ? "s, soldes partagés" : ""}`,
    CRM[f.crm] + (f.crm === "basique" ? " : prospects, statuts, notes" : f.crm === "complet" ? " : rendez-vous, clients, statistiques" : " : pilotage complet de l'équipe"),
    modelsText(p),
    ...(f.fromProspect ? ["Site créé depuis la fiche d'un prospect"] : []),
    ...(f.businessPlan ? ["Objectif de chiffre d'affaires et suivi"] : []),
    ...(f.quotes ? ["Devis et factures"] : []),
    ...(f.team ? ["Équipe et commissions"] : []),
    ...(f.automations === "avancees" ? ["4 automatisations"] : f.automations === "limitees" ? ["2 automatisations de relance"] : []),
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
  current = null,
  member = false,
}: {
  /** Offre en cours : sa carte l'indique, les autres proposent d'y passer. */
  current?: string | null;
  /** Membre d'une équipe : l'abonnement est géré par le responsable. */
  member?: boolean;
  plans: Plan[];
  ready: boolean;
  promo?: Promo | null;
  context?: "default" | "paywall" | "app";
  demoHref?: string;
  siteId?: string | null;
}) {
  const paid = plans.filter((p) => p.priceCents > 0).sort((a, b) => a.priceCents - b.priceCents);
  return (
    <div data-offres>
      <div className="grid items-stretch gap-5 md:grid-cols-3">
        {paid.map((p) => {
          const featured = p.id === FEATURED_PLAN;
          const offer = p.id === current ? null : promoFor(promo, p.id);
          const first = firstMonthCents(p.priceCents, offer);
          const href = `/app/abonnement?offre=${p.id}${siteId ? `&site=${encodeURIComponent(siteId)}` : ""}`;
          const canPay = ready && Boolean(p.whopPlanId);
          return (
            <article
              key={p.id}
              data-offre={p.id}
              data-mise-en-avant={featured ? "" : undefined}
              className={`relative flex flex-col rounded-3xl p-6 text-left backdrop-blur ${
                featured
                  ? "order-first bg-[#1b2358]/85 ring-2 ring-[#8f7dff] shadow-[0_0_0_1px_rgba(90,130,255,0.35),0_0_48px_-6px_rgba(110,96,255,0.75)] md:order-none md:-my-3 md:py-9"
                  : "bg-[#0a0e24]/75 ring-1 ring-white/15"
              }`}
            >
              {featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#4f7dff] to-[#8b5cff] px-3.5 py-1 text-xs font-semibold text-white shadow-[0_0_18px_rgba(124,92,255,0.7)]" data-recommandee>
                  Recommandé par Websolt
                </span>
              )}
              <h2 className="text-lg font-semibold text-white">{p.name}</h2>
              <p className="mt-3 text-white" data-prix>
                <span className="text-4xl font-bold tracking-tight">{priceLabel(first, p.currency)}</span>
                <span className="text-white/65"> TTC{offer ? " le premier mois" : " / mois"}</span>
              </p>
              <p className="mt-1 min-h-10 text-sm text-white/70" {...(offer ? { "data-prix-ensuite": "" } : {})}>
                {offer ? <>puis {priceLabel(p.priceCents, p.currency)} TTC / mois. {offer.label}, pour un nouvel abonnement{promoEndLabel(offer) ? ` jusqu'au ${promoEndLabel(offer)} inclus` : ""}.</> : "Résiliable à tout moment"}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-2" data-volumes>
                <div className="rounded-2xl bg-[#131d4d]/80 p-3 ring-1 ring-[#4660d8]/60">
                  <dd className="flex items-center gap-1.5 text-xl font-semibold text-white"><img src="/brand/jeton-mini.webp" alt="" className="h-6 w-6 object-contain" />{n(p.generationQuota)}</dd>
                  <dt className="mt-0.5 text-xs text-[#c3ceff]">jetons par mois<span className="block text-white/60">1 jeton = 1 site</span></dt>
                </div>
                <div className="rounded-2xl bg-[#0a2b2f]/80 p-3 ring-1 ring-[#2c9377]/60">
                  <dd className="flex items-center gap-1.5 text-xl font-semibold text-white"><img src="/brand/credit-mini.webp" alt="" className="h-6 w-6 object-contain" />{n(p.prospectQuota)}</dd>
                  <dt className="mt-0.5 text-xs text-[#a5ecd2]">crédits CRM par mois<span className="block text-white/60">1 crédit = 1 prospect</span></dt>
                </div>
              </dl>
              <span className="sr-only">{crmCreditsLine(p.prospectQuota)}</span>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {rows(p).map((text) => (
                  <li key={text} className={`flex gap-2 ${featured ? "text-white" : "text-white/85"}`}>
                    <span aria-hidden className={`shrink-0 ${featured ? "text-[#a99bff]" : ""}`}>✓</span>
                    <span className={featured ? "font-medium" : ""}>{text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-2">
                {p.id === current ? (
                  <span className="block rounded-full bg-white/12 px-4 py-2.5 text-center text-sm font-semibold text-white" data-offre-actuelle>{member ? "Offre de votre équipe" : "Votre offre actuelle"}</span>
                ) : member ? (
                  <span className="block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-white/60 ring-1 ring-white/15">Géré par le responsable</span>
                ) : canPay ? (
                  <Link
                    href={href}
                    data-choisir={p.id}
                    className={
                      featured
                        ? "block rounded-full bg-gradient-to-r from-[#4f7dff] to-[#8b5cff] px-4 py-3 text-center text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(124,92,255,0.9)] transition hover:brightness-110"
                        : "block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-white ring-1 ring-white/35 transition hover:bg-white/10"
                    }
                  >
                    {featured && context === "paywall" ? "Débloquer mon site avec Pro" : current ? `Passer en ${p.name}` : `Choisir ${p.name}`}
                  </Link>
                ) : (
                  <>
                    <span className="block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-white/60 ring-1 ring-white/15" data-ouverture>Ouverture prochaine</span>
                    {featured && context !== "app" && (
                      <Link href={demoHref} data-voir-demo className="block rounded-full bg-gradient-to-r from-[#4f7dff] to-[#8b5cff] px-4 py-3 text-center text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(124,92,255,0.9)] transition hover:brightness-110">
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
export function OfferTable({ plans, promo = null, current = null }: { plans: Plan[]; promo?: Promo | null; current?: string | null }) {
  const paid = plans.filter((p) => p.priceCents > 0);
  const yes = (b: boolean) => (b ? "Oui" : "Non");
  const lines: [string, (p: Plan) => string][] = [
    ["Prix mensuel TTC", (p) => priceLabel(p.priceCents, p.currency)],
    ["Premier mois", (p) => { const o = promoFor(promo, p.id); return o ? `${priceLabel(firstMonthCents(p.priceCents, o), p.currency)} au lieu de ${priceLabel(p.priceCents, p.currency)}` : priceLabel(p.priceCents, p.currency); }],
    ["Utilisateurs", (p) => n(p.features.users)],
    ["Jetons par mois (1 jeton = 1 site)", (p) => n(p.generationQuota)],
    ["Crédits CRM par mois (1 crédit = 1 prospect)", (p) => n(p.prospectQuota)],
    ["Recherche de commerces, plusieurs villes", () => "Sans crédit"],
    ["Styles de sites", (p) => modelsText(p, true)],
    ["Site créé depuis la fiche prospect", (p) => yes(p.features.fromProspect)],
    ["CRM", (p) => ({ basique: "Basique", complet: "Complet", avance: "Avancé" })[p.features.crm]],
    ["Rendez-vous, calendrier, clients", (p) => yes(p.features.crm !== "basique")],
    ["Tableau de bord commercial", (p) => yes(p.features.crm !== "basique")],
    ["Objectif de chiffre d'affaires", (p) => yes(p.features.businessPlan)],
    ["Automatisations", (p) => ({ aucune: "Non", limitees: "2", avancees: "4" })[p.features.automations]],
    ["Devis et factures", (p) => yes(p.features.quotes)],
    ["Équipe et commissions", (p) => yes(p.features.team)],
  ];
  return (
    <div className="overflow-x-auto rounded-3xl bg-white/[0.05] ring-1 ring-white/15">
      <table className="w-full min-w-[34rem] text-sm text-white/85" data-comparatif>
        <thead>
          <tr className="text-left">
            <th className="px-4 py-3 font-medium text-white/60">Fonctionnalité</th>
            {paid.map((p) => <th key={p.id} className="px-4 py-3 font-semibold text-white">{p.name}{p.id === current && <span className="block text-xs font-normal text-white/60">Votre offre</span>}</th>)}
          </tr>
        </thead>
        <tbody>
          {lines.map(([label, cell]) => (
            <tr key={label} className="border-t border-white/10">
              <td className="px-4 py-2.5 text-white/70">{label}</td>
              {paid.map((p) => <td key={p.id} className={`px-4 py-2.5 ${cell(p) === "Non" ? "text-white/40" : ""}`}>{cell(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
