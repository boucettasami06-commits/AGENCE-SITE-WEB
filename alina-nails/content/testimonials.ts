/**
 * Témoignages clientes — à remplir avec de VRAIS avis (copiés de Salonkee,
 * avec l'accord des clientes pour le prénom).
 *
 * Tant que la liste est vide, le bloc « témoignages » ne s'affiche pas.
 *
 * Exemple de forme :
 * {
 *   quote: "Texte exact de l'avis…",
 *   author: "Prénom ou initiale",
 *   service: "Manucure russe + semi-permanent", // optionnel
 *   date: "2026-11",                            // optionnel, AAAA-MM
 *   source: "Salonkee",                         // optionnel
 * },
 */
export type Testimonial = {
  quote: string;
  author: string;
  service?: string;
  date?: string;
  source?: string;
};

export const testimonials: Testimonial[] = [];
