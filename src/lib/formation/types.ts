/**
 * Formation Websolt : modules, leçons, quiz et mises en situation. Contenu fixe, sans IA.
 * Écriture d'une leçon (une ligne = un bloc) : « 1. … » étape · « - … » puce · « ! … » à retenir · « > … » exemple à dire ·
 * « ## … » intertitre · **gras** · [texte](/adresse).
 */
export interface Lesson { id: string; title: string; minutes: number; body: string; /** Exercice à faire tout de suite dans Websolt. */ practice?: { text: string; href: string; label: string } }
export interface Question { q: string; choices: string[]; /** Position de la bonne réponse dans `choices`. */ good: number; why: string }
export interface Module { id: string; title: string; about: string; icon: string; lessons: Lesson[]; quiz: Question[] }
export interface Scene { id: string; title: string; who: string; steps: { says: string; choices: { text: string; points: 0 | 1 | 2; note: string }[] }[] }
/** Avancement d'une personne : leçons lues et meilleur score par quiz ou mise en situation (en %). */
export interface TrainingProgress { done: string[]; scores: Record<string, number> }
export const PASS = 75;
