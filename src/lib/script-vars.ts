import { estimatePrice, euros } from "./pricing";
import type { Prospect } from "./types";

/**
 * Choix d'une trame et remplacement des variables. Aucun texte de script ici : ce fichier part dans le navigateur,
 * les textes sont envoyés par le serveur aux seuls comptes qui y ont droit.
 */
export interface CallScript {
  famille: string;
  categories: string[];
  accroche: string;
  problemes: string[];
  arguments: string[];
  questions: string[];
  objections: { objection: string; reponse: string }[];
  proposition: string;
  conclusion: string;
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const FAMILY_WORDS: [string, RegExp][] = [
  ["Sante et soins", /dentist|dentaire|osteo|kine|opticien|optique|pharmac|veterin|infirm|podolog|orthopho|medecin|medical/],
  ["Immobilier", /immobil|gestion locative|conciergerie/],
  ["Hebergement et tourisme", /hotel|chambre d.hote|gite|camping|hebergement|auberge/],
  ["Vignerons", /vign|domaine|cave|vin\b/],
  ["Sport, photo et evenementiel", /sport|coach|fitness|yoga|photo|evenement|traiteur de recep|dj\b/],
  ["Commerces et boutiques", /fleur|boutique|pret-a-porter|vetement|animal|toilett|librair|bijou|concept/],
  ["Beaute et bien-etre", /coiff|barb|beaute|esthet|institut|massage|spa|tatou|ongl/],
  ["Restauration et alimentaire", /restau|bistro|brasser|pizz|crep|cafe|boulang|patiss|traiteur|burger|sushi|epicer|bouch/],
  ["Artisans et services", /artisan|plomb|electric|menuis|peint|serrur|macon|couvr|chauffag|garage|auto|moto|nettoy|jardin|paysag|renov|carrel/],
];
const BY_TRADE: Record<Prospect["trade"], string> = { coiffure: "Beaute et bien-etre", restaurant: "Restauration et alimentaire", artisan: "Artisans et services" };

/** Script de la famille du commerce : d'après son activité, sinon son métier Websolt, sinon le script général. */
export function pickScript(p: Pick<Prospect, "activity" | "trade">, scripts: CallScript[]): CallScript {
  const a = norm(p.activity);
  const family = FAMILY_WORDS.find(([, re]) => re.test(a))?.[0] ?? BY_TRADE[p.trade];
  return scripts.find((s) => norm(s.famille) === norm(family)) ?? scripts.find((s) => s.famille === "Général") ?? scripts[0];
}

/** Remplace les variables du script par les données du prospect. Ce qu'on ne connaît pas reste neutre. */
export function fillScript(text: string, p: Prospect, caller: string) {
  const price = estimatePrice(p.trade, p.website ? "faible" : "aucun");
  const vars: Record<string, string> = {
    nom: p.name,
    contact: p.contactName?.trim() || `je suis bien chez ${p.name}`,
    ville: p.city || "votre ville",
    plateforme: "votre page en ligne",
    metier: p.activity.toLowerCase() || "commerce",
    appelant: caller,
    formule: "site vitrine",
    prix: price ? `à partir de ${euros(price[0])}` : "sur devis",
    creneau: "cette semaine, sur place ou en visio",
  };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}

/** Même remplacement sans fiche de prospect (page « Scripts et méthodes ») : ce qui n'est pas renseigné reste lisible à voix haute. */
export function fillVars(text: string, v: { appelant?: string; nom?: string; contact?: string; ville?: string; prix?: string }) {
  const t = (x?: string) => x?.trim() ?? "";
  const vars: Record<string, string> = {
    appelant: t(v.appelant) || "[votre prénom]",
    nom: t(v.nom) || "[nom du commerce]",
    contact: t(v.contact) || "[prénom]",
    ville: t(v.ville) || "[ville]",
    prix: t(v.prix) || "[votre prix]",
    lien: "[lien de la démo]",
    plateforme: "votre page en ligne",
    metier: "[métier]",
    formule: "site vitrine",
    creneau: "cette semaine, sur place ou en visio",
  };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}
