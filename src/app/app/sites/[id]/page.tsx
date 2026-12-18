import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AiSiteEditor } from "@/components/app/DesignStudio";
import { SiteEditor } from "@/components/editor/SiteEditor";
import { aiEnabled, aiMonthlyQuota } from "@/lib/config";
import { monthStart } from "@/lib/sites/ai";
import { getRepo } from "@/lib/session";
import { tradeById } from "@/lib/catalog";
import { pexels } from "@/lib/catalog/photos";

export const metadata: Metadata = { title: "Éditeur de démo" };

export default async function EditorPage({ params }: PageProps<"/app/sites/[id]">) {
  const { id } = await params;
  const { repo } = await getRepo();
  const site = await repo.getSite(id);
  if (!site) notFound();
  const prospect = await repo.getProspect(site.prospectId);
  if (!prospect) notFound();
  if (site.content.html) {
    const left = Math.max(0, aiMonthlyQuota() - (await repo.countDesigns(monthStart())));
    return (
      <AiSiteEditor
        key={site.updatedAt}
        siteId={site.id}
        prospectId={prospect.id}
        name={prospect.name}
        slug={site.slug}
        html={site.content.html}
        concept={site.content.concept ?? ""}
        qa={site.content.qa ?? null}
        ownPhotos={site.content.photos.own ?? []}
        left={left}
        publishedAt={site.publishedAt}
        dirty={Boolean(site.published) && site.published?.html !== site.content.html}
      />
    );
  }
  const trade = tradeById(site.content.model?.trade);
  return (
    <SiteEditor
      site={site}
      model={trade ? { name: trade.name, photos: trade.photos.map((p) => ({ src: pexels(p.id), alt: p.alt })) } : null}
      prospect={{ id: prospect.id, name: prospect.name, status: prospect.status, notes: prospect.notes, domain: prospect.domainStatus === "connecte" ? prospect.domain : null }}
      aiEnabled={aiEnabled()}
    />
  );
}
