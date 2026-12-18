import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UseModel } from "@/components/gallery/UseModel";
import { isPublic, isVariant, tradeById, VARIANTS } from "@/lib/catalog";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Utiliser un modèle" };

/** Création d'un site à partir d'un modèle : métier et style déjà choisis, reste à dire pour quel commerce. */
export default async function UseModelPage({ searchParams }: PageProps<"/app/modeles/utiliser">) {
  const q = await searchParams;
  const trade = typeof q.metier === "string" && isPublic(q.metier) ? tradeById(q.metier) : null;
  if (!trade) redirect("/app/modeles");
  const variant = isVariant(q.style) ? q.style : "signature";
  const { session, repo } = await getRepo();
  const [prospects, sites] = await Promise.all([repo.listProspects(), repo.listSites().catch(() => [])]);
  const withSite = new Set(sites.map((s) => s.prospectId));
  return (
    <UseModel
      trade={{ id: trade.id, name: trade.name, business: trade.business.name, accent: trade.look.accent }}
      variant={variant}
      variants={VARIANTS.map((v) => ({ ...v }))}
      prospects={prospects
        .filter((p) => p.status !== "pas_interesse")
        .map((p) => ({ id: p.id, name: p.name, activity: p.activity, city: p.city, hasSite: withSite.has(p.id) }))}
      preselected={typeof q.prospect === "string" ? q.prospect : null}
      demo={session.demo}
    />
  );
}
