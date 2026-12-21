import type { Metadata } from "next";
import { sortDemos } from "@/lib/store/sort-demos";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { ClientBoard } from "@/components/app/ClientBoard";
import { headers } from "next/headers";
import { HOST_NAME, hostingEnabled } from "@/lib/domains";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const lock = await pageLock("clients");
  if (lock) return <LockedFeature {...lock} />;
  const { repo } = await getRepo();
  const [prospects, sites, team] = await Promise.all([repo.listProspects(), repo.listSites(), repo.getTeam()]);
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const siteByProspect = Object.fromEntries(
    sortDemos(sites).reverse().map((s) => [s.prospectId, { id: s.id, slug: s.slug, published: Boolean(s.published) }]),
  );
  return (
    <ClientBoard
      clients={prospects.filter((p) => p.status === "client")}
      sites={siteByProspect}
      members={team?.members ?? null}
      origin={origin}
      hostName={hostingEnabled() ? HOST_NAME : null}
    />
  );
}
