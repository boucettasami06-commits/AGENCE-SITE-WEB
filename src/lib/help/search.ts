import { COMMON_PROBLEMS, HELP_ITEMS, helpLabel, plain, POPULAR, type HelpItem } from "./index";

/** Minuscules et sans accents : « reponse » trouve « réponse ». La longueur du texte est conservée. */
export const fold = (s: string) => Array.from(s, (c) => { const b = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); return b.length === c.length ? b : c; }).join("");

/** Mots trop courants pour distinguer une réponse. */
const STOP = new Set("a ai au aux avec ce ces cela ca comment dans de des du elle en est et etre fait faire il je j l la le les leur lui ma mais me mes moi mon ne nos notre nous on ou par pas peut peux plus pour pourquoi puis qu quand que quel quelle quels qui quoi sa sans se ses si son sont sur ta te tes toi ton tu un une vos votre vous y n d c s m t veux veut dois doit websolt bonjour merci svp marche fonctionne arrive".split(" "));

/** Autres façons de dire la même chose : le mot tapé cherche aussi ceux-ci. */
const SYNONYMS: Record<string, string[]> = {
  mdp: ["passe"], password: ["passe"], login: ["connexion"], connecter: ["connexion", "connecter"], mail: ["mail", "messagerie"], email: ["mail"],
  tarif: ["prix", "tarif"], tarifs: ["prix", "tarif"], cout: ["prix", "coute"], cher: ["prix", "cher"], payer: ["paiement", "payer"], argent: ["paiement", "revenu"], cb: ["carte bancaire"],
  desabonner: ["resilier"], arreter: ["resilier", "arret"], annuler: ["annuler", "resilier"], rembourser: ["rembours"], remboursement: ["rembours"],
  bug: ["erreur", "bug"], plante: ["erreur", "blanche"], bloque: ["bloque", "impossible"], probleme: ["probleme", "erreur"], floue: ["floute"], flou: ["floute"], floues: ["floute"],
  ndd: ["domaine"], domaine: ["domaine"], url: ["adresse", "lien", "url"], image: ["photo", "image"], images: ["photo", "image"], lead: ["prospect"], leads: ["prospect"],
  rdv: ["rendez-vous", "rdv"], agenda: ["calendrier", "agenda"], collegue: ["equipe"], collaborateur: ["equipe"], associe: ["equipe"], maquette: ["demo"],
  seo: ["referencement"], effacer: ["supprim", "effac"], supprimer: ["supprim"], telecharger: ["export", "telecharger"], tel: ["telephone"], chf: ["francs suisses", "chf"],
};

const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);
/** Racine grossière : retire les marques de pluriel et de conjugaison les plus courantes. */
const stem = (w: string) => (w.length > 5 ? w.replace(/(?:ements?|ees?|es|er|ez|s|e)$/, "") : w.length > 4 ? w.replace(/[sx]$/, "") : w);

const FREQUENT = new Set([...POPULAR, ...COMMON_PROBLEMS, "solde-vide"]);

interface Doc { item: HelpItem; q: string; tags: string; body: string }
let docs: Doc[] | null = null;
let vocabulary: Set<string> | null = null;
function index() {
  docs ??= HELP_ITEMS.map((item) => ({ item, q: ` ${words(item.q).join(" ")} `, tags: ` ${words(`${item.words ?? ""} ${helpLabel(item.category)}`).join(" ")} `, body: ` ${words(plain(item.a)).join(" ")} ` }));
  vocabulary ??= new Set(docs.flatMap((d) => `${d.q}${d.tags}${d.body}`.split(" ")).filter((w) => w.length > 3));
  return { docs, vocabulary };
}

/** Une seule faute de frappe d'écart : lettre changée, ajoutée, oubliée ou inversée. */
export function near(a: string, b: string) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

export interface Found { items: HelpItem[]; /** Mots à mettre en valeur dans les textes. */ marks: string[] }

/** Recherche tolérante : phrases complètes, accents, pluriels, synonymes et petites fautes de frappe. */
export function searchHelp(query: string): Found {
  const typed = words(query);
  const terms = [...new Set(typed.filter((w) => w.length > 1 && !STOP.has(w)))];
  // « Comment ça marche ? » : rien de précis à chercher, on propose de quoi commencer.
  if (!terms.length) return { items: typed.length ? ["premiers-pas", ...POPULAR.slice(1)].map((id) => HELP_ITEMS.find((x) => x.id === id)!).filter(Boolean) : [], marks: [] };
  const { docs, vocabulary } = index();
  // « … ne marche pas », « erreur », « impossible » : les solutions aux problèmes passent devant les explications.
  const trouble = /\b(pas|plus|marche|fonctionne|erreur|bug|bloque|impossible|probleme|refuse|refusee)\b/.test(typed.join(" "));
  const groups = terms.slice(0, 12).map((t) => {
    const forms = SYNONYMS[t]?.map((x) => words(x).join(" ")) ?? [];
    const root = stem(t);
    const known = docs.some((d) => d.q.includes(` ${root}`) || d.tags.includes(` ${root}`) || d.body.includes(` ${root}`));
    const fixes = known || forms.length || t.length < 5 ? [] : [...vocabulary].filter((v) => near(t, v)).slice(0, 4);
    return [...new Set([root, ...forms, ...fixes])];
  });
  const scored = docs.map((d) => {
    let score = 0;
    let hit = 0;
    for (const g of groups) {
      let best = 0;
      for (const f of g) {
        // Le mot tapé compte un peu plus que ses synonymes.
        const s = (f === g[0] ? 1 : 0.8) * ((d.q.includes(` ${f}`) ? 6 : 0) + (d.tags.includes(` ${f}`) ? 5 : 0) + (d.body.includes(` ${f}`) ? 1.5 : 0));
        best = Math.max(best, s);
      }
      if (best) hit++;
      score += best;
    }
    const share = hit / groups.length;
    // À égalité, une question souvent posée passe devant.
    return { item: d.item, score: score * share * share * (FREQUENT.has(d.item.id) ? 1.2 : 1) * (trouble && d.item.kind === "probleme" ? 1.4 : 1), share };
  });
  // Une phrase longue ne trouve jamais tous ses mots : la moitié suffit, les meilleures réponses d'abord.
  const kept = scored.filter((s) => s.score > 0 && s.share >= 0.5).sort((a, b) => b.score - a.score);
  const top = kept[0]?.score ?? 0;
  return { items: kept.filter((s) => s.score >= top * 0.25).slice(0, 25).map((s) => s.item), marks: [...new Set(groups.flat())].filter((m) => m.length > 2) };
}

/** Autres réponses à proposer sous une réponse : même rubrique, sujets les plus proches. */
export function related(item: HelpItem, n = 3): HelpItem[] {
  return [...searchHelp(`${item.q} ${item.words ?? ""}`.split(/\s+/).slice(0, 14).join(" ")).items, ...HELP_ITEMS.filter((x) => x.category === item.category)]
    .filter((x, i, all) => x.id !== item.id && all.findIndex((y) => y.id === x.id) === i)
    .slice(0, n);
}
