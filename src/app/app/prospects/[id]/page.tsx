import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ProspectSheet } from "@/components/app/ProspectSheet";
import { HOST_NAME, hostingEnabled } from "@/lib/domains";
import { getRepo, sandbox } from "@/lib/session";
import { googlePhoneEnabled } from "@/lib/config";
import { tradeById, tradeForActivity, VARIANTS } from "@/lib/catalog";
import { photoAt } from "@/lib/catalog/photos";

export const metadata: Metadata = { title: "Fiche prospect" };

export default async function ProspectPage({ params }: PageProps<"/app/prospects/[id]">) {
  const { id } = await params;
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  const [demos, team, docs, reminders] = await Promise.all([repo.listSitesForProspect(id), repo.getTeam(), repo.listDocuments(), repo.listReminders().catch(() => [])]);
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
      googlePhone={googlePhoneEnabled() && !sandbox(session)}
      hasModel={Boolean(tradeForActivity(prospect.activity))}
      prospect={prospect}
      reminders={reminders.filter((r) => r.prospectId === id && !r.done)}
      meId={session.ownerId}
      docs={docs.filter((d) => d.prospectId === id).map((d) => ({ id: d.id, kind: d.kind, number: d.number, status: d.status, total: d.total }))}
      members={team?.members ?? null}
      demos={demos.map((d) => ({
        id: d.id,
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
