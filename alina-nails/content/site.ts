/**
 * ─────────────────────────────────────────────────────────────
 *  ALINA NAILS — tout le contenu du site
 * ─────────────────────────────────────────────────────────────
 *  Modifiez ce fichier pour changer un texte, un prix, un horaire
 *  ou un lien. Le site se met à jour automatiquement.
 *
 *  Prix : nombre en CHF. `from: true` affiche « dès », `plus: true`
 *  affiche « + » (supplément).
 *
 *  Pour une future version anglaise : dupliquer l’objet `site`
 *  dans `content/site.en.ts` avec la même forme (type `SiteContent`).
 */

export type Price = {
  label: string;
  detail?: string;
  price: number;
  from?: boolean;
  plus?: boolean;
};

export type DayHours = {
  /** 0 = dimanche … 6 = samedi (comme Date.getDay()) */
  day: number;
  label: string;
  /** null = fermé. Heures au format "HH:MM", heure de Zurich. */
  open: string | null;
  close: string | null;
};

export type Img = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Cadrage (CSS object-position) — garde les mains au centre sur mobile */
  position?: string;
};

export const site = {
  locale: "fr-CH",
  lang: "fr",
  /**
   * Adresse publique du site (SEO, Open Graph, Schema.org). Ordre :
   * NEXT_PUBLIC_SITE_URL si définie, sinon le domaine de production Vercel
   * (le domaine personnalisé dès qu’il est branché), sinon localhost.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),

  brand: {
    name: "Alina Nails",
    monogram: "AN",
    tagline: "Manucure russe & soin de l’ongle naturel à Lausanne",
    founder: "Alina",
    role: "Styliste et prothésiste ongulaire indépendante",
    venue: "Look For You",
  },

  seo: {
    title: "Alina Nails — Manucure russe & prothésiste ongulaire à Lausanne",
    description:
      "Manucure russe, semi-permanent, gel, nail art et pédicure à Lausanne. Alina Nails, prothésiste ongulaire au centre Look For You. Note de 5/5 sur Salonkee.",
    keywords: [
      "manucure russe Lausanne",
      "prothésiste ongulaire Lausanne",
      "nail art Lausanne",
      "pose gel Lausanne",
      "pédicure Lausanne",
      "renforcement ongle naturel Lausanne",
      "semi-permanent Lausanne",
      "onglerie Lausanne",
    ],
  },

  contact: {
    phone: "+41 76 510 62 72",
    phoneHref: "tel:+41765106272",
    instagram: "https://www.instagram.com/alinanails.lsn",
    instagramHandle: "@alinanails.lsn",
    booking: "https://salonkee.ch/salon/alina-nails",
    giftCard: "https://salonkee.ch/salon/alina-nails/gift-card",
    reviews: "https://salonkee.ch/salon/alina-nails",
  },

  address: {
    street: "Galeries Benjamin-Constant 1",
    postalCode: "1003",
    city: "Lausanne",
    country: "CH",
    region: "Vaud",
    hint: "À l’étage, au-dessus du Café St-Pierre",
    mapsQuery: "Galeries Benjamin-Constant 1, 1003 Lausanne",
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=Galeries+Benjamin-Constant+1%2C+1003+Lausanne",
  },

  parkings: [
    { name: "Parking De la Paix", detail: "Souterrain" },
    { name: "Parking Coop Caroline", detail: "À proximité" },
  ],

  hours: [
    { day: 1, label: "Lundi", open: "11:00", close: "17:00" },
    { day: 2, label: "Mardi", open: "09:00", close: "19:00" },
    { day: 3, label: "Mercredi", open: "09:00", close: "19:00" },
    { day: 4, label: "Jeudi", open: "09:00", close: "19:00" },
    { day: 5, label: "Vendredi", open: "09:00", close: "19:00" },
    { day: 6, label: "Samedi", open: "09:00", close: "18:00" },
    { day: 0, label: "Dimanche", open: null, close: null },
  ] satisfies DayHours[],
  timeZone: "Europe/Zurich",

  rating: { value: 5, count: 206, source: "Salonkee" },

  /** Mots-clés qui reviennent dans les avis — défilent dans le bandeau. */
  reviewKeywords: [
    "Souci du détail",
    "Accueil chaleureux",
    "Tenue impeccable",
    "Manucure russe parfaite",
    "Conseils précieux",
    "Professionnelle",
    "Service rapide",
    "Résultat naturel",
  ],

  /** Ce que les clientes soulignent (synthèse des avis, non nominative). */
  reviewHighlights: [
    { title: "La manucure russe", text: "Une précision saluée avis après avis : cuticules nettes, pose fine, tenue durable." },
    { title: "Le détail", text: "Chaque ongle est travaillé comme une pièce unique, jusqu’au dernier millimètre." },
    { title: "L’accueil", text: "Une atmosphère chaleureuse et professionnelle, où l’on prend le temps de vous écouter." },
    { title: "Les conseils", text: "Des gestes simples, transmis à chaque rendez-vous, pour faire durer la manucure." },
  ],

  nav: [
    { href: "#alina", label: "Alina" },
    { href: "#signature", label: "Signature" },
    { href: "#tarifs", label: "Tarifs" },
    { href: "#galerie", label: "Galerie" },
    { href: "#infos", label: "Infos" },
  ],

  hero: {
    eyebrow: "Prothésiste ongulaire · Lausanne",
    titleLines: ["L’art de la", "manucure", "russe"],
    /** Index des lignes affichées en italique */
    italicLines: [1],
    intro:
      "Des ongles naturels, sains et sublimés. Une manucure d’une précision rare, au cœur de Lausanne.",
    ctaPrimary: "Prendre rendez-vous",
    ctaSecondary: "Carte cadeau",
    /** Photo de fond plein écran (Pexels, 3840 px). `position` garde les mains visibles sur mobile. */
    image: {
      src: "/images/pexels/hero-4k.jpg",
      alt: "Mains aux ongles nude posées sur un drap blanc",
      width: 3840,
      height: 2560,
      position: "60% 55%",
    } satisfies Img,
  },

  about: {
    eyebrow: "La fondatrice",
    title: ["Alina,", "la précision", "comme signature"],
    paragraphs: [
      "Styliste et prothésiste ongulaire indépendante, Alina a fait de la manucure russe son terrain d’excellence. Installée au centre de beauté Look For You, au cœur de Lausanne, elle reçoit ses clientes dans un espace calme, lumineux, pensé pour la détente.",
      "Sa philosophie tient en peu de mots : respecter l’ongle naturel, le renforcer plutôt que l’abîmer, et travailler chaque détail avec la plus grande exactitude. Le résultat se voit — et surtout, il dure.",
    ],
    values: [
      { k: "01", title: "Ongles sains", text: "Renforcer l’ongle naturel, jamais le fragiliser." },
      { k: "02", title: "Précision", text: "Un travail millimétré, du soin des cuticules à la finition." },
      { k: "03", title: "Durabilité", text: "Des poses qui tiennent, et des conseils pour les faire durer." },
    ],
    /**
     * Photo du salon en attendant le portrait d’Alina.
     * Quand le portrait est prêt : src "/images/alina-portrait.jpg",
     * alt "Portrait d’Alina, prothésiste ongulaire à Lausanne", 1600 × 2000.
     */
    image: {
      src: "/images/hero.jpg",
      alt: "Le salon Alina Nails au centre de beauté Look For You, Lausanne",
      width: 1785,
      height: 1050,
      position: "50% 55%",
    } satisfies Img,
    imageCaption: "Le salon · Look For You",
    detailImage: {
      src: "/images/pexels/produit.jpg",
      alt: "Flacons de vernis rose poudré et blanc",
      width: 3072,
      height: 4608,
      position: "50% 62%",
    } satisfies Img,
  },

  signature: {
    eyebrow: "Signature",
    title: "La manucure russe",
    intro:
      "Une technique à sec, minutieuse, qui libère l’ongle jusqu’à sa base. Le vernis épouse parfaitement la cuticule : la repousse se voit moins, la manucure dure plus longtemps.",
    steps: [
      {
        k: "01",
        title: "Préparation",
        text: "Diagnostic de l’ongle, mise en forme et limage précis. On définit ensemble la longueur, la forme et la teinte idéales.",
        image: { src: "/images/pexels/etape-1-preparation.jpg", alt: "Limage et préparation de l’ongle", width: 3840, height: 4032, position: "50% 62%" },
      },
      {
        k: "02",
        title: "Cuticules",
        text: "Le geste clé de la manucure russe : un travail à sec, à la fraise et à la pince, qui dégage la cuticule avec une netteté parfaite.",
        image: { src: "/images/pexels/etape-2-cuticules.jpg", alt: "Travail de précision à la fraise, mains gantées", width: 3840, height: 4800, position: "50% 45%" },
      },
      {
        k: "03",
        title: "Pose",
        text: "Base, renforcement si nécessaire, puis couleur appliquée au plus près de la cuticule, en couches ultra-fines.",
        image: { src: "/images/pexels/etape-3-pose.jpg", alt: "Application d’un vernis nude au pinceau", width: 3840, height: 5098, position: "50% 30%" },
      },
      {
        k: "04",
        title: "Finition",
        text: "Top coat miroir, huile nourrissante et conseils personnalisés pour une tenue impeccable pendant des semaines.",
        image: { src: "/images/pexels/etape-4-finition.jpg", alt: "Main manucurée, ongles nude brillants, perles et tissu clair", width: 3076, height: 4096, position: "50% 32%" },
      },
    ] satisfies { k: string; title: string; text: string; image: Img }[],
  },

  /** Intermède d’ambiance (photos Pexels) entre « Alina » et « Signature » */
  interlude: {
    line: ["Sublimer", "l’ongle naturel"],
    /** Photos réelles du salon (aucune photo d’ongles de banque d’images ici) */
    images: [
      { src: "/images/galerie-06.jpg", alt: "Nuancier de capsules : formes et couleurs proposées au salon", width: 1430, height: 1100, position: "58% 50%" },
      { src: "/images/galerie-01.jpg", alt: "L’espace soin du salon Alina Nails", width: 1430, height: 1100, position: "64% 50%" },
      { src: "/images/galerie-03.jpg", alt: "Matériel de stérilisation du salon", width: 1430, height: 1100, position: "42% 55%" },
    ] satisfies Img[],
    note: "Le salon",
  },

  textures: {
    silk: { src: "/images/pexels/texture-soie-01.jpg", alt: "", width: 3840, height: 2560 } satisfies Img,
    satin: { src: "/images/pexels/texture-soie-02.jpg", alt: "", width: 3840, height: 5760 } satisfies Img,
  },

  pricing: {
    eyebrow: "Prestations & tarifs",
    title: "La carte",
    currency: "CHF",
    tabs: [
      {
        id: "mains",
        label: "Mains",
        items: [
          { label: "Manucure russe combinée", price: 49 },
          { label: "Semi-permanent + manucure russe", price: 75 },
          { label: "Dépose semi-permanent + manucure", price: 65 },
          { label: "Dépose gel ou capsules + manucure", price: 75 },
          { label: "Renforcement de l’ongle naturel", detail: "Gel ou gel acrylique, avec manucure et couleur", price: 85 },
          { label: "Remplissage gel", detail: "Avec manucure et couleur", price: 95 },
          { label: "Restauration d’ongles", detail: "Ongles abîmés, fins ou rongés", price: 120 },
          { label: "Extension (américaine)", price: 100 },
          { label: "Paraffine chaude", detail: "Spa des mains", price: 20 },
          { label: "Ongle cassé", detail: "Clientes fidèles uniquement", price: 10 },
        ] as readonly Price[],
        extras: [
          { label: "French, baby boomer, poudre chrome ou cat eye", price: 10, plus: true },
          { label: "Nail art", detail: "Ombré, strass, bijoux, déco", price: 10, from: true },
        ] as readonly Price[],
      },
      {
        id: "pieds",
        label: "Pieds",
        items: [
          { label: "Pédicure hygiénique", price: 85, from: true },
          { label: "Dépose semi-permanent ou gel", price: 65 },
          { label: "Dépose + pose semi-permanent", price: 85 },
          { label: "Pose semi-permanent", price: 80 },
          { label: "Prothèse d’ongle", price: 30 },
        ] as readonly Price[],
        extras: [
          { label: "French, cat eye ou poudre chrome", price: 10, plus: true },
          { label: "Nail art", price: 10, from: true },
        ] as readonly Price[],
      },
    ],
    note: "Le prix final peut varier si des soins ou suppléments sont ajoutés pendant la séance.",
  },

  /**
   * Galerie : UNIQUEMENT de vraies photos du salon (jamais de photos d’ambiance).
   * Pour ajouter vos réalisations : déposez galerie-07.jpg, galerie-08.jpg… dans
   * public/images/ et ajoutez une ligne ci-dessous.
   */
  gallery: {
    eyebrow: "Le salon",
    title: ["L’atelier", "en images"],
    intro:
      "L’espace manucure au centre Look For You, le matériel stérilisé, les nuanciers de formes et de nail art. Les réalisations récentes sont publiées sur Instagram.",
    items: [
      { src: "/images/galerie-01.jpg", alt: "Le poste de manucure et le fauteuil de pédicure du salon", width: 1430, height: 1100, caption: "L’espace soin" },
      { src: "/images/galerie-02.jpg", alt: "Le fauteuil de pédicure, au calme derrière un rideau", width: 1430, height: 1100, caption: "Le coin pédicure" },
      { src: "/images/galerie-05.jpg", alt: "Nuancier de capsules avec différents nail arts", width: 1430, height: 1100, caption: "Nuancier nail art" },
      { src: "/images/galerie-03.jpg", alt: "Stérilisateur et matériel d’hygiène professionnel", width: 1430, height: 1100, caption: "Hygiène & stérilisation" },
      { src: "/images/galerie-06.jpg", alt: "Nuancier de formes et de couleurs d’ongles", width: 1430, height: 1100, caption: "Formes & couleurs" },
      { src: "/images/galerie-04.jpg", alt: "Produits de soin professionnels pour les pieds", width: 1430, height: 1100, caption: "Soins professionnels" },
    ] satisfies (Img & { caption: string })[],
  },

  reviews: {
    eyebrow: "Avis clientes",
    title: ["Elles en", "parlent"],
    cta: "Lire les avis sur Salonkee",
  },

  practical: {
    eyebrow: "Infos pratiques",
    title: ["Venir", "au salon"],
    conditionsTitle: "Bon à savoir",
    conditions: [
      "Sur rendez-vous uniquement — pensez à réserver à l’avance.",
      "En cas d’empêchement, merci de prévenir au moins 48 h avant le rendez-vous ; en cas d’abus, la prestation sera facturée.",
      "Paiement en espèces ou par carte (+3 CHF pour un paiement par carte).",
      "Le prix peut évoluer si des soins ou suppléments sont ajoutés.",
    ],
  },

  giftCard: {
    eyebrow: "Carte cadeau",
    title: ["Offrir", "un moment", "d’exception"],
    text: "Une manucure russe, un spa des mains, une pédicure… Offrez un bon cadeau Alina Nails de 50, 75 ou 100 CHF, ou du montant de votre choix, à commander en ligne sur Salonkee.",
    cta: "Offrir une carte cadeau",
    image: {
      src: "/images/pexels/ambiance-02.jpg",
      alt: "Main manucurée tenant une fleur blanche ornée de perles",
      width: 3076,
      height: 4096,
      position: "55% 45%",
    } satisfies Img,
  },

  legal: {
    ide: "CHE-282.848.842",
    companyName: "Alina Nails",
    /** À COMPLÉTER : nom et prénom de l’exploitante tels qu’inscrits au registre IDE. */
    owner: "Alina — entreprise individuelle",
    /** Registre IDE public (uid.admin.ch) */
    ideRegister: "https://www.uid.admin.ch",
    host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
    hostPrivacy: "https://vercel.com/legal/privacy-policy",
    /** Date de dernière mise à jour des pages légales */
    updated: "16 décembre 2026",
  },
} as const;

export type SiteContent = typeof site;
