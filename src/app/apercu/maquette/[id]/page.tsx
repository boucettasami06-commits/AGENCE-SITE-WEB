import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/templates";
import { studioAdmin } from "@/lib/studio/db";
import type { TemplateId } from "@/lib/types";

export const metadata: Metadata = { title: "Maquette de démonstration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Maquette d'un établissement fictif, réservée aux administrateurs. « ?tournage=1 » retire la barre d'outils, jamais la mention de démonstration du site. */
export default async function MockupPreview({ params, searchParams }: PageProps<"/apercu/maquette/[id]">) {
  const [{ id }, q] = await Promise.all([params, searchParams]);
  const admin = await studioAdmin();
  const m = admin && (await admin.get("studio_mockups", id));
  if (!m) notFound();
  return (
    <>
      {q.tournage !== "1" && (
        <div className="sticky top-0 z-[100] flex flex-wrap items-center justify-between gap-2 bg-[#0b1230] px-4 py-2 text-sm text-white" data-maquette-barre>
          <span className="min-w-0 truncate"><b>Maquette fictive</b> · {m.content.businessName} · {m.label}</span>
          <span className="flex gap-2"><Link href={`/apercu/maquette/${id}?tournage=1`} className="rounded-full px-3 py-1 font-semibold ring-1 ring-white/30">Vue de tournage</Link><Link href={`/app/admin/studio/maquettes/${id}`} className="rounded-full bg-white px-3 py-1 font-semibold text-[#0b1230]">Modifier</Link></span>
        </div>
      )}
      <SiteRenderer template={m.template as TemplateId} content={{ ...m.content, fictitious: true }} />
    </>
  );
}
