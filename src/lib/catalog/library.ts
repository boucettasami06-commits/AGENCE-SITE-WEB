import { publicShowcases, publicTrades } from "./index";
import { KIND_OF, type LibraryData } from "./library-cards";
import { norm } from "./search";
import type { BookingMode, CatalogTrade } from "./types";

const ACTION: Record<BookingMode, string> = {
  table: "Réservation de table",
  sejour: "Demande de séjour",
  rdv: "Prise de rendez-vous",
  essai: "Séance d'essai",
  devis: "Demande de devis",
  estimation: "Demande d'estimation",
  contact: "Formulaire de contact",
  commande: "Commande en ligne",
};
const SECTION: Partial<Record<string, string>> = { plans: "Formules et tarifs", planning: "Planning de la semaine", faq: "Questions fréquentes", gallery: "Galerie photo", steps: "Déroulé pas à pas", zone: "Zone d'intervention", facts: "Chiffres clés" };
const modeOf = (t: CatalogTrade): BookingMode => t.blocks.find((x) => x.type === "booking")?.mode ?? "contact";

/** Données de la bibliothèque de modèles : les métiers vérifiés et les modèles de la collection. */
export function libraryData(): LibraryData {
  return {
    trades: publicTrades().map((t) => ({
      id: t.id,
      name: t.name,
      keys: [t.name, t.activity, ...t.synonyms].map(norm),
      business: t.business.name,
      city: t.business.city,
      accent: t.look.accent,
      kind: KIND_OF[modeOf(t)],
      contents: [ACTION[modeOf(t)], ...t.blocks.flatMap((x) => (SECTION[x.type] ? [SECTION[x.type]!] : []))].filter((v, i, a) => a.indexOf(v) === i),
    })),
    showcases: publicShowcases().map((s) => ({ id: s.id, trade: s.trade, univers: s.univers, business: s.business.name, city: s.business.city, accent: s.accent, pitch: s.pitch })),
  };
}
