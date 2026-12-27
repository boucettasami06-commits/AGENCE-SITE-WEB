/**
 * Centre d'aide de Websolt : les réponses affichées sur /faq, dans /app/aide et dans le panneau d'aide de l'application.
 * Elles décrivent ce que l'outil fait aujourd'hui ; ce qui n'existe pas encore est dit comme tel.
 *
 * Écriture d'une réponse (une ligne = un bloc) :
 *   « 1. … » étape numérotée · « - … » puce · « ! … » encadré à retenir · **gras** · [texte](/adresse) lien interne.
 */
export type HelpKind = "comprendre" | "faire" | "probleme";

export interface HelpItem {
  /** Identifiant stable : il sert d'adresse (/faq#identifiant). Ne pas le changer une fois publié. */
  id: string;
  category: string;
  kind: HelpKind;
  q: string;
  a: string;
  /** Mots que l'on peut taper et qui ne figurent pas dans le texte. */
  words?: string;
}

export interface HelpCategory {
  id: string;
  label: string;
  /** Une ligne : ce qu'on trouve dans la rubrique. */
  about: string;
  icon: string;
}

export type Entry = [id: string, kind: HelpKind, q: string, a: string, words?: string];
export const inCategory = (category: string, list: Entry[]): HelpItem[] =>
  list.map(([id, kind, q, a, words]) => ({ id, category, kind, q, a: a.trim(), ...(words && { words }) }));
