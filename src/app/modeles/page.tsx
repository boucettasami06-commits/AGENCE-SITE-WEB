import type { Metadata } from "next";
import Link from "next/link";
import { ModelGallery } from "@/components/gallery/ModelGallery";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Logo } from "@/components/ui/Logo";
import { publicTrades, SECTORS, tradeCard, VARIANTS } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Modèles de sites par métier",
  description: "La galerie de modèles Websolt : pour chaque métier, trois styles de site (Signature, Studio, Immersif) à voir en démonstration et à utiliser pour un commerce.",
  alternates: { canonical: "/modeles" },
};

/** Galerie publique des modèles : secteur, métier, puis trois styles à voir en démonstration. */
export default async function ModelsPage({ searchParams }: PageProps<"/modeles">) {
  const { metier } = await searchParams;
  const trades = publicTrades().map(tradeCard);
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
          <p className="mg-eyebrow"><span aria-hidden /> Galerie de modèles</p>
          <h1>Un site pensé pour chaque métier, en trois styles.</h1>
          <p>
            {trades.length} métiers, {trades.length * VARIANTS.length} modèles. Choisissez un secteur puis un métier, ouvrez les démonstrations et partez du modèle qui convient à votre client.
          </p>
        </div>
        <ModelGallery trades={trades} sectors={SECTORS.map(({ id, name, short }) => ({ id, name, short }))} variants={VARIANTS.map((v) => ({ ...v }))} initial={typeof metier === "string" ? metier : undefined} useBase="/modeles/utiliser" />
      </main>
      <footer className="mg-foot">Les commerces présentés dans les démonstrations sont fictifs : noms, adresses, numéros et tarifs sont inventés.</footer>
    </div>
  );
}
