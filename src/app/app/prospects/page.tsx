import type { Metadata } from "next";
import { ProspectBoard } from "@/components/app/ProspectBoard";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Prospects" };

export default async function ProspectsPage() {
  const { repo } = await getRepo();
  const [prospects, sites] = await Promise.all([repo.listProspects(), repo.listSites()]);
  const siteByProspect = Object.fromEntries(
    sites.map((s) => [s.prospectId, { id: s.id, slug: s.slug, published: Boolean(s.published) }]),
  );
  return <ProspectBoard prospects={prospects} sites={siteByProspect} />;
}
