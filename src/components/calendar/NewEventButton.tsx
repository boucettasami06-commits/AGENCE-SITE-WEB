"use client";

import { btn } from "@/components/ui/styles";
import { openEvent, type Draft } from "./EventDialogs";

/** Bouton qui ouvre le formulaire d'événement, prérempli (depuis une fiche prospect, par exemple). */
export function NewEventButton({ draft = { type: "rdv_client" }, children = "+ Nouvel événement", className = btn.primary }: { draft?: Draft; children?: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => openEvent(draft)} data-nouvel-evenement={draft.type ?? ""}>
      {children}
    </button>
  );
}
