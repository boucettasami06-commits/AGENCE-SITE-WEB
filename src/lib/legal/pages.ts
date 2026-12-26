/**
 * Pages légales : confidentialité, cookies, mentions légales.
 * Rédigées d'après le fonctionnement réel de Websolt (données, prestataires, cookies relevés dans le code).
 * À faire valider par un juriste (droit français, suisse et européen) avant l'ouverture des abonnements.
 */
export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
}

/** Tant que la relecture juridique n'est pas faite, les pages l'indiquent et ne sont pas indexées. */
export const LEGAL_DRAFT = true;
export const LEGAL_VERSION = "2026-12-21";

/** Identité de l'éditeur, renseignée dans les variables d'environnement (rien n'est inventé ici). */
export function publisher() {
  const v = (k: string) => process.env[k]?.trim() || null;
  return {
    name: v("LEGAL_EDITEUR"),
    form: v("LEGAL_FORME"),
    address: v("LEGAL_ADRESSE"),
    registration: v("LEGAL_IMMATRICULATION"),
    vat: v("LEGAL_TVA"),
    director: v("LEGAL_DIRECTEUR"),
    contact: v("CONTACT_EMAIL"),
  };
}

export const PRIVACY: LegalSection[] = [
  {
    id: "responsable",
    title: "Qui est responsable de vos données",
    paragraphs: [
      "Le responsable du traitement est l'éditeur de Websolt, dont l'identité et les coordonnées figurent dans les mentions légales.",
      "Pour les informations que vous enregistrez sur vos propres prospects et clients (notes, devis, factures, sites), vous agissez vous-même comme responsable de traitement ; Websolt les héberge pour votre compte.",
    ],
  },
  {
    id: "donnees",
    title: "Les données traitées",
    paragraphs: [
      "Votre compte : adresse e-mail et identifiant de connexion (y compris lorsque vous vous connectez avec Google). Un espace de démo peut être ouvert sans inscription : il est alors lié à une session anonyme.",
      "Votre espace de travail : les commerces que vous enregistrez, vos notes, appels, rappels et objectifs, vos devis et factures et les coordonnées de vos clients qu'ils contiennent, les sites que vous créez et les photos que vous importez.",
      "Les informations sur les commerces proviennent de sources publiques : recherche Google (Places API), OpenStreetMap, registre des entreprises (recherche-entreprises.api.gouv.fr), et la page d'accueil publique du site d'un commerce lorsque vous en indiquez l'adresse. Websolt n'utilise ni Pages Jaunes, ni Instagram, ni l'extraction automatisée des pages de résultats Google.",
      "Données techniques : cookies et stockage local strictement nécessaires au fonctionnement (voir la page Cookies). Websolt n'utilise pas d'outil de mesure d'audience ni de publicité.",
    ],
  },
  {
    id: "finalites",
    title: "Pourquoi ces données sont utilisées",
    paragraphs: [
      "Fournir le service que vous utilisez (recherche de commerces, création de sites, suivi commercial, devis et factures) : exécution du contrat.",
      "Sécuriser le service et prévenir les abus : intérêt légitime.",
      "Respecter les obligations légales, notamment comptables lorsque les abonnements seront ouverts.",
    ],
  },
  {
    id: "prospection",
    title: "Les commerces que vous prospectez",
    paragraphs: [
      "Les fiches de commerces contiennent des informations professionnelles publiées par les commerces eux-mêmes ou par des registres publics. Si vous les contactez, vous le faites en votre nom : respectez le droit de la prospection entre professionnels, indiquez qui vous êtes et tenez compte de toute demande d'opposition.",
      "Un commerce qui ne souhaite plus figurer dans l'espace d'un utilisateur peut le lui demander directement ; l'utilisateur peut supprimer la fiche à tout moment.",
    ],
  },
  {
    id: "prestataires",
    title: "Prestataires et destinataires",
    paragraphs: [
      "Supabase (base de données, authentification, stockage des photos importées) et Vercel (hébergement de l'application et des sites publiés).",
      "Google (recherche de commerces via Places API, connexion avec Google), OpenStreetMap et Nominatim (cartes et adresses), l'API publique du registre des entreprises, Pexels (banque d'images).",
      "Anthropic, uniquement lorsque la composition automatique d'une mise en page est activée et utilisée : les informations du commerce concerné lui sont alors transmises pour composer la page.",
      "Whop, prestataire de paiement, lorsque les abonnements seront ouverts. Websolt ne voit ni ne conserve vos données de carte bancaire.",
      "Certains de ces prestataires sont établis hors de l'Union européenne et de la Suisse ; les transferts reposent sur les garanties contractuelles qu'ils proposent.",
    ],
  },
  {
    id: "conservation",
    title: "Durée de conservation",
    paragraphs: [
      "Vos données sont conservées tant que votre compte existe. Vous pouvez supprimer votre compte à tout moment depuis « Mon compte et mon entreprise » : le compte et toutes les données de l'espace sont effacés immédiatement, photos importées comprises.",
      "Un espace de démo ouvert sans inscription est effacé automatiquement après 30 jours sans utilisation (aucune connexion ni modification).",
      "Vos devis et factures vous appartiennent : exportez vos données avant de supprimer votre compte (« Mon compte et mon entreprise », puis « Exporter mes données »), vous devez les conserver pour votre propre comptabilité.",
    ],
  },
  {
    id: "droits",
    title: "Vos droits",
    paragraphs: [
      "Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition. La plupart s'exercent directement dans l'application (modifier ou supprimer une fiche, exporter vos données en CSV ou JSON, supprimer le compte) ; pour les autres, écrivez à l'adresse de contact indiquée dans les mentions légales.",
      "Vous pouvez introduire une réclamation auprès de la CNIL (France) ou du Préposé fédéral à la protection des données et à la transparence (Suisse).",
    ],
  },
  {
    id: "securite",
    title: "Sécurité",
    paragraphs: [
      "Les échanges sont chiffrés (https). Chaque espace n'est accessible qu'à son titulaire et, le cas échéant, aux membres de son équipe : ce cloisonnement est appliqué par la base de données elle-même.",
    ],
  },
];

export const COOKIES: LegalSection[] = [
  {
    id: "principe",
    title: "Ce que Websolt dépose sur votre appareil",
    paragraphs: [
      "Websolt n'utilise que des cookies et un stockage local strictement nécessaires au service. Il n'y a ni mesure d'audience, ni publicité, ni réseau social intégré : aucun consentement n'est donc demandé.",
    ],
  },
  {
    id: "liste",
    title: "La liste",
    paragraphs: [
      "Cookies de session de connexion (nom commençant par « sb- ») : vous garder connecté à votre compte ou à votre espace de démo. Supprimés à la déconnexion ou à leur expiration.",
      "Cookie « dv_demo » : retrouver un espace de démo ouvert sans inscription, lorsque l'application fonctionne sans base de données en ligne.",
      "Stockage local « dv-prospects-vue » et « dv-veille » : retenir l'affichage choisi dans la liste des prospects et vos recherches mises en veille.",
      "Stockage local « websolt:site-en-attente » : retrouver le site que vous venez de générer en attendant le choix d'une offre.",
      "Cookie « ws_parrain » : déposé uniquement si vous ouvrez un lien de parrainage, il retient le code de ce lien pendant 30 jours pour rattacher votre nouveau compte à la personne qui vous a invité, puis il est supprimé à la création du compte.",
    ],
  },
  {
    id: "controle",
    title: "Les effacer",
    paragraphs: [
      "Vous pouvez effacer ces éléments depuis les réglages de votre navigateur. Vous serez alors déconnecté et certains choix d'affichage seront oubliés.",
    ],
  },
];
