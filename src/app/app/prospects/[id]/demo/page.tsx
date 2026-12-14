import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { FormatChooser } from "@/components/app/FormatChooser";
import { getRepo } from "@/lib/session";
import { siteFormats } from "@/lib/sites/formats";

export const metadata: Metadata = { title: "Création du site" };

export default async function CreateDemoPage({ params }: PageProps<"/app/prospects/[id]/demo">) {
  const { id } = await params;
  const { repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  const site = await repo.getSiteForProspect(id);
  if (site) redirect(`/app/sites/${site.id}`);
  const { template, contents } = await siteFormats(repo, prospect);
  return <FormatChooser prospectId={id} name={prospect.name} template={template} contents={contents} />;
}
