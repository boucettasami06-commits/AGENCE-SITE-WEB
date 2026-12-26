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
    <div className="group relative overflow-hidden rounded-2xl border border-encre/10 bg-white transition hover:border-encre/20 hover:shadow-[0_18px_40px_-24px_rgb(22_24_29/0.35)]">
      <div className="flex items-center gap-1.5 border-b border-encre/10 bg-ivoire-50 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="ml-2 truncate rounded-md bg-white px-2 py-0.5 text-[11px] text-encre/50 ring-1 ring-encre/10">
          websolt/exemples/{template}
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
          <p className="text-[13px] text-encre-500">{label}</p>
          <p className="text-[17px] font-semibold tracking-tight text-encre">{name}</p>
        </div>
        <Link
          href={`/exemples/${template}`}
          className="shrink-0 rounded-lg border border-encre/12 bg-white px-3 py-1.5 text-xs whitespace-nowrap font-medium text-encre transition group-hover:border-cuivre group-hover:text-cuivre-800 after:absolute after:inset-0"
        >
          Ouvrir l&apos;exemple <span aria-hidden>→</span>
          <span className="sr-only"> {name}</span>
        </Link>
      </div>
    </div>
  );
}
