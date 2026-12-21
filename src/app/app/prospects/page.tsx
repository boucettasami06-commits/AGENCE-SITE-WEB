import type { Metadata } from "next";
import { sortDemos } from "@/lib/store/sort-demos";
import { ProspectBoard } from "@/components/app/ProspectBoard";
import { getRepo } from "@/lib/session";
import { availableByTrade, publicTrades } from "@/lib/catalog";
import { STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Prospects" };

export default async function ProspectsPage({ searchParams }: PageProps<"/app/prospects">) {
  const { session, repo } = await getRepo();
  const [prospects, sites, team, sp, stats] = await Promise.all([
    repo.listProspects(),
    repo.listSites(),
    repo.getTeam(),
    searchParams,
    repo.discoveryStats().catch(() => ({ france: 0, updatedAt: null })),
  ]);
  const membre = typeof sp.membre === "string" ? sp.membre : null;
  const ville = typeof sp.ville === "string" ? sp.ville.slice(0, 60) : null;
  const statut = typeof sp.statut === "string" && (["en_cours", "jamais", "actifs"].includes(sp.statut) || STATUSES.some((s) => s.id === sp.statut)) ? (sp.statut as "en_cours") : null;
  const modele = typeof sp.modele === "string" ? publicTrades().find((t) => t.id === sp.modele) : undefined;
  const focus = modele
    ? { label: modele.name, ids: availableByTrade(prospects, new Set(sites.map((s) => s.prospectId)))[modele.id] ?? [] }
    : null;
  const siteByProspect = Object.fromEntries(
    // Démo principale de chaque prospect (la dernière publiée, sinon la plus récente).
    sortDemos(sites).reverse().map((s) => [s.prospectId, { id: s.id, slug: s.slug, published: Boolean(s.published) }]),
  );
  // Totaux calculés ici, sur des prospects uniques et avant toute pagination de l'affichage.
  const summary = {
    crm: new Set(prospects.map((p) => p.id)).size,
    reperes: stats.france,
    reperesAt: stats.updatedAt,
    pendingGeo: prospects.filter((p) => !p.geo).length,
  };
  return (
    <ProspectBoard
      prospects={prospects}
      sites={siteByProspect}
      meId={session.ownerId}
      members={team?.members ?? null}
      initialZone={ville}
      initialStatus={statut}
      focus={focus}
      summary={summary}
      initialMember={membre && (membre === "tous" || membre === "aucun" || team?.members.some((m) => m.userId === membre)) ? membre : null}
    />
  );
}
