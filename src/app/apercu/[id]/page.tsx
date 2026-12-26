import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DesignedFrame } from "@/components/site/DesignedFrame";
import { SiteStage } from "@/components/site/SiteStage";
import { SiteRenderer } from "@/components/templates";
import { getRepo } from "@/lib/session";
import { siteLook } from "@/lib/sites/style";

export const metadata: Metadata = { title: "Aperçu de la démo", robots: { index: false, follow: false } };

/** Aperçu privé d'une démo, telle qu'enregistrée (publiée ou non) : visible seulement par son propriétaire. */
export default async function DemoPreview({ params, searchParams }: PageProps<"/apercu/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { repo } = await getRepo();
  const site = await repo.getSite(id);
  if (!site) notFound();
  // Démo en attente d'abonnement : elle s'affiche floutée dans l'éditeur, sous les offres.
  if (site.content.preview) redirect(`/app/sites/${site.id}`);
  const bare = (await searchParams).vignette === "1";
  const c = site.content;
  const bar = bare ? null : (
    <div className="sticky top-0 z-[100] flex flex-wrap items-center justify-between gap-2 border-b border-[#0a0a0a] bg-[#fff] px-4 py-2 text-sm text-[#0a0a0a] [font-family:var(--font-suisse),Helvetica,Arial,sans-serif]" data-apercu-barre>
      <span className="min-w-0 truncate">
        <b>Aperçu privé</b> · {c.businessName}
        {site.published ? "" : " · non publiée"}
      </span>
      <span className="flex gap-2">
        <Link href="/app/sites" className="px-3 py-1.5 font-semibold ring-1 ring-[#0a0a0a] transition-colors ring-inset hover:bg-[#0a0a0a] hover:text-[#fff]">← Mes démos</Link>
        <Link href={`/app/sites/${site.id}`} className="bg-[#2a63d6] px-3 py-1.5 font-semibold text-[#fff] transition-colors hover:bg-[#0a0a0a]">Modifier</Link>
      </span>
    </div>
  );
  if (c.html) {
    return (
      <div className="flex h-dvh flex-col">
        {bar}
        <DesignedFrame html={c.html} title={c.businessName} className="min-h-0 flex-1" />
      </div>
    );
  }
  const look = siteLook(site.template, c);
  return (
    <>
      {bar}
      {c.model ? (
        <SiteRenderer template={site.template} content={c} />
      ) : (
        <SiteStage name={c.businessName} kicker={`${c.activity} · ${c.contact.city}`} accent={look.vars["--accent"] ?? "#c98a4b"} motion={look.motion} seed={c.style?.seed ?? 0}>
          <SiteRenderer template={site.template} content={c} />
        </SiteStage>
      )}
    </>
  );
}
