/**
 * ALINA NAILS — toutes les informations du site au même endroit.
 *
 * Règle : on ne publie que ce qui est confirmé. Un champ vide (""), une liste vide ([])
 * ou `null` masque automatiquement l'élément correspondant sur le site.
 *
 * Sources vérifiées au 15/12/2026 :
 *  - Profil Instagram public @alinanails.lsn (nom affiché, bio, catégorie) ;
 *  - Lien de réservation Salonkee transmis par la propriétaire.
 * À compléter : adresse, téléphone, horaires, tarifs et durées, avis, photos (voir README-institut.md).
 */

export type Prestation = {
  nom: string;
  description: string;
  /** Exemple : "1 h 15". Laisser "" tant que la durée n'est pas confirmée. */
  duree?: string;
  /** Exemple : "CHF 75.–" ou "dès CHF 60.–". Laisser "" tant que le tarif n'est pas confirmé. */
  prix?: string;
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

export type Horaire = { jour: string; heures: string };

export const institut = {
  nom: "Alina Nails",
  /** Activité telle qu'affichée sur Instagram. */
  activite: "Manucure russe & pédicure",
  ville: "Lausanne",
  pays: "Suisse",
  codePays: "CH",
  /** Bio Instagram reprise telle quelle : « Hygiène • Précision • Tenue ». */
  valeurs: ["Hygiène", "Précision", "Tenue"],

  promesse: "Des ongles nets, solides et soignés jusqu’à la cuticule.",
  accroche:
    "Manucure russe, pédicure et prothésie ongulaire par une styliste prothésiste diplômée, à Lausanne. Spécialiste des ongles fins, cassants ou rongés.",

  /** Logo : déposer le fichier dans /public/institut/ puis indiquer son chemin, ex. "/institut/logo.svg". */
  logo: "",

  liens: {
    instagram: "https://www.instagram.com/alinanails.lsn/",
    instagramPseudo: "@alinanails.lsn",
    reservation: "https://salonkee.ch/salon/alina-nails",
    reservationPlateforme: "Salonkee",
  },

  contact: {
    /** Format international pour le lien d'appel, ex. "+41 21 000 00 00". */
    telephone: "",
    email: "",
    adresse: {
      rue: "",
      codePostal: "",
      ville: "Lausanne",
    },
    /** Coordonnées GPS facultatives (données structurées). */
    geo: null as null | { lat: number; lng: number },
  },

  /** Laisser vide tant que les horaires ne sont pas confirmés : la réservation en ligne affiche les disponibilités. */
  horaires: [] as Horaire[],

  prestations: [
    {
      nom: "Manucure russe",
      description:
        "Soin à sec, cuticules travaillées avec précision et pose au plus près de l’ongle pour un rendu net qui dure.",
      duree: "",
      prix: "",
      signature: true,
    },
    {
      nom: "Prothésie ongulaire",
      description:
        "Renforcement ou construction sur ongles fins, cassants ou rongés : une base solide, une forme harmonieuse.",
      duree: "",
      prix: "",
    },
    {
      nom: "Pédicure",
      description: "Soin des pieds et des ongles, avec la même exigence d’hygiène et de précision.",
      duree: "",
      prix: "",
    },
  ] as Prestation[],

  /** Photos réelles de l’institut. Vide : la galerie renvoie vers Instagram avec une mise en page propre. */
  photos: [] as Photo[],

  /** Avis authentiques uniquement (copiés depuis Salonkee, Google…). Vide : section masquée. */
  avis: [] as Avis[],

  /**
   * Teintes posées par le pinceau dans la scène 3D (une par cycle) et nuancier de la galerie.
   * Exemples à remplacer par les teintes réellement proposées au salon.
   */
  nuances3D: ["#c9706f", "#9e2a39", "#e2ab9a", "#6b1d2b"],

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
