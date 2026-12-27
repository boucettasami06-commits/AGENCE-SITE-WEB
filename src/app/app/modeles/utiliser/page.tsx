import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UseModel } from "@/components/gallery/UseModel";
import { isPublic, isVariant, publicShowcase, SECTORS, tradeById, VARIANTS } from "@/lib/catalog";
import { universeById } from "@/lib/catalog/universes";
import { billingView, offersFor, paywalled, publicPlans, type Who } from "@/lib/billing/server";
import { activePromo } from "@/lib/billing/promo";
import { hasFeature, requiredPlan, sectorAllowed, styleAllowed } from "@/lib/billing/plans";
import { getRepo } from "@/lib/session";
import { formatLook } from "@/lib/sites/formats";
import { FONT_LABEL } from "@/lib/sites/style";

export const metadata: Metadata = { title: "Utiliser un modèle" };

/** Droits de l'offre sur ce modèle, calculés côté serveur (le serveur les revérifie à la création). */
async function modelRights(repo: Awaited<ReturnType<typeof getRepo>>["repo"], session: Who, tradeId: string) {
  // Compte sans abonnement : tout modèle peut être généré, le site s'affiche ensuite sous les offres.
  if (await paywalled(repo, session)) return null;
  const view = await billingView(repo, session);
  if (!view.enforced) return null;
  const { plan, plans } = view;
  const chosen = view.data.subscription?.modelChoice ?? null;
  const sector = SECTORS.find((x) => x.trades.includes(tradeId))?.id ?? "autres";
  const sectorReq = sectorAllowed(plan, sector) ? null : (requiredPlan(plans, { sector })?.name ?? "supérieure");
  return {
    plan: plan.name,
    subscribed: view.subscribed,
    credits: view.balance.generation.total,
    choose: plan.features.styleChoice > 0 && !chosen,
    chosen,
    locked: Object.fromEntries(
      VARIANTS.filter((v) => !styleAllowed(plan, v.id, chosen)).map((v) => [v.id, requiredPlan(plans, { style: v.id })?.name ?? "supérieure"]),
    ) as Record<string, string>,
    sectorLocked: sectorReq,
    fromProspect: hasFeature(plan, "from_prospect") ? null : (requiredPlan(plans, { feature: "from_prospect" })?.name ?? "supérieure"),
  };
}

/** Création d'un site à partir d'un modèle : métier et style déjà choisis, reste à dire pour quel commerce. */
export default async function UseModelPage({ searchParams }: PageProps<"/app/modeles/utiliser">) {
  const q = await searchParams;
  const trade = typeof q.metier === "string" && isPublic(q.metier) ? tradeById(q.metier) : null;
  if (!trade) redirect("/app/modeles");
  // Modèle de la collection : il fixe l'univers graphique ; le style reste « signature » pour les droits de l'offre.
  const found = typeof q.modele === "string" ? publicShowcase(q.modele) : null;
  const showcase = found && found.trade === trade.id ? found : null;
  const universe = universeById(showcase?.univers);
  const variant = showcase ? "signature" : isVariant(q.style) ? q.style : "signature";
  const { session, repo } = await getRepo();
  const [prospects, sites] = await Promise.all([repo.listProspects(), repo.listSites().catch(() => [])]);
  const withSite = new Set(sites.map((s) => s.prospectId));
  const plans = await publicPlans();
  // Format choisi à la première étape pour ce commerce : rappelé ici, puis appliqué au modèle à la création.
  const chosen = typeof q.prospect === "string" ? prospects.find((x) => x.id === q.prospect) : undefined;
  const index = typeof q.format === "string" && /^[0-3]$/.test(q.format) ? Number(q.format) : null;
  const look = chosen && index !== null ? await formatLook(repo, chosen, index).catch(() => null) : null;
  return (
    <UseModel
      trade={{ id: trade.id, name: trade.name, business: trade.business.name, accent: trade.look.accent }}
      variant={variant}
      variants={VARIANTS.map((v) => ({ ...v }))}
      showcase={showcase && universe ? { id: showcase.id, business: showcase.business.name, universe: universe.name, pitch: showcase.pitch, accent: showcase.accent } : null}
      prospects={prospects
        .filter((p) => p.status !== "pas_interesse")
        .map((p) => ({ id: p.id, name: p.name, activity: p.activity, city: p.city, hasSite: withSite.has(p.id) }))}
      preselected={typeof q.prospect === "string" ? q.prospect : null}
      look={look ? { index: look.index, color: look.color, font: FONT_LABEL[look.font], title: look.title } : null}
      demo={session.demo}
      rights={await modelRights(repo, session, trade.id)}
      offers={{ ...offersFor(plans, session), promo: activePromo() }}
    />
  );
}
