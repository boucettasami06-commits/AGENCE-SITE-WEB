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
    <div className="group relative overflow-hidden rounded-[24px] border border-encre/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-[0_24px_60px_-28px_rgb(20_33_61/0.45)]">
      <div className="flex items-center gap-1.5 border-b border-encre/10 bg-ivoire-50 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="ml-2 truncate rounded-md bg-white px-2 py-0.5 text-[11px] text-encre/50 ring-1 ring-encre/10">
          devanto.app/exemples/{template}
        </span>
      </div>
      {/* inert : l'aperçu ne contient aucun lien actif, la carte entière mène à l'exemple */}
      <div inert>
        <ScaledFrame width={1280} maxHeight={300} interactive={false}>
          <SiteRenderer template={template} content={content} hd={false} />
        </ScaledFrame>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-cuivre">{label}</p>
          <p className="font-display text-lg text-encre">{name}</p>
        </div>
        <Link
          href={`/exemples/${template}`}
          className="rounded-full bg-encre px-3 py-1.5 text-xs font-semibold text-ivoire transition group-hover:bg-cuivre after:absolute after:inset-0"
        >
          Ouvrir l&apos;exemple <span aria-hidden>→</span>
          <span className="sr-only"> {name}</span>
        </Link>
      </div>
    </div>
  );
}
