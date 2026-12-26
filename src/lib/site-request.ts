import type { BookingMode } from "./types";

/** Demande envoyée depuis le formulaire d'un site : natures possibles, libellés et nettoyage (aucune dépendance serveur). */
export const REQUEST_MODES: BookingMode[] = ["table", "rdv", "devis", "sejour", "essai", "commande", "estimation", "contact"];

export const REQUEST_LABEL: Record<string, string> = {
  table: "Réservation de table",
  rdv: "Demande de rendez-vous",
  devis: "Demande de devis",
  sejour: "Demande de séjour",
  essai: "Demande d'essai",
  commande: "Commande à emporter",
  estimation: "Demande d'estimation",
  contact: "Message",
};

export interface RequestInput {
  mode: string;
  name: string;
  contact: string;
  lines: string[];
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Demande reçue d'un formulaire : rien n'est gardé tel quel (longueurs bornées, caractères de contrôle retirés). */
export function cleanRequest(input: unknown): RequestInput | null {
  const o = (input ?? {}) as Record<string, unknown>;
  const mode = REQUEST_MODES.includes(o.mode as BookingMode) ? (o.mode as string) : "contact";
  const lines = (Array.isArray(o.lines) ? o.lines : []).map((l) => clean(l, 300)).filter(Boolean).slice(0, 16);
  const name = clean(o.name, 80);
  const contact = clean(o.contact, 120);
  if (!lines.length || (!name && !contact)) return null;
  return { mode, name, contact, lines };
}
