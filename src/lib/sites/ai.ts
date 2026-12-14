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
- Page unique complète : en-tête, présentation, prestations, images, informations pratiques (adresse, téléphone, itinéraire), pied de page.`;

export interface DesignBrief {
  title: string;
  text: string;
}

const LAYOUTS = [
  ["Magazine", "mise en page de magazine : colonnes inégales, grands chiffres, légendes en marge, filets fins"],
  ["Plein cadre", "images plein écran qui se succèdent comme des plans de film, texte posé dessus avec retenue"],
  ["Affiche suisse", "grille typographique stricte, titres géants en capitales, aplats de couleur francs, très peu d'images mais très grandes"],
  ["Défilement horizontal", "une section centrale qui défile horizontalement pendant que l'on descend, comme une galerie que l'on parcourt"],
  ["Collage", "photos qui se chevauchent, légèrement tournées, papiers et étiquettes, esprit carnet d'atelier"],
  ["Écran partagé", "page coupée en deux moitiés qui défilent à des vitesses différentes, l'une fixe pendant que l'autre avance"],
  ["Brutaliste raffiné", "bordures épaisses, blocs assumés, typographie mono mêlée à une grande linéale, contrastes nets"],
  ["Minimal japonais", "beaucoup de vide, petits textes précis, une seule couleur d'accent, alignements verticaux"],
  ["Carte postale", "cadres arrondis, formes organiques, images détourées par des masques courbes, douceur générale"],
  ["Néon nocturne", "fond très sombre, lueurs colorées, verre dépoli, reflets, ambiance de nuit en ville"],
  ["Générique de film", "écrans titres successifs, lettres très espacées, apparition lente, format large façon cinéma avec bandes"],
  ["Atelier technique", "plans, cotes, lignes de construction, numérotation des étapes, esprit dessin industriel"],
] as const;

const MOTIONS = [
  "révélations par masques qui s'ouvrent (clip-path) au fil du défilement",
  "typographie cinétique : lettres et mots qui s'assemblent, se décalent ou changent de graisse au défilement",
  "parallaxe en profondeur sur plusieurs plans, avec une légère inclinaison 3D suivant le curseur",
  "sections épinglées qui se superposent comme des cartes que l'on empile",
  "transitions de couleur de fond d'une section à l'autre, pilotées par le défilement",
  "images qui se déforment légèrement à la vitesse du défilement (inclinaison, étirement), puis se reposent",
  "curseur personnalisé qui révèle une image ou un halo de lumière sous lui",
  "bandeaux de texte en défilement continu dont la vitesse et le sens suivent le geste de l'utilisateur",
  "compteur ou barre de progression narrative qui accompagne la lecture, chapitres numérotés",
  "une scène de particules ou de formes en canvas derrière l'en-tête, qui réagit au curseur",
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
  const layouts = shuffled(LAYOUTS);
  const motions = shuffled(MOTIONS);
  const types = shuffled(TYPES);
  const moods = shuffled(MOODS[t]);
  const signs = shuffled(SIGNATURES);
  return [0, 1, 2, 3].map((i) => ({
    title: layouts[i][0],
    text: [
      `Parti pris de mise en page : ${layouts[i][1]}.`,
      `Mouvements dominants : ${motions[i * 2]} ; ${motions[i * 2 + 1]}.`,
      `Typographie : ${types[i]}.`,
      `Ambiance de couleurs : ${moods[i]}.`,
      `Signature : ${signs[i]}.`,
    ].join("\n"),
  }));
}

/** Photos proposées à l'IA : celles du commerce d'abord, puis la bibliothèque du métier (en haute définition). */
export function designPhotos(t: TemplateId, c: SiteContent, origin: string) {
  const abs = (u: string) => (u.startsWith("http") ? u : `${origin}${u}`);
  const own = [c.photos.hero, ...c.photos.gallery].filter((u) => u && !u.startsWith("/photos/")).map((u) => ({ url: abs(u), alt: "Photo du commerce" }));
  const lib = photosFor(t).map((p) => ({ url: abs(p.src.replace("/photos/", "/photos/hd/")), alt: p.alt }));
  return [...own, ...lib].slice(0, 10);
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
