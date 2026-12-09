import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { TemplateChooser } from "@/components/app/TemplateChooser";
import { getRepo } from "@/lib/session";
import { starterContent, TEMPLATES } from "@/lib/sites/content";

export const metadata: Metadata = { title: "Créer une démo" };

export default async function CreateDemoPage({ params }: PageProps<"/app/prospects/[id]/demo">) {
  const { id } = await params;
  const { repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  const site = await repo.getSiteForProspect(id);
  if (site) redirect(`/app/sites/${site.id}`);

  const options = TEMPLATES.map((t) => ({
    ...t,
    recommended: t.trade === prospect.trade,
    content: starterContent(t.id, prospect),
  })).sort((a, b) => Number(b.recommended) - Number(a.recommended));

  const prefilled = [
    ["Nom", prospect.name],
    ["Activité", prospect.activity],
    ["Adresse", `${prospect.address}, ${prospect.postalCode} ${prospect.city}`],
    ["Téléphone", prospect.phone],
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
      <Link href={`/app/prospects/${id}`} className="text-sm font-semibold text-encre/60 hover:text-encre">← Fiche de {prospect.name}</Link>
      <h1 className="mt-3 font-display text-3xl text-encre sm:text-4xl">Créer une démo pour {prospect.name}</h1>
      <p className="mt-2 max-w-2xl text-encre/60">Choisissez un modèle. Les informations connues sont déjà intégrées ; vous compléterez le reste dans l&apos;éditeur.</p>
      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        {prefilled.map(([k, v]) => (
          <span key={k} className={`rounded-full px-3 py-1 ${v ? "bg-sauge-100 text-sauge" : "bg-cuivre-100 text-cuivre-800"}`}>
            {v ? "✓" : "À compléter :"} {k}
          </span>
        ))}
        <span className="rounded-full bg-cuivre-100 px-3 py-1 text-cuivre-800">À compléter : horaires, e-mail, photos</span>
      </div>
      <TemplateChooser prospectId={id} options={options} />
    </div>
  );
}
