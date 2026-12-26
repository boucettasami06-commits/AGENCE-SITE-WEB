import type { Metadata } from "next";
import { ModelGallery } from "@/components/gallery/ModelGallery";
import { PublicFooter, PublicHeader } from "@/components/landing/PublicHeader";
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
    <div className="dv-clean dv-public flex min-h-dvh flex-col">
      <PublicHeader links={[{ href: "/", label: "Accueil" }]} />
      <main className="mg-main w-full flex-1 pt-8 sm:pt-12">
        <div className="mg-hero">
          <p className="mb-3 text-sm font-medium text-cuivre-800">Galerie de modèles</p>
          <h1>Un site pensé pour chaque métier, en trois styles.</h1>
          <p>
            {trades.length} métiers, {trades.length * VARIANTS.length} modèles. Choisissez un secteur puis un métier, ouvrez les démonstrations et partez du modèle qui convient à votre client.
          </p>
        </div>
        <ModelGallery trades={trades} sectors={SECTORS.map(({ id, name, short }) => ({ id, name, short }))} variants={VARIANTS.map((v) => ({ ...v }))} initial={typeof metier === "string" ? metier : undefined} useBase="/modeles/utiliser" />
      </main>
      <PublicFooter>Les commerces présentés dans les démonstrations sont fictifs : noms, adresses, numéros et tarifs sont inventés.</PublicFooter>
    </div>
  );
}
