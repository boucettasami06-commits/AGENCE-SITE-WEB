import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "barbier",
  sector: "beaute",
  name: "Barbier",
  synonyms: ["barbier", "barber", "barbershop", "coiffeur homme", "taille de barbe", "rasage", "coupe homme", "dégradé", "coupe-chou", "barbe"],
  activity: "Barbier et coiffeur pour hommes",
  business: { name: "Maison Léonce", address: "18 rue de la Monnaie", postalCode: "59800", city: "Lille", phone: "03 53 01 18 42", email: "contact@maison-leonce.example" },
  look: { accent: "#2e5a48", ink: "#101412", paper: "#f2ede3", font: "archivo" },
  title: "Barbier à {city} : coupe nette, barbe tracée",
  tagline: "Six fauteuils en cuir, la tondeuse, les ciseaux et le coupe-chou.",
  intro:
    "{name} reçoit dans le Vieux-Lille, entre un mur de briques et six fauteuils en cuir fauve. On y vient pour une coupe aux ciseaux, un dégradé à la tondeuse ou une barbe retracée au coupe-chou, serviette chaude comprise.\n\nChaque passage commence par une question simple : comment vous coiffez-vous le matin ? La réponse décide des longueurs, du fondu et du produit de finition. Comptez trente minutes pour une coupe, quarante-cinq avec la barbe.",
  cta: "Réserver un créneau",
  ctaMore: "Voir les tarifs",
  services: [
    ["Cheveux", "Coupe classique", "Shampooing, coupe aux ciseaux ou à la tondeuse, coiffage", "28 €"],
    ["Cheveux", "Dégradé à blanc", "Fondu progressif à la tondeuse, contours au rasoir", "31 €"],
    ["Cheveux", "Coupe étudiant", "Sur présentation de la carte, du lundi au jeudi", "22 €"],
    ["Cheveux", "Coupe enfant", "Jusqu'à 12 ans, sans shampooing", "18 €"],
    ["Barbe", "Taille de barbe", "Tondeuse, ciseaux, contours au coupe-chou, huile", "18 €"],
    ["Barbe", "Rasage à l'ancienne", "Serviette chaude, blaireau, coupe-chou, baume", "32 €"],
    ["Barbe", "Coloration de barbe", "Atténue les poils blancs, résultat naturel", "20 €"],
    ["Formules", "Coupe et barbe", "La coupe classique et la taille de barbe à la suite", "42 €"],
    ["Formules", "Coupe, barbe et soin", "Avec gommage du visage et serviette chaude", "58 €"],
  ],
  hours: [[["12:00", "19:00"]], [["09:30", "19:30"]], [["09:30", "19:30"]], [["09:30", "20:30"]], [["09:30", "19:30"]], [["09:00", "18:30"]], null],
  blocks: [
    { type: "offer", title: "Les tarifs", kicker: "Cheveux et barbe", text: "Paiement par carte ou en espèces. Un retard de plus de dix minutes peut conduire à raccourcir la prestation." },
    {
      type: "feature",
      title: "Le rasage à l'ancienne",
      kicker: "La spécialité",
      text: "Une serviette chaude pour assouplir le poil, un savon monté au blaireau, puis le coupe-chou, passé dans le sens du poil et à rebours. On termine par une serviette fraîche et un baume sans alcool.",
      photo: 2,
      items: [{ title: "Lame neuve à chaque client" }, { title: "Savon monté au blaireau" }, { title: "Trente minutes au fauteuil" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Pour revenir souvent",
      items: [
        { title: "Coupe et barbe", value: "42 €", text: "La formule la plus demandée, en quarante-cinq minutes.", points: ["Coupe classique ou dégradé", "Taille de barbe", "Coiffage et huile"] },
        { title: "Carte cinq coupes", value: "125 €", text: "Cinq coupes classiques à utiliser dans l'année, soit 25 € l'une.", points: ["Valable douze mois", "Utilisable à plusieurs"] },
        { title: "Entretien mensuel", value: "49 € / mois", text: "Une coupe et deux retouches de contours par mois, sans engagement.", points: ["Une coupe au choix", "Deux retouches nuque", "Résiliable à tout moment"] },
      ],
    },
    {
      type: "team",
      title: "Au fauteuil",
      items: [
        { title: "Octave Delattre", value: "Barbier, fondateur", text: "Il tient le coupe-chou et forme l'équipe au rasage traditionnel." },
        { title: "Samir Belkacem", value: "Barbier", text: "Son terrain : les dégradés et les contours tracés au millimètre." },
        { title: "Jules Wattel", value: "Coiffeur", text: "Il travaille surtout aux ciseaux, sur les coupes mi-longues et bouclées." },
      ],
    },
    { type: "facts", items: [{ value: "6", title: "fauteuils en cuir" }, { value: "30 min", title: "pour une coupe" }, { value: "6 j / 7", title: "du lundi au samedi" }] },
    {
      type: "gallery",
      title: "Dans la boutique",
      items: [{ title: "Le dégradé à la tondeuse" }, { title: "Le coupe-chou" }, { title: "Blaireau et rasoirs" }, { title: "Les outils du jour" }, { title: "La coupe terminée" }, { title: "Le rasage à la mousse" }, { title: "Les ciseaux" }],
    },
    { type: "booking", mode: "rdv", title: "Réserver un créneau", text: "Indiquez la prestation et l'heure qui vous conviennent : nous confirmons votre rendez-vous par téléphone." },
  ],
  photos: [
    { id: 13138478, alt: "Rangée de fauteuils de barbier en cuir fauve devant un mur de briques", focus: "55% 50%" },
    { id: 39559262, alt: "Dégradé réalisé à la tondeuse, vu de profil", focus: "45% 45%" },
    { id: 1319461, alt: "Rasage de la joue au coupe-chou, mousse sur la barbe", focus: "50% 45%" },
    { id: 1319459, alt: "Blaireau dans son bol, rasoirs et sabots de tondeuse sur une serviette" },
    { id: 13138477, alt: "Ciseaux, coupe-chou, peigne et brosse alignés sur un plan en bois" },
    { id: 39559266, alt: "Coupe terminée : dégradé net et barbe taillée" },
    { id: 10024232, alt: "Rasage du cou au rasoir droit, mousse et serviette blanche" },
    { id: 1319460, alt: "Paires de ciseaux suspendues à un mur en bois sombre" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 1, title: "La coupe", text: "Tondeuse pour le fondu, ciseaux pour le dessus : les longueurs se règlent au miroir." },
      { photo: 2, title: "La barbe", text: "Serviette chaude, savon au blaireau, puis le coupe-chou pour retracer les contours." },
      { photo: 3, title: "Les finitions", text: "Nuque nettoyée, baume ou huile, un dernier coup de peigne avant de se lever." },
    ],
  },
};

export default trade;
