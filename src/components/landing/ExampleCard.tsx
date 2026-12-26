"use client";

import Link from "next/link";
import { SiteRenderer } from "@/components/templates";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import type { SiteContent, TemplateId } from "@/lib/types";

export function ExampleCard({
  template,
  content,
  label,
  name,
}: {
  template: TemplateId;
  content: SiteContent;
  label: string;
  name: string;
}) {
  return (
    <div className="group relative min-w-0 border-t border-encre pt-3">
      <p className="mb-3 truncate text-[13px] text-encre/70">websolt/exemples/{template}</p>
      {/* inert : l'aperçu ne contient aucun lien actif, la carte entière mène à l'exemple */}
      <div inert className="outline outline-encre/15 transition-[outline] group-hover:outline-[3px] group-hover:outline-cuivre">
        <ScaledFrame width={1280} maxHeight={300} interactive={false}>
          <SiteRenderer template={template} content={content} hd={false} />
        </ScaledFrame>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div>
          <p className="text-[13px] text-encre/70">{label}</p>
          <p className="text-2xl leading-tight font-semibold tracking-[-0.035em] text-encre">{name}</p>
        </div>
        <Link
          href={`/exemples/${template}`}
          className="shrink-0 border border-encre px-3 py-1.5 text-[13px] font-semibold text-encre transition-colors group-hover:border-cuivre group-hover:bg-cuivre group-hover:text-[#fff] after:absolute after:inset-0"
        >
          Ouvrir l&apos;exemple <span aria-hidden>→</span>
          <span className="sr-only"> {name}</span>
        </Link>
      </div>
    </div>
  );
}
