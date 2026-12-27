import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AiSiteEditor } from "@/components/app/DesignStudio";
import { SiteEditor } from "@/components/editor/SiteEditor";
import { aiEnabled, aiMonthlyQuota } from "@/lib/config";
import { monthStart } from "@/lib/sites/ai";
import { getRepo } from "@/lib/session";
import { modelContent, SHOWCASES, tradeById } from "@/lib/catalog";
import { pexels } from "@/lib/catalog/photos";
import { SitePaywall } from "@/components/billing/SitePaywall";
import { PendingSiteCleared } from "@/components/billing/PendingSite";
import { offersFor, paywalled, publicPlans, unlockSite } from "@/lib/billing/server";
import { activePromo } from "@/lib/billing/promo";
import { redactContent } from "@/lib/sites/redact";
import { SavedNotice } from "@/components/app/SavedNotice";

export const metadata: Metadata = { title: "Éditeur de démo" };

export default async function EditorPage({ params, searchParams }: PageProps<"/app/sites/[id]">) {
  const { id } = await params;
  const fresh = (await searchParams).nouvelle === "1";
  const { session, repo } = await getRepo();
  let site = await repo.getSite(id);
  if (!site) notFound();
  let unlocked = false;
  if (site.content.preview) {
    // Site généré sans abonnement : seul l'aperçu illisible part vers le navigateur, sous les offres.
    const opened = (await paywalled(repo, session)) ? null : await unlockSite(repo, session, site);
    if (!opened?.ok) {
      const plans = await publicPlans();
      return (
        <>
        {fresh && <SavedNotice />}
        <SitePaywall
          offers={{ ...offersFor(plans, session), promo: activePromo() }}
          siteId={site.id}
          name={site.content.businessName}
          template={site.template}
          content={redactContent(site.content)}
          message={opened && !opened.ok ? opened.message : null}
          backHref={site.content.model ? `/app/modeles?metier=${site.content.model.trade}` : "/app/modeles"}
        />
        </>
      );
    }
    // Abonnement confirmé : le même site s'ouvre, sans nouvelle génération.
    site = (await repo.getSite(id)) ?? site;
    unlocked = true;
  }
  const prospect = await repo.getProspect(site.prospectId);
  if (!prospect) notFound();
  if (site.content.html) {
    const left = Math.max(0, aiMonthlyQuota() - (await repo.countDesigns(monthStart())));
    return (
      <>
      {fresh && <SavedNotice />}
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
      </>
    );
  }
  const trade = tradeById(site.content.model?.trade);
  // Textes posés par le modèle pour ce commerce : un texte différent a été modifié à la main (import d'un site existant).
  // Un modèle de la collection pose ses propres textes : la référence est celle dont le titre est encore en place.
  const model = site.content.model;
  const bases = trade && model ? [null, ...SHOWCASES.filter((s) => s.trade === trade.id)].map((s) => modelContent(trade, model.variant, prospect, [], s)) : [];
  const base = bases.find((b) => b.title === site.content.title && b.intro === site.content.intro) ?? bases.find((b) => b.title === site.content.title) ?? bases[0] ?? null;
  return (
    <>
    <PendingSiteCleared siteId={site.id} welcome={unlocked} />
    {fresh && !unlocked && <SavedNotice />}
    <SiteEditor
      site={site}
      model={trade ? { name: trade.name, photos: trade.photos.map((p) => ({ src: pexels(p.id), alt: p.alt })) } : null}
      prospect={{ id: prospect.id, name: prospect.name, status: prospect.status, notes: prospect.notes, domain: prospect.domainStatus === "connecte" ? prospect.domain : null }}
      aiEnabled={aiEnabled()}
      baseline={base ? { title: base.title, intro: base.intro, tagline: base.words?.tagline ?? "", cta: base.ctaLabel } : null}
      importUrl={prospect.website ?? ""}
      importOpen={fresh && Boolean(prospect.website)}
    />
    </>
  );
}
