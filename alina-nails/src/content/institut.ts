/**
 * ALINA NAILS — toutes les informations du site au même endroit.
 *
 * Règle : on ne publie que ce qui est confirmé. Un champ vide (""), une liste vide ([])
 * ou `null` masque automatiquement l'élément correspondant sur le site.
 *
 * Sources vérifiées le 15/12/2026 :
 *  - Profil Instagram public @alinanails.lsn (nom affiché, bio, catégorie) ;
 *  - Page Salonkee de l’institut (adresse, horaires, téléphone, prestations, tarifs, durées,
 *    avis mis en avant, note globale, photos de l’institut).
 * Les tarifs et horaires changent : les mettre à jour ici en même temps que sur Salonkee.
 */

export type Groupe = "Mains" | "Pieds";

export type Prestation = {
  nom: string;
  groupe: Groupe;
  /** Ce que comprend le soin (repris de Salonkee). */
  detail?: string;
  /** Exemple : "45 min", "1 h 15". Laisser "" tant que la durée n'est pas confirmée. */
  duree?: string;
  /** Exemple : "49 CHF" ou "dès 10 CHF". Laisser "" tant que le tarif n'est pas confirmé. */
  prix?: string;
  /** Mise en avant dans les grandes cartes animées (avec `description`). */
  vedette?: boolean;
  description?: string;
  signature?: boolean;
  /** Photo illustrant le soin (chemin d’une photo de la liste `photos`), facultatif. */
  photo?: string;
};

export type Photo = {
  /** Fichier placé dans /public/institut/photos/ — garder l'original en pleine résolution. */
  src: string;
  /** Dimensions réelles du fichier en pixels. */
  largeur: number;
  hauteur: number;
  /** Texte alternatif : décrire ce que l'on voit (soin, teinte, lieu). */
  alt: string;
  /** Point d'intérêt pour les recadrages (CSS object-position), ex. "50% 35%". */
  cadrage?: string;
  /** Catégorie affichée dans la galerie. */
  categorie?: "Réalisations" | "Institut" | "Équipe";
};

export type Avis = { auteur: string; note?: number; texte: string; source?: string; date?: string };

/** `jours` : numéros de jour (0 = dimanche … 6 = samedi), `ouverture`/`fermeture` au format "HH:MM". */
export type Horaire = { libelle: string; jours: number[]; ouverture?: string; fermeture?: string };

const P = "/institut/photos";

export const institut = {
  nom: "Alina Nails",
  /** Activité telle qu'affichée sur Instagram. */
  activite: "Manucure russe & pédicure",
  ville: "Lausanne",
  pays: "Suisse",
  codePays: "CH",
  /** Bio Instagram reprise telle quelle : « Hygiène • Précision • Tenue ». */
  valeurs: ["Hygiène", "Précision", "Tenue"],

  promesse: "Des mains et des pieds nets, soignés jusqu’à la cuticule.",
  accroche:
    "Manucure russe, pédicure et renforcement des ongles naturels par une styliste prothésiste ongulaire indépendante, au cœur de Lausanne. Spécialiste des ongles fins, cassants ou rongés.",

  /** Logo : déposer le fichier dans /public/institut/ puis indiquer son chemin, ex. "/institut/logo.svg". */
  logo: "",

  liens: {
    instagram: "https://www.instagram.com/alinanails.lsn/",
    instagramPseudo: "@alinanails.lsn",
    reservation: "https://salonkee.ch/salon/alina-nails",
    reservationPlateforme: "Salonkee",
  },

  contact: {
    /** Format international pour le lien d'appel. */
    telephone: "+41 76 510 62 72",
    email: "",
    adresse: {
      rue: "Galeries Benjamin-Constant 1",
      codePostal: "1003",
      ville: "Lausanne",
    },
    /** Précision d’accès affichée sous l’adresse. */
    acces: "Beauty-Centre « Look For You », à l’étage, juste au-dessus du Café St-Pierre.",
    parkings: ["Parking souterrain de la Paix", "Parking de la Coop Caroline"],
    /** Coordonnées GPS facultatives (données structurées). */
    geo: null as null | { lat: number; lng: number },
  },

  /** Horaires affichés sur Salonkee. */
  horaires: [
    { libelle: "Lundi", jours: [1], ouverture: "11:00", fermeture: "17:00" },
    { libelle: "Mardi – Vendredi", jours: [2, 3, 4, 5], ouverture: "09:00", fermeture: "19:00" },
    { libelle: "Samedi", jours: [6], ouverture: "09:00", fermeture: "18:00" },
    { libelle: "Dimanche", jours: [0] },
  ] as Horaire[],

  /** Conditions reprises de Salonkee. */
  conditions: [
    "Annulation ou empêchement : merci de prévenir au minimum 48 h à l’avance.",
    "Paiement en espèces, ou par carte avec un supplément de 3 CHF.",
    "Les tarifs peuvent varier selon les soins additionnels ou suppléments.",
  ],

  /** Note globale Salonkee (avis vérifiés). `null` masque le bloc. */
  note: { valeur: 5, nombre: 206, source: "Salonkee", detail: "avis vérifiés" } as null | {
    valeur: number;
    nombre: number;
    source: string;
    detail: string;
  },

  prestations: [
    // ——— Beauté des mains ———
    {
      nom: "Manucure russe",
      groupe: "Mains",
      detail: "Combinée : traitement des cuticules, limage, crème, massage. Sans vernis.",
      duree: "45 min",
      prix: "49 CHF",
      vedette: true,
      signature: true,
      description:
        "Le soin signature : cuticules travaillées avec précision, limage, crème et massage, pour des mains nettes qui restent belles longtemps.",
      photo: `${P}/salon-poste-manucure.jpg`,
    },
    {
      nom: "Pose semi-permanent",
      groupe: "Mains",
      detail: "Avec manucure russe et dépose du vernis semi-permanent.",
      duree: "1 h 15",
      prix: "75 CHF",
      vedette: true,
      description: "Manucure russe et couleur posée au plus près de la cuticule, pour un rendu brillant et net pendant des semaines.",
      photo: `${P}/nuancier-teintes.jpg`,
    },
    { nom: "Dépose semi-permanent", groupe: "Mains", detail: "Avec manucure.", duree: "45 min", prix: "65 CHF" },
    { nom: "Dépose gel, capsules", groupe: "Mains", detail: "Avec manucure. Pas de dépose d’acrylique.", duree: "1 h 15", prix: "75 CHF" },
    {
      nom: "Renforcement ongles naturels",
      groupe: "Mains",
      detail: "Gainage gel ou acryl gel, avec manucure et couleur. Longueur jusqu’à 0,5 cm, sans réparation.",
      duree: "1 h 45",
      prix: "85 CHF",
    },
    {
      nom: "Remplissage au gel",
      groupe: "Mains",
      detail: "Avec manucure et couleur. Remplissage jusqu’à 4 semaines, sans réparation.",
      duree: "2 h",
      prix: "95 CHF",
    },
    {
      nom: "Restauration ongles abîmés, fins, rongés",
      groupe: "Mains",
      detail: "Couleur unie, sans French ni design. Longueur jusqu’à 0,5 cm.",
      duree: "2 h 45",
      prix: "120 CHF",
      vedette: true,
      description: "La spécialité de l’institut : redonner aux ongles fins, cassants ou rongés une base solide et une jolie forme.",
      photo: `${P}/nuancier-nail-art.jpg`,
    },
    {
      nom: "Rallongement (pose américaine)",
      groupe: "Mains",
      detail: "Avec manucure express, couleur unie ou French, poudre chromée ou cat eye. Sur ongles sains, non rongés.",
      duree: "2 h",
      prix: "100 CHF",
    },
    { nom: "Paraffine chaude", groupe: "Mains", detail: "SPA sensation mains.", duree: "15 min", prix: "20 CHF" },
    { nom: "Ongle cassé", groupe: "Mains", detail: "Réservé aux clientes fidèles.", duree: "30 min", prix: "10 CHF" },
    { nom: "French, baby boomer, poudre chromée, œil de chat", groupe: "Mains", duree: "15 min", prix: "10 CHF" },
    { nom: "Design", groupe: "Mains", detail: "Estompage, strass, bijoux, déco : 10 CHF sur 4 ongles, 20 CHF sur 10 ongles.", duree: "15 min", prix: "dès 10 CHF" },

    // ——— Beauté des pieds ———
    {
      nom: "Pédicure hygiénique",
      groupe: "Pieds",
      detail:
        "Traitement des talons et des cuticules, limage, crème, massage. Avec dépose : 100 CHF · avec pose couleur : 115 CHF · dépose + pose : 125 CHF.",
      duree: "1 h",
      prix: "85 CHF",
      vedette: true,
      description: "Talons, cuticules, limage, crème et massage : des pieds doux et soignés, avec la même exigence d’hygiène.",
      photo: `${P}/salon-fauteuil-pedicure.jpg`,
    },
    {
      nom: "Pédicure esthétique + pose semi-permanent",
      groupe: "Pieds",
      detail: "Cuticules, limage, huile et couleur. Sans traitement des talons.",
      duree: "1 h 15",
      prix: "80 CHF",
    },
    {
      nom: "Pédicure esthétique + dépose et pose",
      groupe: "Pieds",
      detail: "Cuticules, limage, huile, dépose et nouvelle couleur. Sans traitement des talons.",
      duree: "1 h 30",
      prix: "85 CHF",
    },
    {
      nom: "Pédicure esthétique + dépose",
      groupe: "Pieds",
      detail: "Cuticules, limage, huile, dépose du semi-permanent ou du gel.",
      duree: "45 min",
      prix: "65 CHF",
    },
    { nom: "Prothèse ongle", groupe: "Pieds", duree: "30 min", prix: "30 CHF" },
    { nom: "French, œil de chat, poudre chromée", groupe: "Pieds", duree: "15 min", prix: "10 CHF" },
    { nom: "Design", groupe: "Pieds", detail: "10 CHF sur 4 ongles, 20 CHF sur 10 ongles.", duree: "15 min", prix: "dès 10 CHF" },
  ] as Prestation[],

  /** Photos réelles de l’institut (page Salonkee). Vide : la galerie renvoie vers Instagram. */
  photos: [
    {
      src: `${P}/salon-poste-manucure.jpg`,
      largeur: 1430,
      hauteur: 1100,
      alt: "Le poste de manucure de l’institut : table blanche, fauteuil et étagères de produits",
      cadrage: "45% 55%",
      categorie: "Institut",
    },
    {
      src: `${P}/salon-fauteuil-pedicure.jpg`,
      largeur: 1430,
      hauteur: 1100,
      alt: "Le fauteuil de pédicure blanc et son repose-pieds, dans un espace lumineux",
      cadrage: "40% 60%",
      categorie: "Institut",
    },
    {
      src: `${P}/hygiene-sterilisation.jpg`,
      largeur: 1430,
      hauteur: 1100,
      alt: "Appareils de nettoyage et de stérilisation des instruments",
      cadrage: "50% 55%",
      categorie: "Institut",
    },
    {
      src: `${P}/soins-pieds.jpg`,
      largeur: 1430,
      hauteur: 1100,
      alt: "Crèmes, lotions et mousses professionnelles pour le soin des pieds",
      cadrage: "50% 60%",
      categorie: "Institut",
    },
    {
      src: `${P}/nuancier-teintes.jpg`,
      largeur: 1430,
      hauteur: 1100,
      alt: "Nuancier de capsules vernies : teintes unies, pailletées, effets chromés et marbrés",
      cadrage: "50% 50%",
      categorie: "Réalisations",
    },
    {
      src: `${P}/nuancier-nail-art.jpg`,
      largeur: 1430,
      hauteur: 1100,
      alt: "Nuancier de nail art : French, dégradés roses, motifs et couleurs vives",
      cadrage: "50% 50%",
      categorie: "Réalisations",
    },
  ] as Photo[],

  /** Avis authentiques mis en avant par le salon sur Salonkee. Vide : section masquée. */
  avis: [
    {
      auteur: "Isabelle",
      note: 5,
      texte: "La meilleure manucure de Lausanne ! Tellement attentionnée au détail, merci Alina.",
      source: "Salonkee",
      date: "23.10.2026",
    },
    {
      auteur: "Sira",
      note: 5,
      texte:
        "Alina donne des informations claires, explique et donne des conseils pour que la manucure dure plus et mieux. Elle était attentive et soigneuse. Un résultat très beau.",
      source: "Salonkee",
      date: "29.10.2026",
    },
    {
      auteur: "Muriel",
      note: 5,
      texte:
        "Une personne passionnée, consciencieuse et rigoureuse, qui aime profondément son métier, et cela se ressent dans la qualité de son travail.",
      source: "Salonkee",
      date: "06.12.2026",
    },
    {
      auteur: "Camille",
      note: 5,
      texte: "Manucure russe avec couleur parfaitement soignée, je recommande vivement Alina Nails !",
      source: "Salonkee",
      date: "21.10.2026",
    },
    {
      auteur: "Elena",
      note: 5,
      texte: "Vous pouvez y aller les yeux fermés ! Elle est vraiment adorable et très professionnelle.",
      source: "Salonkee",
      date: "23.10.2026",
    },
    {
      auteur: "Tatiana",
      note: 5,
      texte: "Manucure rapide, soignée et réalisée avec beaucoup de professionnalisme. Résultat impeccable. Je recommande vivement !",
      source: "Salonkee",
      date: "17.10.2026",
    },
  ] as Avis[],

  /**
   * Teintes posées par le pinceau dans la scène 3D (une par cycle) et nuancier de secours.
   * Inspirées du nuancier de l’institut ; à ajuster librement.
   */
  nuances3D: ["#b8243a", "#e7a9a1", "#7a1f35", "#c9706f"],

  /** URL publique du site, pour les balises de partage. */
  urlSite: "",
};

export type Institut = typeof institut;

/** Action principale : réservation en ligne, sinon téléphone, sinon message Instagram. */
export function actionReservation() {
  const { liens, contact } = institut;
  if (liens.reservation) return { href: liens.reservation, libelle: "Prendre rendez-vous", externe: true };
  if (contact.telephone)
    return { href: `tel:${contact.telephone.replace(/[^+\d]/g, "")}`, libelle: "Appeler pour réserver", externe: false };
  if (liens.instagram) return { href: liens.instagram, libelle: "Réserver par message", externe: true };
  return null;
}

export function adresseComplete() {
  const a = institut.contact.adresse;
  if (!a.rue) return "";
  return `${a.rue}, ${[a.codePostal, a.ville].filter(Boolean).join(" ")}`;
}

export function lienItineraire() {
  const adr = adresseComplete();
  return adr ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${institut.nom}, ${adr}`)}` : "";
}

/** Horaires au format schema.org, ex. "Tu-Fr 09:00-19:00". */
export function horairesSchema() {
  const code = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  return institut.horaires
    .filter((h) => h.ouverture && h.fermeture)
    .map((h) => {
      const j = h.jours.length > 1 ? `${code[h.jours[0]]}-${code[h.jours[h.jours.length - 1]]}` : code[h.jours[0]];
      return `${j} ${h.ouverture}-${h.fermeture}`;
    });
}
