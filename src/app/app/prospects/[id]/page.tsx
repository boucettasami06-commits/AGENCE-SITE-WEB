import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ProspectSheet } from "@/components/app/ProspectSheet";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Fiche prospect" };

export default async function ProspectPage({ params }: PageProps<"/app/prospects/[id]">) {
  const { id } = await params;
  const { repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  const site = await repo.getSiteForProspect(id);
  const h = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  return (
    <ProspectSheet
      origin={origin}
      prospect={prospect}
      site={site ? { id: site.id, slug: site.slug, template: site.template, publishedAt: site.publishedAt, hero: site.content.photos.hero, dirty: Boolean(site.published) && JSON.stringify(site.published) !== JSON.stringify(site.content) } : null}
    />
  );
}
