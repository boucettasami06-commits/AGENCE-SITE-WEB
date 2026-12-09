"use client";

import { useState, useTransition } from "react";
import { createSite } from "@/app/actions";
import { SiteRenderer } from "@/components/templates";
import { btn } from "@/components/ui/styles";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import type { SiteContent, TemplateId } from "@/lib/types";

export function TemplateChooser({
  prospectId,
  options,
}: {
  prospectId: string;
  options: { id: TemplateId; name: string; label: string; pitch: string; recommended: boolean; content: SiteContent }[];
}) {
  const [pending, start] = useTransition();
  const [chosen, setChosen] = useState<TemplateId | null>(null);
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-3">
      {options.map((o) => (
        <article key={o.id} className={`flex flex-col overflow-hidden rounded-3xl border bg-white ${o.recommended ? "border-cuivre shadow-lg" : "border-encre/10"}`}>
          <div className="relative border-b border-encre/10">
            <ScaledFrame width={1280} maxHeight={320} interactive={false}>
              <SiteRenderer template={o.id} content={o.content} hd={false} />
            </ScaledFrame>
            {o.recommended && (
              <span className="absolute top-3 left-3 rounded-full bg-cuivre px-3 py-1 text-xs font-semibold text-white shadow">Recommandé pour ce métier</span>
            )}
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-cuivre">{o.label}</p>
            <h2 className="font-display text-2xl text-encre">Modèle « {o.name} »</h2>
            <p className="mt-2 flex-1 text-sm text-encre/60">{o.pitch}</p>
            <button
              disabled={pending}
              onClick={() => {
                setChosen(o.id);
                start(() => createSite(prospectId, o.id));
              }}
              className={`${o.recommended ? btn.copper : btn.primary} mt-5`}
            >
              {pending && chosen === o.id ? "Création…" : "Utiliser ce modèle"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
