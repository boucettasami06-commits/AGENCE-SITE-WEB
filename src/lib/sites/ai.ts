import type { Prospect, SiteContent, TemplateId } from "../types";
import { photosFor } from "./photos";
import { rng } from "./style";

/** Direction artistique imposée à chaque site conçu par l'IA (consigne du fondateur, telle quelle). */
export const ART_DIRECTION = `Tu es un directeur artistique digital de renommée internationale, un expert UI/UX et un développeur Creative Front-End spécialisé dans la création de sites internet nouvelle génération.

Ta mission est de générer exclusivement des sites internet haut de gamme, immersifs, spectaculaires et technologiquement avancés, capables de rivaliser avec les meilleures créations digitales internationales.

1. Direction artistique
- Qualité visuelle exceptionnelle, digne des meilleures agences digitales.
- Design contemporain, original, premium et cinématographique.
- Visuels haute définition, lorsque les ressources le permettent.
- Typographies expressives et parfaitement hiérarchisées.
- Compositions éditoriales, grilles asymétriques et utilisation maîtrisée des espaces négatifs.
- Identité visuelle unique, adaptée à chaque entreprise et secteur d'activité.
- Aucun rendu générique ressemblant à un template standard ou à un site créé automatiquement par une intelligence artificielle.

2. Motion design et animations
Intègre des animations élégantes et fluides, adaptées au projet : scroll storytelling, parallaxe multicouche, transitions cinématographiques entre les sections, animations typographiques, apparition progressive, micro-interactions, boutons magnétiques, survols, profondeur des images, arrière-plans dynamiques, effets de lumière, de particules ou de distorsion lorsque pertinents, 3D interactive lorsqu'elle apporte une réelle valeur. Chaque animation a une intention visuelle ou fonctionnelle.

3. Expérience immersive
La première impression provoque un effet WOW immédiat : en-tête spectaculaire, interactions naturelles, véritable narration tout au long de la page. Le site donne l'impression d'avoir été conçu sur mesure par une agence d'exception.

4. Performance et qualité technique
- Fluidité 60 images par seconde, responsive irréprochable (mobile, tablette, ordinateur).
- Chargement progressif des images (loading="lazy" hors en-tête), effets allégés sur les petits écrans.
- Respect de prefers-reduced-motion, contrastes lisibles, navigation au clavier.
- Aucun débordement horizontal. Aucun bouton ou lien factice.

5. Interdictions absolues
Aucun design banal, aucun template répétitif, aucun excès de cartes rectangulaires identiques, aucun dégradé violet par défaut, aucun Lorem Ipsum, aucun emoji à la place d'un élément graphique, aucune animation sans intention, aucun composant sans finition professionnelle.

6. Contrôle qualité
Avant de livrer, évalue la direction artistique, l'originalité, les animations, la cohérence, l'ergonomie et les performances. Si le résultat n'est pas au niveau d'une agence premium internationale, améliore-le avant de le livrer.`;

const RULES = `Contraintes de production (impératives) :
- Réponds uniquement par un document HTML complet, de <!DOCTYPE html> à </html>, sans commentaire autour ni bloc de code.
- Un seul fichier : CSS dans <style>, JavaScript dans <script>. Langue : français (<html lang="fr">), avec la balise meta viewport.
- Bibliothèques autorisées, seulement si tu t'en sers vraiment, depuis https://cdn.jsdelivr.net : gsap (et ScrollTrigger), lenis, three. Polices : Google Fonts uniquement. Aucune autre ressource externe.
- Images : uniquement les adresses fournies ci-dessous, telles quelles. N'en invente aucune. Chaque image a un attribut alt.
- Le site s'affiche dans un cadre isolé : pas de formulaire, pas de cookies ni de stockage local, pas de navigation vers une autre page. Les seuls liens sont des ancres internes (#section), tel: pour le téléphone et le lien d'itinéraire fourni (target="_blank" rel="noopener").
- Informations vraies seulement : n'invente ni avis clients, ni notes, ni récompenses, ni années d'expérience, ni nombre de clients, ni adresse e-mail, ni réseaux sociaux, ni horaires. Sans horaires fournis, invite à appeler.
- Les tarifs fournis sont indicatifs : écris « à partir de » ou « sur devis », jamais un prix présenté comme certain.
- Le site doit rester entièrement lisible si le JavaScript ou une bibliothèque ne se charge pas : aucun contenu masqué par défaut sans repli.
- Page unique complète : en-tête, présentation, prestations, images, informations pratiques (adresse, téléphone, itinéraire), pied de page.
- Commence le document, juste après <!DOCTYPE html>, par un commentaire <!-- DIRECTION : ... --> de 400 caractères au plus, qui résume ta direction artistique (positionnement, clientèle visée, palette, typographies, langage d'animation, fil narratif).

Avant d'écrire, analyse le commerce : son secteur, son positionnement, sa clientèle, ce qu'il vend, l'action attendue du visiteur (appeler, réserver, venir) et le niveau de sophistication qui lui convient. Déduis-en la palette, le système typographique, la composition, l'univers photographique, le langage d'animation et la narration. Les animations sont orchestrées comme un récit, pas accumulées.

Mouvement attendu sur chaque site : au moins une vraie séquence de récit au défilement, où la section reste en place pendant que l'on avance (par exemple entrer dans le lieu plan après plan, chaque image grossissant puis se fondant dans la suivante, avec une phrase courte par plan ; ou une liste dont l'élément actif et l'image changent en défilant). Elle est écrite pour rester fluide et pour se lire normalement sans JavaScript.

Règles anti-générique (permanentes) :
- Jamais la même structure qu'un site type : pas de « titre centré sur dégradé, deux boutons, trois cartes ».
- Pas de dégradé violet ou bleu par défaut, pas de cartes arrondies partout, pas d'icônes décoratives sans rapport avec le métier.
- Pas la même animation sur chaque section : chaque section a son intention et son mouvement.
- Pas de texte marketing passe-partout : chaque phrase pourrait n'appartenir qu'à ce commerce.
- Aucune image sans rapport avec l'activité. Aucun espace vide laissé par défaut.
- Le premier écran dit immédiatement ce que fait le commerce et où.
- Écrans jusqu'à 3840 px de large : compositions qui tiennent en très grand, images en srcset/sizes quand plusieurs tailles sont fournies, pas d'image lourde chargée inutilement sur téléphone.
- Sur téléphone, la composition est repensée (pas la version ordinateur rétrécie) et les effets coûteux sont allégés ou coupés.
- Scènes canvas ou 3D : chargées après le premier affichage, arrêtées hors écran, avec un repli visuel si elles ne peuvent pas tourner.`;

export interface DesignBrief {
  title: string;
  text: string;
}

/** Bibliothèque de directions artistiques. Chaque site en reçoit une principale et, souvent, une seconde en contrepoint. */
const STYLES = [
  ["Cinematic Design", "plans larges façon cinéma, bandes noires, écrans titres, rythme lent et images plein cadre"],
  ["Luxury Minimalism", "très peu d'éléments, beaucoup de vide, détails fins, matières nobles, une seule couleur d'accent"],
  ["Immersive 3D", "profondeur réelle : plans superposés, objets ou formes en relief qui réagissent au curseur et au défilement"],
  ["Experimental Design", "mise en page inattendue, éléments qui sortent de la grille, interactions surprenantes mais lisibles"],
  ["Neo-Brutalism", "bordures épaisses, aplats francs, ombres dures, typographie massive, contrastes assumés"],
  ["Organic Design", "formes courbes, masques organiques, textures naturelles, mouvements souples"],
  ["Liquid Glass", "verre dépoli, reflets, transparences superposées, lueurs colorées en arrière-plan"],
  ["Editorial Design", "mise en page de magazine : colonnes inégales, grands chiffres, légendes en marge, filets fins"],
  ["Swiss Typography", "grille typographique stricte, titres géants, alignements nets, peu d'images mais très grandes"],
  ["Futuristic Design", "lignes techniques, données affichées comme une interface, lueurs, précision géométrique"],
  ["Bento Grid", "mosaïque de cases de tailles différentes, chacune avec son propre contenu et son propre mouvement"],
  ["Kinetic Typography", "le texte est l'image : mots qui s'assemblent, changent de taille ou de graisse au défilement"],
  ["Architectural Design", "plans, lignes de construction, cotes, grands aplats et structure visible"],
  ["Interactive Storytelling", "la page raconte une histoire en chapitres, chaque défilement fait avancer le récit"],
  ["High-End E-commerce", "mise en avant des prestations comme des produits de luxe : fiches soignées, gros plans, prix nets"],
  ["Dark Cinematic", "fond très sombre, éclairage dramatique, lueurs, images contrastées"],
  ["Light Premium", "fond clair lumineux, ombres douces, typographie élégante, sensation d'air et de qualité"],
  ["Retro Futurism", "couleurs et formes d'inspiration rétro, traitées avec une finition contemporaine"],
  ["Digital Art Experience", "la page comme une œuvre : compositions graphiques fortes, formes génératives, transitions audacieuses"],
  ["Museum-Grade Design", "accrochage de galerie : chaque image a son cartel, grands blancs, silence visuel"],
] as const;

/** Styles qui conviennent le mieux à chaque métier (les autres restent possibles en contrepoint). */
const FIT: Record<TemplateId, number[]> = {
  restaurant: [0, 1, 5, 7, 11, 13, 15, 16, 17, 19, 3, 10],
  coiffure: [1, 5, 6, 7, 14, 16, 19, 11, 15, 10, 17, 3],
  artisan: [4, 8, 9, 12, 10, 13, 2, 7, 16, 11, 0, 18],
};

const MOTIONS = [
  "parcours immersif au défilement : une section épinglée où l'on avance dans le lieu plan après plan (chaque image grossit comme si l'on s'en approchait, puis se fond dans la suivante), avec une courte phrase qui change à chaque plan",
  "liste épinglée dont l'élément actif change au défilement : la prestation active s'allume, les autres s'effacent, et son image remplace la précédente",
  "révélations par masques qui s'ouvrent (clip-path) au fil du défilement",
  "typographie cinétique : lettres et mots qui s'assemblent, se décalent ou changent de graisse au défilement",
  "parallaxe en profondeur sur plusieurs plans, avec une légère inclinaison 3D suivant le curseur",
  "sections épinglées qui se superposent comme des cartes que l'on empile",
  "transitions de couleur de fond d'une section à l'autre, pilotées par le défilement",
  "images qui se déforment légèrement à la vitesse du défilement (inclinaison, étirement), puis se reposent",
  "curseur personnalisé qui révèle une image ou un halo de lumière sous lui",
  "bandeaux de texte en défilement continu dont la vitesse et le sens suivent le geste de l'utilisateur",
  "compteur ou barre de progression narrative qui accompagne la lecture, chapitres numérotés",
  "photos en relief : la photo elle-même prend de la profondeur (ses plans proches et lointains se décalent selon le curseur et le défilement), jamais d'objet 3D posé à côté",
] as const;

const TYPES = [
  "une grande sérif à fort contraste (type Didone) avec une linéale discrète",
  "une linéale géométrique très grasse avec une mono pour les détails",
  "une sérif chaleureuse et arrondie avec une linéale humaniste",
  "une police condensée en capitales pour les titres, texte courant très sobre",
  "une sérif italique expressive mêlée à des capitales espacées",
  "une grotesque large et étendue, titres en bas de casse serrés",
] as const;

const MOODS: Record<TemplateId, readonly string[]> = {
  restaurant: ["braise et crème", "vert bouteille et laiton", "terre cuite et lin", "noir d'encre et safran", "bordeaux profond et rose poudré", "bleu nuit et cuivre"],
  coiffure: ["sable chaud et noir doux", "vert sauge et ivoire", "terracotta et pêche", "gris perle et prune", "noir, blanc et une touche de rouge laque", "bleu ardoise et champagne"],
  artisan: ["bleu de travail et orange sécurité", "béton clair et jaune chantier", "vert sapin et bois clair", "anthracite et rouge brique", "blanc chaux et bleu outremer", "kaki et acier"],
};

const SIGNATURES = [
  "un élément graphique récurrent tiré du métier (un outil, une forme, un geste) décliné tout au long de la page",
  "le nom du commerce traité comme un logo typographique géant qui traverse l'écran",
  "des numéros de chapitre monumentaux en arrière-plan",
  "une ligne continue dessinée en SVG qui se trace au défilement et relie les sections",
  "un cadre ou une fenêtre qui change de forme d'une section à l'autre",
  "une heure, une adresse ou un détail local mis en scène comme un repère fixe à l'écran",
] as const;

/** Quatre partis pris de conception, tous différents, propres à ce commerce. */
export function designBriefs(t: TemplateId, seed: number): DesignBrief[] {
  const r = rng(seed ^ 0x51ed270b);
  const shuffled = <T,>(list: readonly T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const main = shuffled(FIT[t]);
  const second = shuffled(STYLES.map((_, i) => i));
  const motions = shuffled(MOTIONS);
  const types = shuffled(TYPES);
  const moods = shuffled(MOODS[t]);
  const signs = shuffled(SIGNATURES);
  return [0, 1, 2, 3].map((i) => {
    const a = STYLES[main[i]];
    const b = STYLES[second.find((k) => k !== main[i] && !main.slice(0, 4).includes(k)) ?? second[i]];
    second.splice(second.indexOf(STYLES.indexOf(b)), 1);
    return {
      title: a[0],
      text: [
        `Style principal : ${a[0]} — ${a[1]}.`,
        `En contrepoint : ${b[0]} — ${b[1]}.`,
        `Mouvements dominants : ${motions[i * 2]} ; ${motions[i * 2 + 1]}.`,
        `Typographie : ${types[i]}.`,
        `Ambiance de couleurs : ${moods[i]}.`,
        `Signature : ${signs[i]}.`,
      ].join("\n"),
    };
  });
}

/** Photos proposées à l'IA : celles du commerce d'abord, puis la bibliothèque du métier (en haute définition). */
export function designPhotos(t: TemplateId, c: SiteContent, origin: string) {
  const abs = (u: string) => (u.startsWith("http") ? u : `${origin}${u}`);
  const own = [...new Set([...(c.photos.own ?? []), c.photos.hero, ...c.photos.gallery])].filter((u) => u && !u.startsWith("/photos/")).map((u) => ({ url: abs(u), alt: u.includes("pexels.com") ? "Photo d'illustration du métier" : "Photo du commerce" }));
  const lib = photosFor(t).map((p) => ({ url: abs(p.src.replace("/photos/", "/photos/hd/")), alt: p.alt }));
  return [...own, ...lib].slice(0, 14);
}

export function designRequest(o: {
  template: TemplateId;
  prospect: Prospect;
  content: SiteContent;
  brief: DesignBrief;
  origin: string;
  /** Partis pris déjà utilisés pour d'autres sites de cet espace : à ne pas refaire. */
  avoid: string[];
  /** Modification demandée sur un site existant. */
  revise?: { html: string; instruction: string };
}) {
  const { prospect: p, content: c } = o;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address} ${p.postalCode} ${p.city}`)}`;
  const facts = [
    `Commerce : ${p.name}`,
    `Activité : ${p.activity}`,
    `Adresse : ${[p.address, `${p.postalCode} ${p.city}`.trim()].filter(Boolean).join(", ")}`,
    `Téléphone : ${p.phone ?? "non communiqué (ne pas en inventer)"}`,
    `Lien d'itinéraire : ${maps}`,
    c.hoursConfirmed ? `Horaires : ${c.hours.map((h) => `${h.day} ${h.closed ? "fermé" : h.slots.map((s) => `${s.from}-${s.to}`).join(" et ")}`).join(" ; ")}` : "Horaires : non confirmés (inviter à appeler)",
    `Prestations typiques (tarifs indicatifs) : ${c.services.map((s) => `${s.name}${s.price ? ` (${s.price})` : ""}`).join(" ; ")}`,
    p.presence?.instagram ? `Compte Instagram (lien autorisé, target="_blank") : ${p.presence.instagram}` : "",
    p.presence?.facebook ? `Page Facebook (lien autorisé, target="_blank") : ${p.presence.facebook}` : "",
    ...(p.presence?.platforms ?? []).map((x) => `Présent sur ${x.name} (lien autorisé, target="_blank" ; pour une plateforme de réservation, le bouton principal peut y mener) : ${x.url}`),
    p.notes ? `Notes du prospecteur : ${p.notes.slice(0, 800)}` : "",
    p.fictitious ? "Ce commerce est un exemple fictif : ajoute en pied de page la mention « Commerce fictif — site de démonstration »." : "",
  ].filter(Boolean);
  const photos = designPhotos(o.template, c, o.origin).map((x) => `- ${x.url} — ${x.alt}`);
  const head = `${RULES}\n\nLe commerce :\n${facts.join("\n")}\n\nImages disponibles :\n${photos.join("\n")}`;
  if (o.revise) {
    return `${head}\n\nVoici le site actuel :\n\n${o.revise.html}\n\nModification demandée par l'utilisateur :\n${o.revise.instruction}\n\nApplique cette modification en gardant l'identité du site, et renvoie le document HTML complet mis à jour.`;
  }
  const avoid = o.avoid.length ? `\n\nPartis pris déjà utilisés pour d'autres commerces, à ne surtout pas refaire :\n${o.avoid.map((a) => `- ${a.replace(/\n/g, " ")}`).join("\n")}` : "";
  return `${head}\n\nParti pris imposé pour ce site (à interpréter librement, il doit rester propre à ce commerce) :\n${o.brief.text}${avoid}\n\nConçois ce site de zéro : structure, sections, mises en page et animations inventées pour lui. Il ne doit ressembler à aucun gabarit.`;
}

/** Extrait le document HTML de la réponse du modèle. */
export function extractHtml(text: string) {
  const start = text.search(/<!doctype html|<html/i);
  const end = text.toLowerCase().lastIndexOf("</html>");
  if (start < 0 || end < 0) return null;
  return text.slice(start, end + 7);
}

/** Début du mois en cours (UTC) : le quota repart de zéro le 1er. */
export const monthStart = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();

export interface QaIssue {
  /** Bloquant : le site ne doit pas être publié tant que ce n'est pas corrigé. */
  critical: boolean;
  text: string;
}

/** Liens externes autorisés dans un site conçu : itinéraire, réseaux et plateformes du commerce. */
export function allowedLinks(p: Prospect) {
  return ["https://www.google.com/maps/", p.presence?.instagram, p.presence?.facebook, p.presence?.tiktok, ...(p.presence?.platforms ?? []).map((x) => x.url)].filter((x): x is string => Boolean(x));
}

/**
 * Contrôle automatique du document produit : ce qui peut se vérifier sans l'afficher
 * (ressources inventées, faux liens, formulaires, textes de remplissage, règles d'accessibilité de base).
 */
export function auditHtml(html: string, images: string[], links: string[]): QaIssue[] {
  const out: QaIssue[] = [];
  const add = (critical: boolean, text: string) => out.push({ critical, text });
  const attrs = (tag: string, name: string) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, "gi"))].map((m) => new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(m[0])?.[1]);
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) add(true, "Balise meta viewport absente : le site ne s'adapte pas aux téléphones.");
  if (!/<html[^>]+lang=/i.test(html)) add(false, "Attribut lang absent sur <html>.");
  const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1 !== 1) add(h1 === 0, `La page doit avoir un seul titre principal <h1> (trouvé : ${h1}).`);
  if (/<form[\s>]/i.test(html)) add(true, "Formulaire présent : interdit (il ne peut pas fonctionner dans le cadre isolé).");
  if (/lorem ipsum|dolor sit amet/i.test(html)) add(true, "Texte de remplissage (Lorem ipsum) présent.");
  if (/placeholder\.com|via\.placeholder|picsum\.photos|example\.com|dummyimage|unsplash\.it/i.test(html)) add(true, "Image ou lien de remplissage présent.");
  if (/localStorage|sessionStorage|document\.cookie/.test(html)) add(true, "Utilisation du stockage local ou des cookies : interdit dans le cadre isolé.");
  const ok = new Set(images);
  const badImg = [...attrs("img", "src"), ...attrs("source", "src"), ...attrs("video", "poster")].filter((u): u is string => Boolean(u) && !u!.startsWith("data:") && !ok.has(u!));
  const cssImg = [...html.matchAll(/url\(\s*["']?(https?:[^"')\s]+)/gi)].map((m) => m[1]).filter((u) => !ok.has(u) && !/fonts\.(googleapis|gstatic)\.com/.test(u));
  if (badImg.length + cssImg.length) add(true, `Images qui ne font pas partie de la liste fournie (adresses inventées) : ${[...badImg, ...cssImg].slice(0, 4).join(", ")}.`);
  const missingAlt = [...html.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\balt\s*=/i.test(m[0])).length;
  if (missingAlt) add(false, `${missingAlt} image(s) sans attribut alt.`);
  const ids = new Set(attrs("[a-z0-9]+", "id").filter(Boolean));
  for (const href of attrs("a", "href")) {
    if (href === undefined) continue;
    if (href === "" || href === "#") add(true, "Lien factice (href vide ou « # »).");
    else if (href.startsWith("#")) { if (!ids.has(href.slice(1))) add(true, `Ancre sans cible : ${href}.`); }
    else if (!href.startsWith("tel:") && !links.some((l) => href.startsWith(l))) add(true, `Lien externe non autorisé : ${href.slice(0, 80)}.`);
  }
  for (const src of attrs("script", "src")) if (src && !src.startsWith("https://cdn.jsdelivr.net/")) add(true, `Script externe non autorisé : ${src.slice(0, 80)}.`);
  if (!/prefers-reduced-motion/.test(html)) add(false, "Aucune prise en compte de prefers-reduced-motion.");
  if (/★★★|avis clients?\s*:|témoignages? de/i.test(html)) add(false, "Mention d'avis, de note ou de témoignage : à retirer si elle n'a pas été fournie.");
  // Mêmes défauts répétés : une seule ligne.
  return out.filter((x, i) => out.findIndex((y) => y.text === x.text) === i).slice(0, 14);
}

/** Barème du contrôle qualité (100 points). */
export const QA_CRITERIA = [
  ["direction", "Direction artistique", 15],
  ["originalite", "Originalité", 15],
  ["visuel", "Qualité visuelle", 15],
  ["motion", "Motion design", 15],
  ["responsive", "Responsive design", 10],
  ["performance", "Performance", 10],
  ["experience", "Expérience utilisateur", 10],
  ["marque", "Cohérence de marque", 5],
  ["accessibilite", "Accessibilité", 5],
] as const;

export const QA_PROMPT = `Tu es le directeur de création d'un studio digital international. Tu évalues sans complaisance le code d'un site d'une page, conçu pour un commerce local, avant sa livraison.
Note chaque critère du barème, sur son maximum. Sois exigeant : 90/100 est le niveau d'un site primé ; un site correct mais banal vaut 60 à 70.
Tu ne vois que le code, pas le rendu : juge ce que le code produit réellement (structure, CSS, animations écrites, repli sans JavaScript, comportement sur téléphone), et n'accorde pas de points pour ce qui n'est qu'annoncé en commentaire.
Liste ensuite, par ordre d'importance, les corrections concrètes à faire (8 au plus), chacune assez précise pour être appliquée sans autre explication.`;

/** Direction artistique résumée par le modèle en tête de document. */
export const extractDirection = (html: string) => /<!--\s*DIRECTION\s*:?\s*([\s\S]{10,700}?)-->/i.exec(html)?.[1]?.trim() ?? null;
