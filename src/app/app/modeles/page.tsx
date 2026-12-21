import type { Metadata } from "next";
import { ModelGallery } from "@/components/gallery/ModelGallery";
import { availableByTrade, publicTrades, SECTORS, tradeCard, tradeForActivity, VARIANTS } from "@/lib/catalog";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Modèles de sites" };

/** La galerie dans l'espace de travail ; avec un prospect, le métier le plus proche du sien est proposé d'abord. */
export default async function AppModelsPage({ searchParams }: PageProps<"/app/modeles">) {
  const q = await searchParams;
  const { repo } = await getRepo();
  const prospect = typeof q.prospect === "string" ? await repo.getProspect(q.prospect) : null;
  // Prospects confirmés disponibles par métier (à contacter, avec téléphone, sans site préparé).
  const [prospects, sites] = await Promise.all([repo.listProspects(), repo.listSites().catch(() => [])]);
  const available = Object.fromEntries(Object.entries(availableByTrade(prospects, new Set(sites.map((s) => s.prospectId)))).map(([id, ids]) => [id, ids.length]));
  const trades = publicTrades().map(tradeCard);
  const suggested = prospect ? tradeForActivity(prospect.activity)?.id : undefined;
  return (
    <div className="mg-page mg-page-app">
      <main className="mg-main">
        <div className="mg-hero mg-hero-app">
          <p className="mg-eyebrow"><span aria-hidden /> Galerie de modèles</p>
          <h1>{prospect ? `Un modèle pour ${prospect.name}` : "Modèles de sites par métier"}</h1>
          <p>
            {prospect
              ? "Choisissez le métier et le style : le site sera créé avec le nom, les coordonnées et les photos de ce commerce."
              : `${trades.length} métiers, trois styles chacun. Ouvrez une démonstration, puis créez le site d'un commerce à partir du modèle.`}
          </p>
        </div>
        <ModelGallery
          trades={trades}
          sectors={SECTORS.map(({ id, name, short }) => ({ id, name, short }))}
          variants={VARIANTS.map((v) => ({ ...v }))}
          initial={typeof q.metier === "string" ? q.metier : suggested}
          useBase="/app/modeles/utiliser"
          extra={prospect ? `&prospect=${prospect.id}` : ""}
          target={prospect?.name}
          available={prospect ? undefined : available}
        />
      </main>
    </div>
  );
}
