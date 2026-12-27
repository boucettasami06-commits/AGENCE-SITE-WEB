import type { Metadata } from "next";
import Link from "next/link";
import { ModelLibrary } from "@/components/gallery/ModelLibrary";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Logo } from "@/components/ui/Logo";
import { buildCards } from "@/lib/catalog/library-cards";
import { libraryData } from "@/lib/catalog/library";
import { UNIVERSES } from "@/lib/catalog/universes";

export const metadata: Metadata = {
  title: "Bibliothèque de modèles de sites",
  description: "La bibliothèque de modèles Websolt : des sites de démonstration par métier, dans des univers graphiques vraiment différents, à prévisualiser sur ordinateur et sur mobile puis à utiliser pour un commerce.",
  alternates: { canonical: "/modeles" },
};

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/** Bibliothèque publique des modèles : filtres par métier, style graphique et type de site. */
export default async function ModelsPage({ searchParams }: PageProps<"/modeles">) {
  const q = await searchParams;
  const data = libraryData();
  const cards = buildCards(data);
  const collection = cards.filter((c) => c.origin === "collection").length;
  return (
    <div className="dv-cosmos mg-page">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <header className="mg-top">
        <Logo light />
        <nav className="flex items-center gap-2">
          <Link href="/" className="mg-btn mg-btn-ghost mg-hide-s">Accueil</Link>
          <Link href="/connexion" className="mg-btn mg-btn-ghost">Connexion</Link>
        </nav>
      </header>
      <main className="mg-main">
        <div className="mg-hero">
          <p className="mg-eyebrow"><span aria-hidden /> Bibliothèque de modèles</p>
          <h1>Des sites qui ne se ressemblent pas, pour chaque métier.</h1>
          <p>
            {cards.length} modèles pour {data.trades.length} métiers : {collection} modèles de collection dans {UNIVERSES.length} univers graphiques, et chaque métier en trois styles classiques. Filtrez, prévisualisez sur ordinateur et sur mobile, puis partez du modèle qui convient à votre client.
          </p>
        </div>
        <ModelLibrary data={data} initial={{ metier: one(q.metier), style: one(q.style), type: one(q.type), q: one(q.q) }} useBase="/modeles/utiliser" />
      </main>
      <footer className="mg-foot">Tous les commerces présentés dans les démonstrations sont fictifs : noms, logos, adresses, numéros et tarifs sont inventés.</footer>
    </div>
  );
}
