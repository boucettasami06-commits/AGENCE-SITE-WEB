import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ProspectSheet } from "@/components/app/ProspectSheet";
import { HOST_NAME, hostingEnabled } from "@/lib/domains";
import { hasFeature, requiredPlan } from "@/lib/billing/plans";
import { billingView, publicPlans } from "@/lib/billing/server";
import { mailEnabled } from "@/lib/mail";
import { getRepo, sandbox } from "@/lib/session";
import { googleOn } from "@/lib/providers/google-phones";
import { tradeById, tradeForActivity, VARIANTS } from "@/lib/catalog";
import { photoAt } from "@/lib/catalog/photos";
import { addDays, eventItems, sortItems, todayIn } from "@/lib/calendar";

export const metadata: Metadata = { title: "Fiche prospect" };

export default async function ProspectPage({ params }: PageProps<"/app/prospects/[id]">) {
  const { id } = await params;
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  const today = todayIn();
  const billing = await billingView(repo, session).catch(() => null);
  const [demos, team, docs, reminders, requests, legal, views, events] = await Promise.all([
    repo.listSitesForProspect(id),
    repo.getTeam(),
    repo.listDocuments(),
    repo.listReminders().catch(() => []),
    repo.listSiteRequests(id).catch(() => []),
    repo.getSiteLegal(id).catch(() => null),
    repo.listSiteViews().catch(() => []),
    repo.listEvents({ from: addDays(today, -60), to: addDays(today, 365) }).catch(() => []),
  ]);
  const nameOf = (uid: string | null) => team?.members.find((m) => m.userId === uid)?.name ?? null;
  // Événements du calendrier rattachés à cette fiche : les mêmes lignes que dans le calendrier, jamais une copie.
  const calendar = events.filter((e) => e.prospectId === id).flatMap((e) => eventItems(e, addDays(today, -60), addDays(today, 365), { nameOf, prospectName: () => prospect.name })).sort(sortItems).slice(0, 30);
  const canPlan = !billing?.enforced || hasFeature(billing.plan, "rdv");
  const viewsOf = new Map(views.map((v) => [v.siteId, v]));
  // Offre sans devis ni factures : la fiche le dit au lieu de proposer un bouton qui échouerait.
  const quotesOffer = billing?.enforced && !hasFeature(billing.plan, "quotes") ? (requiredPlan(await publicPlans(), { feature: "quotes" })?.name ?? "supérieure") : null;
  // Démo principale (la dernière publiée, sinon la plus récente) ; les autres restent listées sur la fiche.
  const site = demos[0] ?? null;
  const h = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  return (
    <ProspectSheet
      origin={origin}
      hostName={hostingEnabled() ? HOST_NAME : null}
      googlePhone={!sandbox(session) && (await googleOn())}
      hasModel={Boolean(tradeForActivity(prospect.activity))}
      prospect={prospect}
      calendar={calendar}
      canPlan={canPlan}
      reminders={reminders.filter((r) => r.prospectId === id && !r.done)}
      meId={session.ownerId}
      docs={docs.filter((d) => d.prospectId === id).map((d) => ({ id: d.id, kind: d.kind, number: d.number, status: d.status, total: d.total }))}
      members={team?.members ?? null}
      quotesOffer={quotesOffer}
      desk={
        site?.publishedAt
          ? {
              // Même règle que le site public : démo principale d'un client activé ou d'un nom de domaine raccordé, jamais un commerce fictif.
              live: Boolean((prospect.status === "client" && prospect.activatedAt) || prospect.domainInfo?.connectedAt) && !site.published?.fictitious,
              mailReady: mailEnabled(),
              requests,
              legal,
            }
          : null
      }
      demos={demos.map((d) => ({
        id: d.id,
        views: viewsOf.has(d.id) ? { n: viewsOf.get(d.id)!.views, last: viewsOf.get(d.id)!.lastAt } : null,
        slug: d.slug,
        publishedAt: d.publishedAt,
        createdAt: d.createdAt,
        waiting: Boolean(d.content.preview),
        hero: d.content.preview || d.content.html ? null : photoAt(d.content.photos.hero, 240),
        label: d.content.model ? `${tradeById(d.content.model.trade)?.name ?? "Modèle"} · ${VARIANTS.find((v) => v.id === d.content.model?.variant)?.name ?? d.content.model.variant}` : d.content.html ? "Design sur mesure" : "Format Websolt",
      }))}
      site={site ? { id: site.id, slug: site.slug, template: site.template, publishedAt: site.publishedAt, hero: site.content.photos.hero, dirty: Boolean(site.published) && JSON.stringify(site.published) !== JSON.stringify(site.content) } : null}
    />
  );
}
