import { estimatePrice, euros } from "./pricing";
import type { Prospect } from "./types";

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

// Scripts d'appel par famille de métiers (repris du CRM Fenryx).
// Variables remplacées à l'affichage : {nom} {contact} {ville} {plateforme} {metier} {appelant} {formule} {prix} {creneau}.
// Règle : aucun chiffre inventé ; les « problèmes » sont des hypothèses à faire confirmer par le commerçant.

const OBJ_COMMUNES = [
  { objection: "J'ai déjà Instagram / ma page Planity, ça me suffit.", reponse: "C'est une très bonne base, et justement on s'en sert : vos photos et vos prestations alimentent le site. La différence, c'est que le site vous appartient, apparaît quand on cherche « {metier} {ville} » sur Google et renvoie vers votre réservation actuelle. On ne remplace rien, on ajoute une vitrine à votre nom." },
  { objection: "C'est trop cher.", reponse: "Je comprends. On peut étaler le paiement, et on vous montre d'abord une maquette pour que vous jugiez sur pièce, sans engagement. Si elle ne vous parle pas, vous ne payez rien." },
  { objection: "Je n'ai pas le temps de m'en occuper.", reponse: "C'est prévu pour : on récupère ce qui est déjà en ligne (photos, tarifs, horaires) et on vous prépare tout. Il vous faut 15 minutes pour valider la maquette, c'est tout." },
  { objection: "Envoyez-moi un e-mail.", reponse: "Avec plaisir. Pour que ce soit utile, je vous envoie plutôt directement une maquette de votre site. À quelle adresse, et qui la regarde chez vous ?" },
  { objection: "Je dois en parler à mon associé / ma famille.", reponse: "Bien sûr. Le plus simple : je vous prépare la maquette, vous la regardez ensemble, et on se rappelle. Quel jour vous arrange ?" },
  { objection: "Quelqu'un de mon entourage va me le faire.", reponse: "Très bien, c'est souvent le cas. Si le projet traîne, gardez mon numéro : on peut aussi juste vous livrer la maquette pour lui servir de base." },
];

const BASE_CONCLUSION = "Je vous propose de vous préparer une maquette de votre site, sans engagement. Je vous la montre {creneau}. Ça vous va ?";

export const DEFAULT_SCRIPTS: CallScript[] = [
  {
    famille: "Beauté et bien-être",
    categories: ["Coiffeur", "Barbershop", "Institut de beauté", "Massage", "Tatouage"],
    accroche: "Bonjour, {contact} ? Ici {appelant}, je crée des sites pour les salons de la région de {ville}. J'ai vu vos réalisations sur {plateforme} : c'est du beau travail, et c'est pour ça que je vous appelle. Vous avez deux minutes ?",
    problemes: [
      "Quand un client cherche « {metier} {ville} » sur Google, il tombe sur une fiche plateforme parmi d'autres salons, pas sur une page à votre nom (à faire confirmer).",
      "Vos photos et vos tarifs sont éparpillés entre Instagram et la plateforme de réservation : un nouveau client doit chercher pour avoir une vue d'ensemble.",
      "La plateforme met en avant d'autres salons à côté du vôtre sur la même page.",
    ],
    arguments: [
      "Un site à votre nom, qui reprend vos vraies photos et votre carte de prestations, avec le bouton de réservation que vous utilisez déjà.",
      "Pensé d'abord pour le téléphone : horaires, accès, appel et réservation en un clic.",
      "On s'occupe de tout à partir de ce qui est déjà en ligne : vous validez, vous n'écrivez rien.",
    ],
    questions: [
      "Aujourd'hui, comment vos nouveaux clients vous trouvent-ils ?",
      "Vous recevez des réservations en ligne, ou surtout par téléphone ?",
      "Qu'est-ce qui distingue votre salon des autres de {ville} ?",
      "Si vous aviez un site, qu'aimeriez-vous qu'on y voie en premier ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}) : site de quelques pages (accueil, prestations et tarifs, galerie, contact), relié à votre agenda en ligne. Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Restauration et alimentaire",
    categories: ["Restaurant", "Commerce alimentaire"],
    accroche: "Bonjour, {contact} ? Ici {appelant}, je crée des sites pour les restaurants et commerces de bouche autour de {ville}. Je vous appelle en dehors du service, j'espère que je ne tombe pas mal. Vous avez deux minutes ?",
    problemes: [
      "La carte et les horaires ne sont pas faciles à trouver à jour en ligne : les clients appellent ou renoncent (à faire confirmer).",
      "Sur Google, les avis et les photos postés par d'autres donnent la première impression, pas les vôtres.",
      "Les réservations ou commandes passent par plusieurs canaux sans page centrale.",
    ],
    arguments: [
      "Une page claire avec votre carte, vos horaires et l'accès, modifiable facilement.",
      "Vos plus belles photos en premier, et un bouton réserver, appeler ou commander.",
      "On part de votre carte et de vos photos actuelles : vous n'avez rien à préparer.",
    ],
    questions: [
      "La plupart de vos clients sont des habitués ou des gens de passage ?",
      "Comment prenez-vous les réservations aujourd'hui ?",
      "Votre carte change souvent ? Qui s'en occupe ?",
      "Qu'est-ce que les clients disent de vous en premier ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}) : carte, horaires, galerie, accès, réservation ou commande. Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Vignerons",
    categories: ["Vigneron"],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites pour les caves et vignerons de la région de {ville}. Je ne veux pas vous déranger dans les vignes : vous avez deux minutes ?",
    problemes: [
      "La liste des vins et les conditions de vente directe ne sont pas regroupées en un seul endroit (à faire confirmer).",
      "Les visiteurs et amateurs qui veulent passer à la cave ne trouvent pas facilement horaires et accès.",
      "L'histoire du domaine, ce qui fait la différence, n'est racontée nulle part à votre nom.",
    ],
    arguments: [
      "Un site qui présente le domaine, les cépages et la liste des vins avec les prix de vente directe.",
      "Horaires de dégustation, accès et contact en un clic, aussi pour les groupes et événements.",
      "On reprend vos photos et votre liste actuelle : vous validez.",
    ],
    questions: [
      "Vous vendez surtout à la cave, aux restaurants ou par commande ?",
      "Vous accueillez des dégustations ou des groupes ?",
      "Quels vins aimeriez-vous mettre en avant ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}) : présentation du domaine, liste des vins, dégustation et contact, possible en deux langues. Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Artisans et services",
    categories: ["Artisan du bâtiment", "Services à domicile", "Auto & moto"],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites pour les artisans et entreprises de service autour de {ville}. Je sais que vous êtes souvent sur le terrain : vous avez deux minutes ?",
    problemes: [
      "Les clients qui cherchent un professionnel sur Google comparent des entreprises qui ont un site avec photos de chantiers (à faire confirmer).",
      "Vos réalisations ne sont visibles que sur les réseaux, mélangées au reste.",
      "Les demandes de devis arrivent par téléphone à des moments où vous ne pouvez pas répondre.",
    ],
    arguments: [
      "Un site qui montre vos réalisations, votre zone d'intervention et vos services.",
      "Un formulaire de demande de devis qui vous arrive par e-mail, avec les infos utiles.",
      "Appel et WhatsApp en un clic depuis le téléphone du client.",
    ],
    questions: [
      "Vos nouveaux chantiers viennent surtout du bouche-à-oreille ?",
      "Quels types de travaux voulez-vous plus souvent ?",
      "Jusqu'où vous déplacez-vous ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}) : services, réalisations, zone d'intervention, demande de devis. Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Commerces et boutiques",
    categories: ["Fleuriste", "Boutique", "Animaux"],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites pour les commerces indépendants de {ville}. J'ai vu votre travail en ligne et je vous appelle pour ça. Vous avez deux minutes ?",
    problemes: [
      "Les clients qui découvrent la boutique en ligne n'ont pas de page qui présente ce que vous proposez (à faire confirmer).",
      "Horaires, commandes spéciales ou prises de rendez-vous passent surtout par téléphone.",
      "Votre univers est sur Instagram, mais rien n'apparaît à votre nom sur Google.",
    ],
    arguments: [
      "Un site à votre image, avec vos produits ou prestations et vos photos.",
      "Horaires, accès et contact faciles à trouver, commande ou rendez-vous simple.",
      "On part de ce que vous publiez déjà : vous n'écrivez rien.",
    ],
    questions: [
      "Vos clients viennent surtout du quartier ou de plus loin ?",
      "Vous prenez des commandes à l'avance ?",
      "Qu'aimeriez-vous mettre en avant en premier ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}) : présentation, produits ou prestations, galerie, contact. Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Sport, photo et événementiel",
    categories: ["Sport & coaching", "Photographe & événementiel"],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites pour les indépendants de la région de {ville}. J'ai vu votre travail en ligne : vous avez deux minutes ?",
    problemes: [
      "Votre portfolio ou vos offres sont dispersés entre réseaux et messages (à faire confirmer).",
      "Les prospects demandent tous les mêmes informations (tarifs, disponibilités) par message.",
      "Rien n'apparaît à votre nom quand on vous cherche sur Google.",
    ],
    arguments: [
      "Un site portfolio ou d'offres, clair, avec vos tarifs ou formules.",
      "Un formulaire de demande qui recueille les bonnes infos avant le premier échange.",
      "On reprend vos photos et contenus existants.",
    ],
    questions: [
      "Comment vos clients vous trouvent-ils aujourd'hui ?",
      "Quelle offre voulez-vous vendre davantage ?",
      "Vous répondez à beaucoup de demandes par message ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}) : portfolio ou offres, tarifs, formulaire de demande, contact. Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Santé et soins",
    categories: ["Cabinet dentaire", "Ostéopathe", "Kinésithérapeute", "Opticien", "Pharmacie", "Vétérinaire"],
    accroche: "Bonjour, je suis bien chez {nom} ? Ici {appelant}. Je crée des sites d'information pour les cabinets et professionnels de santé autour de {ville}. Qui s'occupe de votre présence en ligne, s'il vous plaît ? Vous avez deux minutes ?",
    problemes: [
      "Les patients appellent pour des informations simples : horaires, accès, documents à apporter (à faire confirmer).",
      "La plateforme de rendez-vous donne un créneau, mais présente peu le cabinet et l'équipe.",
      "L'accès, le stationnement ou l'accueil des personnes à mobilité réduite ne sont précisés nulle part.",
    ],
    arguments: [
      "Une page sobre et factuelle : équipe, soins, horaires, accès, urgences.",
      "Le bouton de rendez-vous renvoie vers l'outil que vous utilisez déjà.",
      "Moins d'appels pour les questions pratiques, donc plus de temps à l'accueil.",
    ],
    questions: [
      "Quelles questions reviennent le plus souvent au téléphone ?",
      "Comment vos patients prennent-ils rendez-vous aujourd'hui ?",
      "Votre profession a-t-elle des règles précises sur la communication ?",
    ],
    objections: [
      { objection: "Nous n'avons pas le droit de faire de publicité.", reponse: "Vous avez raison de le signaler : les règles varient selon la profession et le pays. Je vous propose une page d'information, sans promesse ni avis de patients, et vous la validez au regard de vos règles avant toute mise en ligne." },
      { objection: "Nous avons déjà trop de patients.", reponse: "Justement, le site n'est pas là pour en amener davantage. Il répond aux questions pratiques à votre place, et peut indiquer que vous ne prenez pas de nouveaux patients." },
      ...OBJ_COMMUNES.slice(1),
    ],
    proposition: "Formule {formule} ({prix}) : présentation du cabinet, équipe, soins, horaires, accès, lien vers la prise de rendez-vous. Contenu factuel, validé par vous.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Immobilier",
    categories: ["Agence immobilière", "Gestion locative", "Conciergerie"],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites pour les agences indépendantes de la région de {ville}. Je voulais vous parler de vos demandes d'estimation. Vous avez deux minutes ?",
    problemes: [
      "Sur les portails, vos biens apparaissent à côté de ceux de vos concurrents (à faire confirmer).",
      "Un propriétaire qui veut vendre cherche d'abord à savoir à qui il confie son bien : votre équipe et votre secteur sont peu visibles.",
      "Les demandes d'estimation arrivent par plusieurs canaux.",
    ],
    arguments: [
      "Une page à votre nom qui présente l'équipe, le secteur et votre façon de travailler.",
      "Une demande d'estimation simple, avec les bonnes questions.",
      "Vos annonces restent sur vos portails : le site renvoie vers elles.",
    ],
    questions: [
      "Vous cherchez surtout des vendeurs, des acheteurs ou des bailleurs ?",
      "D'où viennent vos derniers mandats ?",
      "Qu'est-ce qui vous distingue des grands réseaux ici ?",
    ],
    objections: [
      { objection: "On est déjà sur tous les portails.", reponse: "Gardez-les, ils montrent vos biens. Le site parle de vous à ceux qui choisissent une agence, surtout les propriétaires vendeurs." },
      { objection: "Mon réseau me fournit déjà une page.", reponse: "D'accord. Vous pouvez y mettre ce que vous voulez, et elle reste à vous si vous changez de réseau ? Si oui, vous n'avez peut-être pas besoin de moi. Sinon, regardons ce qu'une page à votre nom apporterait." },
      ...OBJ_COMMUNES.slice(1),
    ],
    proposition: "Formule {formule} ({prix}) : agence, équipe, secteur, services, demande d'estimation, liens vers vos annonces.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Hébergement et tourisme",
    categories: ["Hôtel", "Chambre d'hôtes", "Gîte", "Camping"],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites pour les hébergements indépendants autour de {ville}. J'ai regardé vos photos, le lieu donne envie. Vous avez deux minutes, ou je rappelle après les départs ?",
    problemes: [
      "Les voyageurs vous trouvent sur une plateforme, puis cherchent votre nom sans trouver de page à vous (à faire confirmer).",
      "Le lieu, les alentours et votre accueil tiennent mal dans une fiche standard.",
      "Les mêmes questions reviennent : arrivée, animaux, petit-déjeuner, stationnement.",
    ],
    arguments: [
      "Une page à votre nom, avec les chambres, les alentours et l'accueil.",
      "Un contact direct, en plus des plateformes que vous gardez.",
      "Les questions pratiques répondues avant l'arrivée.",
    ],
    questions: [
      "Quelle part de vos réservations arrive en direct ?",
      "Vos clients reviennent-ils ?",
      "Quelle saison aimeriez-vous mieux remplir ?",
    ],
    objections: [
      { objection: "Les plateformes me remplissent déjà.", reponse: "Tant mieux, gardez-les. Le site sert aux clients qui reviennent et à ceux qui cherchent votre nom : ils peuvent vous contacter directement." },
      ...OBJ_COMMUNES.slice(1),
    ],
    proposition: "Formule {formule} ({prix}) : chambres, équipements, alentours, accès, questions fréquentes, contact direct. Possible en deux langues.",
    conclusion: BASE_CONCLUSION,
  },
  {
    famille: "Général",
    categories: [],
    accroche: "Bonjour, {contact} ? Ici {appelant}. Je crée des sites vitrines pour les commerces de la région de {ville}. Vous avez deux minutes ?",
    problemes: [
      "Rien n'apparaît à votre nom quand on cherche votre activité sur Google (à faire confirmer).",
      "Les informations pratiques sont éparpillées entre plusieurs plateformes.",
      "Les nouveaux clients comparent avec des concurrents qui ont un site.",
    ],
    arguments: [
      "Un site à votre nom, pensé pour le téléphone.",
      "On reprend ce qui est déjà en ligne : vous validez.",
      "Paiement possible en plusieurs fois, maquette avant tout engagement.",
    ],
    questions: [
      "Comment vos nouveaux clients vous trouvent-ils aujourd'hui ?",
      "Qu'aimeriez-vous qu'un site vous apporte ?",
    ],
    objections: OBJ_COMMUNES,
    proposition: "Formule {formule} ({prix}). Paiement possible en plusieurs fois.",
    conclusion: BASE_CONCLUSION,
  },
];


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
export function scriptFor(p: Pick<Prospect, "activity" | "trade">, scripts: CallScript[] = DEFAULT_SCRIPTS): CallScript {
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
