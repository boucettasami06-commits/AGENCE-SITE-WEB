import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SiteBuilder } from "@/components/app/SiteBuilder";
import { googlePhotosEnabled } from "@/lib/providers/google-photos";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Création du site" };

export default async function CreateDemoPage({ params }: PageProps<"/app/prospects/[id]/demo">) {
  const { id } = await params;
  const { repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  const site = await repo.getSiteForProspect(id);
  if (site) redirect(`/app/sites/${site.id}`);
  return <SiteBuilder prospectId={id} name={prospect.name} activity={prospect.activity} city={prospect.city} googlePhotos={googlePhotosEnabled() && !prospect.fictitious} />;
}
