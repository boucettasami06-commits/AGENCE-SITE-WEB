import type { Metadata } from "next";
import { ProspectBoard } from "@/components/app/ProspectBoard";
import { getRepo } from "@/lib/session";
import { availableByTrade, publicTrades } from "@/lib/catalog";

export const metadata: Metadata = { title: "Prospects" };

export default async function ProspectsPage({ searchParams }: PageProps<"/app/prospects">) {
  const { session, repo } = await getRepo();
  const [prospects, sites, team, sp] = await Promise.all([repo.listProspects(), repo.listSites(), repo.getTeam(), searchParams]);
  const membre = typeof sp.membre === "string" ? sp.membre : null;
  const ville = typeof sp.ville === "string" ? sp.ville.slice(0, 60) : null;
  const modele = typeof sp.modele === "string" ? publicTrades().find((t) => t.id === sp.modele) : undefined;
  const focus = modele
    ? { label: modele.name, ids: availableByTrade(prospects, new Set(sites.map((s) => s.prospectId)))[modele.id] ?? [] }
    : null;
  const siteByProspect = Object.fromEntries(
    sites.map((s) => [s.prospectId, { id: s.id, slug: s.slug, published: Boolean(s.published) }]),
  );
  return (
    <ProspectBoard
      prospects={prospects}
      sites={siteByProspect}
      meId={session.ownerId}
      members={team?.members ?? null}
      initialZone={ville}
      focus={focus}
      initialMember={membre && (membre === "tous" || membre === "aucun" || team?.members.some((m) => m.userId === membre)) ? membre : null}
    />
  );
}
