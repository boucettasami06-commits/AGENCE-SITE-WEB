import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoBanner } from "@/components/site/DemoBanner";
import { SiteRenderer } from "@/components/templates";
import { getPublishedSite } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/s/[slug]">): Promise<Metadata> {
  const site = await getPublishedSite((await params).slug);
  if (!site) return { title: "Démo introuvable", robots: { index: false } };
  return {
    title: { absolute: `${site.content.businessName} — ${site.content.activity} à ${site.content.contact.city}` },
    description: site.content.intro.slice(0, 160),
    // Démo non sollicitée : jamais indexée.
    robots: { index: false, follow: false },
  };
}

export default async function PublicSite({ params }: PageProps<"/s/[slug]">) {
  const site = await getPublishedSite((await params).slug);
  if (!site) notFound();
  return (
    <>
      <DemoBanner text={`Proposition de site pour ${site.content.businessName} — aperçu de démonstration`} />
      <SiteRenderer template={site.template} content={site.content} />
    </>
  );
}
