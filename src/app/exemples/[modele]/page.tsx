import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoBanner } from "@/components/site/DemoBanner";
import { SiteRenderer } from "@/components/templates";
import { sampleContent, TEMPLATES } from "@/lib/sites/content";
import type { TemplateId } from "@/lib/types";

export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ modele: t.id }));
}

export default async function ExemplePage({ params }: PageProps<"/exemples/[modele]">) {
  const { modele } = await params;
  const t = TEMPLATES.find((x) => x.id === modele);
  if (!t) notFound();
  return (
    <>
      <DemoBanner text={`Exemple de site « ${t.name} » (${t.label.toLowerCase()}) — commerce fictif`} back />
      <SiteRenderer template={t.id as TemplateId} content={sampleContent(t.id)} />
    </>
  );
}
