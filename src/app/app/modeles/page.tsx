import type { Metadata } from "next";
import { ModelLibrary } from "@/components/gallery/ModelLibrary";
import { availableByTrade, tradeForActivity } from "@/lib/catalog";
import { buildCards } from "@/lib/catalog/library-cards";
import { libraryData } from "@/lib/catalog/library";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Modèles de sites" };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/** La bibliothèque dans l'espace de travail ; avec un prospect, les modèles de son métier sont proposés d'abord. */
export default async function AppModelsPage({ searchParams }: PageProps<"/app/modeles">) {
  const q = await searchParams;
  const { repo } = await getRepo();
  const prospect = typeof q.prospect === "string" ? await repo.getProspect(q.prospect) : null;
  // Prospects confirmés disponibles par métier (à contacter, avec téléphone, sans site préparé).
  const [prospects, sites] = await Promise.all([repo.listProspects(), repo.listSites().catch(() => [])]);
  const available = Object.fromEntries(Object.entries(availableByTrade(prospects, new Set(sites.map((s) => s.prospectId)))).map(([id, ids]) => [id, ids.length]));
  const data = libraryData();
  const total = buildCards(data).length;
  const found = prospect ? tradeForActivity(prospect.activity)?.id : undefined;
  const suggested = found && data.trades.some((t) => t.id === found) ? found : undefined;
  return (
    <div className="mg-page mg-page-app">
      <main className="mg-main">
        <div className="mg-hero mg-hero-app">
          <p className="mg-eyebrow"><span aria-hidden /> Bibliothèque de modèles</p>
          <h1>{prospect ? `Un modèle pour ${prospect.name}` : "Bibliothèque de modèles"}</h1>
          <p>
            {prospect
              ? "Choisissez un modèle : le site sera créé avec le nom, les coordonnées et les photos de ce commerce."
              : `${total} modèles pour ${data.trades.length} métiers. Filtrez par métier, par style graphique ou par type de site, prévisualisez, puis créez le site d'un commerce à partir du modèle.`}
          </p>
        </div>
        <ModelLibrary
          data={data}
          initial={{ metier: one(q.metier) ?? suggested, style: one(q.style), type: one(q.type), q: one(q.q) }}
          useBase="/app/modeles/utiliser"
          extra={prospect ? `&prospect=${prospect.id}` : ""}
          target={prospect?.name}
          available={prospect ? undefined : available}
          suggested={suggested}
        />
      </main>
    </div>
  );
}
