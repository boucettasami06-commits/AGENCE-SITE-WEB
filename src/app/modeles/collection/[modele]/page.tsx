import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModelSite } from "@/components/models/ModelSite";
import { modelContent, SHOWCASES, showcaseById, tradeById } from "@/lib/catalog";
import { universeById } from "@/lib/catalog/universes";

export function generateStaticParams() {
  return SHOWCASES.map((s) => ({ modele: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/modeles/collection/[modele]">): Promise<Metadata> {
  const { modele } = await params;
  const s = showcaseById(modele);
  // Démonstrations : des commerces fictifs, qui n'ont pas à apparaître dans les moteurs de recherche.
  return { title: s ? `${s.business.name} — modèle ${universeById(s.univers)?.name ?? ""}` : "Modèle", robots: { index: false, follow: false } };
}

/** Démonstration complète d'un modèle de la collection : son commerce fictif, dans son univers graphique. */
export default async function CollectionDemo({ params }: PageProps<"/modeles/collection/[modele]">) {
  const { modele } = await params;
  const s = showcaseById(modele);
  const trade = tradeById(s?.trade);
  const u = universeById(s?.univers);
  if (!s || !trade || !u) notFound();
  return (
    <>
      {/* Les liens visent la fenêtre entière : la démonstration s'affiche aussi dans le cadre d'aperçu de la bibliothèque. */}
      <div className="md-banner" data-demo-banner>
        <p className="min-w-0 truncate sm:hidden"><strong className="font-semibold">Démo</strong> · commerce fictif</p>
        <p className="hidden min-w-0 truncate sm:block">
          <strong className="font-semibold">Démonstration</strong> · {s.business.name} est un commerce fictif · modèle {trade.name}, univers {u.name}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Link href={`/modeles?style=${u.id}`} target="_top" className="md-banner-link hidden sm:inline-flex">Tous les modèles</Link>
          {/* Lien simple, sans préchargement : il ouvre une session de travail. */}
          <a href={`/modeles/utiliser?metier=${trade.id}&style=signature&modele=${s.id}`} target="_top" className="md-banner-cta" data-use-model>Utiliser ce modèle</a>
        </div>
      </div>
      <ModelSite c={modelContent(trade, "signature", undefined, [], s)} />
    </>
  );
}
