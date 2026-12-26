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
    <div className="group relative overflow-hidden gx-tuile !p-0 hover:!border-[#7657ff]/60">
      <div className="flex items-center gap-1.5 border-b border-[#a3a9dc]/14 bg-[#0c1022] px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#2c3666]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#2c3666]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#2c3666]" />
        <span className="ml-2 truncate rounded-md bg-[#1a2142] px-2 py-0.5 text-[11px] text-[#a3a9c9]">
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
          <p className="text-xs font-medium text-[#a596ff]">{label}</p>
          <p className="font-display text-lg text-encre">{name}</p>
        </div>
        <Link
          href={`/exemples/${template}`}
          className="shrink-0 rounded-[9px] bg-[#1c2446] px-3 py-2 text-xs font-semibold text-white transition group-hover:bg-[#7657ff] after:absolute after:inset-0"
        >
          Ouvrir l&apos;exemple <span aria-hidden>→</span>
          <span className="sr-only"> {name}</span>
        </Link>
      </div>
    </div>
  );
}
