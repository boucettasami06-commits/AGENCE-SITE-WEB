import type { Metadata } from "next";
import { SiteLibrary, type LibrarySite } from "@/components/app/SiteLibrary";
import { PageHead } from "@/components/app/CrmUi";
import { tradeById, VARIANTS } from "@/lib/catalog";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Mes sites" };

/** Tous les sites créés dans l'espace, du plus récent au plus ancien, avec leur état et leurs liens. */
export default async function SitesPage() {
  const { repo } = await getRepo();
  const [sites, prospects] = await Promise.all([repo.listSites().catch(() => []), repo.listProspects()]);
  const byId = new Map(prospects.map((p) => [p.id, p]));
  const list: LibrarySite[] = sites
    .map((s) => {
      const p = byId.get(s.prospectId);
      const c = s.content;
      const state: LibrarySite["state"] = c.preview ? "attente" : p?.activatedAt && s.published ? "en_ligne" : s.published ? "demo" : "brouillon";
      const trade = c.model ? tradeById(c.model.trade) : null;
      return {
        id: s.id,
        slug: s.slug,
        prospectId: s.prospectId,
        // Un site en attente d'abonnement n'affiche ni son nom ni ses photos tant qu'une offre n'est pas choisie.
        name: c.preview ? (p?.name ?? "Site en attente") : c.businessName || p?.name || "Site sans nom",
        city: p?.city ?? "",
        activity: p?.activity ?? "",
        photo: c.preview || c.html ? null : c.photos?.hero || null,
        model: trade ? `${trade.name} · ${VARIANTS.find((v) => v.id === c.model?.variant)?.name ?? c.model?.variant}` : c.html ? "Design sur mesure" : "Format Websolt",
        state,
        domain: p?.domainStatus === "connecte" && p.domain ? p.domain : null,
        updatedAt: s.updatedAt,
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (
    <div className="space-y-6">
      <PageHead title="Mes sites" sub="Les sites créés pour vos prospects et vos clients : brouillons, démos publiées et sites en ligne." />
      <SiteLibrary sites={list} />
    </div>
  );
}
