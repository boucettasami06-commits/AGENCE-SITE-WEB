/**
 * Formation Websolt : modules, leçons, quiz, mises en situation et examen. Contenu propre à Websolt, fixe, sans IA.
 * Écriture d'une leçon (une ligne = un bloc) : « 1. … » étape · « - … » puce · « ! … » à retenir · « > … » exemple à dire ·
 * « ## … » intertitre · « P: … » le prospecteur parle · « C: … » le commerçant parle · « ~ … » commentaire du formateur ·
 * « x … » erreur à éviter · **gras** · [texte](/adresse).
 */
export interface Lesson {
  id: string; title: string; minutes: number; body: string;
  /** Exercice à faire tout de suite dans Websolt. */
  practice?: { text: string; href: string; label: string };
  /** Exercice écrit : la personne rédige sa réponse, puis la compare au corrigé. */
  exercise?: { task: string; answer: string };
}
export interface Question { q: string; choices: string[]; /** Position de la bonne réponse dans `choices` ; l'ordre affiché est tiré au sort. */ good: number; why: string }
export interface Module { id: string; title: string; about: string; icon: string; lessons: Lesson[]; quiz: Question[] }
export interface Scene { id: string; title: string; who: string; steps: { says: string; choices: { text: string; points: 0 | 1 | 2; note: string }[] }[] }
/** Examen réussi : écrit par le serveur seul, après correction. */
export interface ExamPass { score: number; at: string; name: string }
/** Avancement d'une personne : leçons lues, meilleur score par quiz ou mise en situation (en %), examen final. */
export interface TrainingProgress { done: string[]; scores: Record<string, number>; exam?: ExamPass | null }
export const PASS = 75;
export const EXAM_PASS = 80;
export const EXAM_SIZE = 40;
