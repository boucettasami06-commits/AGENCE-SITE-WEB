import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModelSite } from "@/components/models/ModelSite";
import { isVariant, modelContent, tradeById, VARIANTS } from "@/lib/catalog";
import { TRADES } from "@/lib/catalog/data";

export function generateStaticParams() {
  return TRADES.flatMap((t) => VARIANTS.map((v) => ({ metier: t.id, variante: v.id })));
}

export async function generateMetadata({ params }: PageProps<"/modeles/[metier]/[variante]">): Promise<Metadata> {
  const { metier, variante } = await params;
  const trade = tradeById(metier);
  const v = VARIANTS.find((x) => x.id === variante);
  // Démonstrations : des commerces fictifs, qui n'ont pas à apparaître dans les moteurs de recherche.
  return { title: trade && v ? `${trade.name} — modèle ${v.name}` : "Modèle", robots: { index: false, follow: false } };
}

/** Démonstration complète d'un modèle : le site du commerce fictif du métier, dans le style choisi. */
export default async function ModelDemo({ params }: PageProps<"/modeles/[metier]/[variante]">) {
  const { metier, variante } = await params;
  const trade = tradeById(metier);
  if (!trade || !isVariant(variante)) notFound();
  const v = VARIANTS.find((x) => x.id === variante)!;
  return (
    <>
      {/* Les liens visent la fenêtre entière : la démonstration s'affiche aussi dans le cadre d'aperçu de la galerie. */}
      <div className="md-banner" data-demo-banner>
          {/* Sur un petit écran, l'essentiel d'abord : c'est une démonstration, le commerce est fictif. */}
          <p className="min-w-0 truncate sm:hidden"><strong className="font-semibold">Démo</strong> · commerce fictif</p>
          <p className="hidden min-w-0 truncate sm:block">
            <strong className="font-semibold">Démonstration</strong> · {trade.business.name} est un commerce fictif · modèle {trade.name}, style {v.name}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Link href={`/modeles?metier=${trade.id}`} target="_top" className="md-banner-link hidden sm:inline-flex">Tous les modèles</Link>
            {/* Lien simple, sans préchargement : il ouvre une session de travail. */}
            <a href={`/modeles/utiliser?metier=${trade.id}&style=${v.id}`} target="_top" className="md-banner-cta" data-use-model>Utiliser ce modèle</a>
          </div>
      </div>
      <ModelSite c={modelContent(trade, variante)} />
    </>
  );
}
