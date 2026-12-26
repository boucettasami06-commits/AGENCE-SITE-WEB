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
    <div className="group relative overflow-hidden rounded-[14px] border border-[#ffffff]/8 bg-[#15171a] transition hover:border-[#ffffff]/20">
      <div className="flex items-center gap-1.5 border-b border-encre/10 bg-[#101114] px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
        <span className="ml-2 truncate rounded-md bg-[#1b1d21] px-2 py-0.5 text-[11px] text-[#a0a6b1] ring-1 ring-encre/10">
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
          <p className="text-xs font-medium text-[#a0a6b1]">{label}</p>
          <p className="mt-0.5 text-base font-medium text-[#eceef2]">{name}</p>
        </div>
        <Link
          href={`/exemples/${template}`}
          className="shrink-0 rounded-lg border border-[#ffffff]/12 bg-[#1b1d21] px-3 py-1.5 text-xs font-medium text-[#eceef2] transition group-hover:border-[#5b8cff]/60 after:absolute after:inset-0"
        >
          Ouvrir l&apos;exemple <span aria-hidden>→</span>
          <span className="sr-only"> {name}</span>
        </Link>
      </div>
    </div>
  );
}
