import Link from "next/link";
import { planLegalLine, priceLabel, rolloverCap, type Plan } from "@/lib/billing/plans";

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
    modelsText(p),
    CRM[f.crm] + (f.crm === "basique" ? " : prospects, statuts, notes" : f.crm === "complet" ? " : rendez-vous, clients, statistiques" : " : équipe, devis et factures"),
    ...(f.businessPlan ? ["Business plan et suivi de l'objectif"] : []),
    ...(f.automations === "avancees" ? ["Automatisations avancées"] : f.automations === "limitees" ? ["Automatisations des relances"] : []),
    p.rolloverMonths ? `Report des crédits prospects ${p.rolloverMonths} mois` : "",
  ].filter(Boolean);
}

/** Les offres payantes, avec la mention de disponibilité des prospects sous chaque quota. Sans état : utilisable côté serveur comme côté client. */
export function OfferCards({ plans, ready, recommended }: { plans: Plan[]; ready: boolean; recommended?: string | null }) {
  const paid = plans.filter((p) => p.priceCents > 0);
  return (
    <div className="grid gap-4 md:grid-cols-3" data-offres>
      {paid.map((p) => {
        const featured = (recommended ?? "pro") === p.id;
        return (
          <article
            key={p.id}
            data-offre={p.id}
            className={`relative flex flex-col rounded-3xl p-6 text-left ring-1 backdrop-blur ${featured ? "bg-white/[0.12] ring-white/45" : "bg-white/[0.06] ring-white/15"}`}
          >
            {featured && (
              <span className="absolute -top-3 left-6 rounded-full bg-ciel-400 px-3 py-0.5 text-xs font-semibold text-[#04050c]" data-conseillee>{recommended ? "Conseillée pour vous" : "Recommandée"}</span>
            )}
            <h2 className="text-lg font-semibold text-white">{p.name}</h2>
            <p className="mt-3 text-white">
              <span className="text-4xl font-bold tracking-tight">{priceLabel(p.priceCents, p.currency)}</span>
              <span className="text-white/65"> TTC / mois</span>
            </p>
            <p className="mt-4 text-2xl font-semibold text-white">{n(p.prospectQuota)} <span className="text-base font-normal text-white/70">prospects par mois</span></p>
            <p className="mt-1 text-xs leading-snug text-white/55" data-mention>{planLegalLine(p.prospectQuota)}</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm">
              {rows(p).map((text) => (
                <li key={text} className="flex gap-2 text-white/85">
                  <span aria-hidden className="shrink-0">✓</span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {ready && p.whopPlanId ? (
                <Link href={`/app/abonnement?offre=${p.id}`} className="block rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#141d4d] transition hover:bg-[#dfe8ff]">Choisir {p.name}</Link>
              ) : (
                <span className="block rounded-full px-4 py-2.5 text-center text-sm font-semibold text-white/60 ring-1 ring-white/15">Ouverture prochaine</span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Offre conseillée d'après l'objectif : environ cinq démonstrations pour une vente (simple ordre de grandeur, pas une promesse). */
export function recommendPlan(plans: Plan[], salesPerMonth: number): string | null {
  const paid = plans.filter((p) => p.priceCents > 0).sort((a, b) => a.priceCents - b.priceCents);
  const need = Math.max(1, salesPerMonth) * 5;
  return (paid.find((p) => p.generationQuota >= need) ?? paid[paid.length - 1])?.id ?? null;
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
    <div className="overflow-x-auto rounded-3xl bg-white/[0.05] ring-1 ring-white/15">
      <table className="w-full min-w-[34rem] text-sm text-white/85" data-comparatif>
        <thead>
          <tr className="text-left">
            <th className="px-4 py-3 font-medium text-white/60">Fonctionnalité</th>
            {paid.map((p) => <th key={p.id} className="px-4 py-3 font-semibold text-white">{p.name}</th>)}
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
