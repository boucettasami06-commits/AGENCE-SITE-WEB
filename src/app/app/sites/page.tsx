import type { Metadata } from "next";
import { SiteLibrary, type LibrarySite } from "@/components/app/SiteLibrary";
import { PageHead } from "@/components/app/CrmUi";
import { tradeById, VARIANTS } from "@/lib/catalog";
import { photoAt } from "@/lib/catalog/photos";
import { getRepo } from "@/lib/session";
import { sortDemos } from "@/lib/store/sort-demos";
import { siteLook } from "@/lib/sites/style";

export const metadata: Metadata = { title: "Mes démos" };

/** « Mes démos » : toutes les démos enregistrées dans l'espace, de la plus récente à la plus ancienne. */
export default async function SitesPage({ searchParams }: PageProps<"/app/sites">) {
  const { repo } = await getRepo();
  const q = await searchParams;
  const only = typeof q.prospect === "string" ? q.prospect : null;
  const [sites, prospects, views] = await Promise.all([repo.listSites().catch(() => []), repo.listProspects(), repo.listSiteViews().catch(() => [])]);
  const viewsOf = new Map(views.map((v) => [v.siteId, v]));
  const byId = new Map(prospects.map((p) => [p.id, p]));
  // Site en ligne d'un client : sa démo principale (la dernière publiée).
  const primary = new Set(Object.values(Object.fromEntries(sortDemos(sites).reverse().map((s) => [s.prospectId, s.id]))));
  const list: LibrarySite[] = sites
    .filter((s) => !only || s.prospectId === only)
    .map((s) => {
      const p = byId.get(s.prospectId);
      const c = s.content;
      const state: LibrarySite["state"] = c.preview ? "attente" : p?.activatedAt && s.published && primary.has(s.id) ? "en_ligne" : s.published ? "demo" : "brouillon";
      const trade = c.model ? tradeById(c.model.trade) : null;
      const hidden = Boolean(c.preview);
      return {
        id: s.id,
        slug: s.slug,
        prospectId: s.prospectId,
        // Un site en attente d'abonnement n'affiche ni son contenu ni ses photos tant qu'une offre n'est pas choisie.
        name: hidden ? (p?.name ?? "Démo en attente") : c.businessName || p?.name || "Démo sans nom",
        contact: p?.contactName ?? null,
        city: p?.city ?? "",
        activity: p?.activity ?? "",
        photo: hidden || c.html || !c.photos?.hero ? null : photoAt(c.photos.hero, 640),
        title: hidden ? "" : c.title ?? "",
        color: hidden || c.html ? null : (siteLook(s.template, c).vars["--accent"] ?? null),
        designed: !hidden && Boolean(c.html),
        model: trade ? `${trade.name} · ${VARIANTS.find((v) => v.id === c.model?.variant)?.name ?? c.model?.variant}` : c.html ? "Design sur mesure" : "Format Websolt",
        state,
        domain: primary.has(s.id) && p?.domainStatus === "connecte" && p.domain ? p.domain : null,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        views: s.published && viewsOf.has(s.id) ? { n: viewsOf.get(s.id)!.views, last: viewsOf.get(s.id)!.lastAt } : null,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const prospect = only ? byId.get(only) : null;
  return (
    <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <PageHead
        title={prospect ? `Démos de ${prospect.name}` : "Mes démos"}
        sub={prospect ? "Toutes les démos enregistrées pour ce prospect." : "Toutes vos démos enregistrées, reliées à leur prospect. Une nouvelle démo s'ajoute ici sans remplacer les précédentes."}
      />
      <SiteLibrary sites={list} prospect={prospect ? { id: prospect.id, name: prospect.name } : null} />
    </div>
  );
}
