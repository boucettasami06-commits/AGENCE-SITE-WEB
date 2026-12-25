import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProspectList } from "@/components/app/ProspectList";
import { getRepo } from "@/lib/session";
import { availableByTrade, publicTrades } from "@/lib/catalog";
import { listHref, parseQuery } from "@/lib/prospect-page";

export const metadata: Metadata = { title: "Prospects" };

/**
 * Liste des prospects : l'état (filtres, recherche, tri, page) vient de l'adresse,
 * la base renvoie la page demandée et ses compteurs. Aucun chargement de tout le CRM dans le navigateur.
 */
export default async function ProspectsPage({ searchParams }: PageProps<"/app/prospects">) {
  const { session, repo } = await getRepo();
  const [team, sp, stats] = await Promise.all([repo.getTeam(), searchParams, repo.discoveryStats().catch(() => ({ france: 0, updatedAt: null }))]);
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : null);
  const query = parseQuery(sp);

  // Sélection venue de la galerie (« Voir les prospects » d'un modèle) : seul cas où la liste complète est relue, pour établir la sélection.
  const modele = publicTrades().find((t) => t.id === one(sp.modele));
  let focus: { label: string; n: number } | null = null;
  if (modele) {
    const [prospects, sites] = await Promise.all([repo.listProspects(), repo.listSites()]);
    const ids = availableByTrade(prospects, new Set(sites.map((s) => s.prospectId)))[modele.id] ?? [];
    query.ids = ids;
    focus = { label: modele.name, n: ids.length };
  }

  // Espace d'équipe : le sien par défaut, celui d'un membre, toute l'équipe ou les non attribués.
  const asked = one(sp.membre);
  const membre = team && asked && (asked === "tous" || asked === "aucun" || team.members.some((m) => m.userId === asked)) ? asked : null;
  const space = team ? (membre ?? (focus ? "tous" : session.ownerId)) : "tous";
  query.member = space === "tous" ? null : space;

  const keep = { membre, modele: modele?.id ?? null };
  const page = await repo.pageProspects(query);
  // Page au-delà de la dernière (filtre changé, prospects déplacés) : on revient à la dernière page existante.
  if (page.rows.length === 0 && page.total > 0 && query.page > 1) redirect(listHref({ ...query, page: Math.ceil(page.total / query.size) }, keep));

  return (
    <ProspectList
      page={page}
      query={{ ...query, ids: null }}
      keep={keep}
      meId={session.ownerId}
      members={team?.members ?? null}
      space={space}
      focus={focus}
      reperes={{ n: stats.france, at: stats.updatedAt }}
    />
  );
}
