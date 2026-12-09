import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteEditor } from "@/components/editor/SiteEditor";
import { aiEnabled } from "@/lib/config";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Éditeur de démo" };

export default async function EditorPage({ params }: PageProps<"/app/sites/[id]">) {
  const { id } = await params;
  const { repo } = await getRepo();
  const site = await repo.getSite(id);
  if (!site) notFound();
  const prospect = await repo.getProspect(site.prospectId);
  if (!prospect) notFound();
  return (
    <SiteEditor
      site={site}
      prospect={{ id: prospect.id, name: prospect.name, status: prospect.status, notes: prospect.notes }}
      aiEnabled={aiEnabled()}
    />
  );
}
