import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "detailing",
  sector: "automobile",
  name: "Detailing",
  synonyms: ["detailing", "nettoyage voiture", "lavage auto", "esthétique automobile", "polissage", "lustrage", "traitement céramique", "nettoyage intérieur", "préparation esthétique", "car wash", "rénovation cuir", "station de lavage", "lavage de voiture", "service de lavage de voiture", "lavage automobile", "centre de lavage"],
  activity: "Detailing et esthétique automobile",
  business: { name: "Studio Obsidienne", address: "9 rue Cardinet", postalCode: "75017", city: "Paris", phone: "01 99 00 52 09", email: "bonjour@studio-obsidienne.example" },
  look: { accent: "#8c6a3c", ink: "#0b0c0e", paper: "#efeeec", font: "bodoni" },
  title: "Le soin automobile, au détail près",
  tagline: "Lavage manuel, correction du vernis et protection céramique, sur rendez-vous.",
  intro:
    "{name} reçoit un véhicule à la fois, dans un atelier fermé et éclairé comme un studio. Chaque soin commence par un prélavage sans contact et une mousse active, pour décoller la saleté avant que le moindre gant ne touche la carrosserie.\n\nViennent ensuite la décontamination, le polissage contrôlé à la lampe et la protection choisie avec vous : cire, céramique ou film. L'habitacle est traité avec la même attention, cuir après cuir, à {city}.",
  cta: "Réserver un soin",
  ctaMore: "Voir les formules",
  services: [
    ["Extérieur", "Lavage manuel en deux seaux", "Prélavage, mousse active, séchage à l'air pulsé", "90 €"],
    ["Extérieur", "Décontamination complète", "Ferreux, goudron et barre d'argile avant toute correction", "160 €"],
    ["Extérieur", "Polissage en une étape", "Brillance ravivée, micro-rayures légères atténuées", "dès 390 €"],
    ["Extérieur", "Correction du vernis", "Polissage en plusieurs étapes, contrôle à la lampe", "dès 790 €"],
    ["Protection", "Cire de carnauba", "Pose à la main, pour la profondeur de la teinte", "150 €"],
    ["Protection", "Traitement céramique", "Protection du vernis, des jantes et des vitres", "dès 1 190 €"],
    ["Protection", "Film de protection", "Zones exposées : bouclier, capot, rétroviseurs", "sur devis"],
    ["Habitacle", "Nettoyage intérieur complet", "Aspiration, vapeur, plastiques, vitres et seuils de porte", "180 €"],
    ["Habitacle", "Soin des cuirs", "Nettoyage au pinceau, lait nourrissant, finition mate", "140 €"],
    ["Habitacle", "Rénovation des tissus", "Injection-extraction des sièges, tapis et moquettes", "160 €"],
  ],
  hours: [null, [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], null],
  blocks: [
    { type: "offer", title: "La carte des soins", kicker: "À la carte", text: "Tarifs pour une berline. Supplément possible pour les SUV et les véhicules très encrassés, annoncé avant le soin." },
    {
      type: "feature",
      title: "La finition",
      kicker: "Le résultat sous la lampe",
      text: "Après le polissage, la carrosserie est inspectée sous trois éclairages. Le vernis retrouve sa profondeur, l'eau perle et glisse, les optiques sont nettes jusque dans les joints.",
      photo: 1,
      items: [{ title: "Contrôle sous trois éclairages" }, { title: "Protection posée à la main" }, { title: "Joints, grilles et optiques détaillés" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Trois niveaux de soin",
      items: [
        { title: "Essentiel", value: "190 €", text: "Un lavage complet, intérieur et extérieur, en une demi-journée.", points: ["Lavage manuel en deux seaux", "Jantes et passages de roue", "Habitacle aspiré et dépoussiéré", "Vitres sans traces"] },
        { title: "Signature", value: "590 €", text: "Polissage et protection de la carrosserie, sur une journée.", points: ["Décontamination complète", "Polissage en une étape", "Cire de carnauba", "Soin des cuirs"] },
        { title: "Céramique", value: "dès 1 390 €", text: "Correction du vernis puis protection longue durée, sur deux jours.", points: ["Correction en plusieurs étapes", "Céramique carrosserie et jantes", "Vitres traitées déperlant", "Premier lavage d'entretien"] },
      ],
    },
    { type: "facts", items: [{ value: "1", title: "véhicule à la fois" }, { value: "½ à 2 j", title: "selon la formule choisie" }, { value: "9 h – 19 h", title: "du mardi au samedi" }] },
    {
      type: "gallery",
      title: "À l'atelier",
      items: [{ title: "Perles d'eau sur une optique" }, { title: "Le rinçage" }, { title: "La mousse active" }, { title: "L'habitacle" }, { title: "Vernis après correction" }, { title: "Noir lustré" }, { title: "Temps de pose" }],
    },
    {
      type: "faq",
      title: "Avant votre rendez-vous",
      items: [
        { title: "Combien de temps dois-je laisser le véhicule ?", text: "Une demi-journée pour la formule Essentiel, une journée pour la Signature, deux jours pour un traitement céramique, temps de durcissement compris." },
        { title: "Le polissage abîme-t-il le vernis ?", text: "L'épaisseur du vernis est mesurée avant toute correction, et nous retirons le strict nécessaire. Si la mesure est trop faible, nous vous le disons et proposons une finition plus douce." },
        { title: "Comment entretenir une protection céramique ?", text: "Par un lavage manuel au shampoing neutre, sans rouleaux. Nous vous remettons une fiche d'entretien et pouvons assurer les lavages suivants." },
        { title: "Puis-je venir avec un véhicule neuf ?", text: "Oui, c'est même le bon moment : une préparation légère suffit avant de poser la protection." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Réserver un soin", text: "Indiquez le modèle, sa couleur et la formule envisagée : nous vous proposons une date et confirmons le tarif." },
  ],
  photos: [
    { id: 6873178, alt: "Rinçage à haute pression d'un coupé sombre dans l'atelier", focus: "70% 40%" },
    { id: 6873186, alt: "Perles d'eau sur une optique après le soin", focus: "50% 50%" },
    { id: 6873098, alt: "Rinçage d'une carrosserie claire avant le lavage", focus: "60% 50%" },
    { id: 6873101, alt: "Canon à mousse tenu en main avant application", focus: "50% 55%" },
    { id: 6873103, alt: "Nettoyage de la console centrale dans l'habitacle", focus: "60% 45%" },
    { id: 6873177, alt: "Reflets tendus sur une aile après correction du vernis", focus: "45% 50%" },
    { id: 6872573, alt: "Feu arrière allumé sur une carrosserie noire lustrée", focus: "50% 50%" },
    { id: 6873189, alt: "Carrosserie couverte de mousse pendant le temps de pose", focus: "60% 45%" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Prélavage", "Mousse active", "Décontamination", "Polissage", "Céramique", "Habitacle"],
    chapters: [
      { photo: 2, title: "Le prélavage", text: "La saleté est décollée à l'eau et à la mousse, sans frotter, avant tout contact." },
      { photo: 4, title: "L'habitacle", text: "Console, aérateurs, cuirs et seuils sont repris au pinceau et à la microfibre." },
      { photo: 6, title: "La finition", text: "Vernis corrigé, protection posée : la carrosserie est contrôlée sous la lampe." },
    ],
  },
};

export default trade;
