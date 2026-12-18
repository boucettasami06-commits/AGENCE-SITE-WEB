import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "renovation",
  sector: "habitat",
  name: "Rénovation",
  synonyms: ["rénovation", "renovation", "entreprise de rénovation", "rénovation d'appartement", "rénovation intérieure", "travaux", "entreprise générale", "tous corps d'état", "rénovation salle de bain", "rénovation cuisine", "maître d'œuvre"],
  activity: "Entreprise générale de rénovation d'intérieur",
  business: { name: "Atelier Marcadet", address: "52 rue Marcadet", postalCode: "75018", city: "Paris", phone: "01 99 00 52 18", email: "projet@atelier-marcadet.example" },
  look: { accent: "#b4502e", ink: "#1a1411", paper: "#f6f2ec", font: "playfair" },
  title: "Votre appartement rénové, un seul interlocuteur",
  tagline: "Rénovation complète ou partielle à {city} : plans, travaux, finitions.",
  intro:
    "{name} rénove des appartements et des maisons à {city}, de la première visite à la remise des clés. Démolition, électricité, plomberie, plâtrerie, sols, peinture : tous les corps de métier sont réunis sous une même conduite de travaux, avec un devis unique et un calendrier écrit.\n\nDans l'ancien, nous gardons ce qui fait le caractère des lieux : parquets, moulures, fenêtres et cheminées sont restaurés chaque fois que c'est possible. Vous suivez le chantier semaine après semaine, photos à l'appui, même à distance.",
  cta: "Demander un devis",
  ctaMore: "Voir les réalisations",
  services: [
    ["Rénovation complète", "Appartement ou maison", "Tous corps d'état, de la dépose aux finitions, prix au m²", "dès 1 100 €"],
    ["Rénovation complète", "Redistribution des pièces", "Ouverture ou création de cloisons, reprise des réseaux", "dès 2 500 €"],
    ["Rénovation complète", "Plans et conception", "Relevé, plans avant et après, vues en volume", "dès 900 €"],
    ["Pièces d'eau", "Salle de bain", "Dépose, réseaux, étanchéité, carrelage et équipements", "dès 9 500 €"],
    ["Pièces d'eau", "Cuisine", "Réseaux, sols, murs et pose, hors mobilier", "dès 7 500 €"],
    ["Sols et murs", "Rénovation de parquet ancien", "Ponçage, reprises de lames et finition, prix au m²", "dès 45 €"],
    ["Sols et murs", "Pose de parquet à bâtons rompus", "Chêne massif ou contrecollé, prix au m² posé", "dès 120 €"],
    ["Sols et murs", "Plâtrerie et peinture", "Murs repris, moulures restaurées, prix au m²", "dès 38 €"],
    ["Menuiseries", "Restauration de fenêtres anciennes", "Dépose des ouvrants, reprise des bois, par fenêtre", "dès 480 €"],
    ["Menuiseries", "Rangements intégrés", "Placards, bibliothèques et dressings dessinés sur mesure", "sur devis"],
  ],
  hours: [[["09:00", "12:30"], ["14:00", "18:30"]], [["09:00", "12:30"], ["14:00", "18:30"]], [["09:00", "12:30"], ["14:00", "18:30"]], [["09:00", "12:30"], ["14:00", "18:30"]], [["09:00", "12:30"], ["14:00", "17:30"]], null, null],
  blocks: [
    { type: "offer", title: "Nos interventions", kicker: "Prix de départ TTC", text: "Chaque chantier est chiffré après visite. Le devis détaille les ouvrages lot par lot, fournitures comprises." },
    {
      type: "feature",
      title: "Un séjour repris du sol au plafond",
      kicker: "Réalisation",
      text: "Cloison ouverte entre deux pièces, électricité refaite, plafond repris, parquet en chêne posé à bâtons rompus : ce séjour a gagné en lumière sans perdre ses proportions. Le chantier s'est déroulé pièce par pièce, selon le calendrier remis à la signature.",
      photo: 1,
      items: [{ title: "Plans validés avant le premier coup de masse" }, { title: "Réseaux refaits avant de refermer les murs" }, { title: "Réception pièce par pièce, réserves levées" }],
    },
    {
      type: "steps",
      title: "Le déroulé d'une rénovation",
      kicker: "De la visite aux clés",
      items: [
        { title: "Visite et écoute", text: "Nous parcourons le logement avec vous, relevons les cotes et notons vos priorités, votre budget et vos délais." },
        { title: "Plans et devis", text: "Vous recevez les plans avant et après, un devis lot par lot et un calendrier. Rien ne démarre sans votre accord écrit." },
        { title: "Chantier", text: "Un conducteur de travaux coordonne les artisans et vous envoie chaque semaine un point d'avancement avec photos." },
        { title: "Réception", text: "Nous faisons le tour ensemble, pièce par pièce. Les dernières retouches sont listées, puis reprises avant la remise des clés." },
      ],
    },
    { type: "facts", items: [{ value: "1", title: "interlocuteur unique" }, { value: "Hebdo", title: "point de chantier en photos" }, { value: "10 jours", title: "pour le devis détaillé" }] },
    {
      type: "team",
      title: "Ceux qui suivent votre chantier",
      items: [
        { title: "Camille Ferrand", value: "Conductrice de travaux", text: "Votre interlocutrice du premier rendez-vous à la réception." },
        { title: "Inès Balard", value: "Conception et plans", text: "Elle dessine les plans, propose les matériaux et prépare les vues en volume." },
        { title: "Julien Morvan", value: "Chef de chantier", text: "Sur place chaque jour, il coordonne les artisans et veille aux finitions." },
      ],
    },
    { type: "gallery", title: "En chantier et après", items: [{ title: "Séjour rénové" }, { title: "Réseaux en attente" }, { title: "Parquet à bâtons rompus" }, { title: "Cuisine ouverte" }, { title: "Fenêtre restaurée" }, { title: "Salle d'eau" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Combien de temps dure un chantier ?", text: "Comptez trois à quatre mois pour un appartement de 70 m² rénové en entier, un mois environ pour une salle de bain. Le calendrier est remis avec le devis." },
        { title: "Peut-on habiter pendant les travaux ?", text: "C'est possible pour une rénovation partielle, pièce par pièce. Pour une rénovation complète, mieux vaut libérer le logement : le chantier avance plus vite et plus proprement." },
        { title: "Vous occupez-vous de la copropriété ?", text: "Oui. Nous préparons le dossier pour le syndic lorsque les travaux le demandent, et nous protégeons les parties communes pendant toute la durée du chantier." },
        { title: "Comment se passe le paiement ?", text: "Un acompte à la signature, puis des règlements à chaque étape franchie, indiqués au devis. Le solde est dû à la réception, une fois les retouches faites." },
      ],
    },
    { type: "booking", mode: "devis", title: "Parlons de votre projet", text: "Surface, pièces concernées, délais souhaités : quelques lignes suffisent pour préparer une première visite, sans engagement." },
  ],
  photos: [
    { id: 5691501, alt: "Artisan restaurant un châssis de fenêtre posé sur des tréteaux", focus: "60% 40%" },
    { id: 18470953, alt: "Séjour rénové, parquet en chêne et grandes baies", focus: "50% 55%" },
    { id: 5691495, alt: "Pièce en travaux : faïence posée, réseaux en attente, parquet protégé" },
    { id: 15066939, alt: "Parquet en chêne posé à bâtons rompus" },
    { id: 39404266, alt: "Cuisine ouverte sur le séjour, plan de travail clair" },
    { id: 5691513, alt: "Artisan reprenant l'appui d'une fenêtre ancienne" },
    { id: 26925303, alt: "Salle d'eau claire avec meuble vasque et douche vitrée" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 2, title: "Mettre à nu", text: "Murs repris, réseaux tirés, faïence posée : la pièce est prête avant que rien ne se voie." },
      { photo: 3, title: "Poser les sols", text: "Le chêne se pose à bâtons rompus, lame après lame, puis se ponce et se protège." },
      { photo: 4, title: "Ouvrir la cuisine", text: "Une cloison en moins, un plan de travail en plus : la cuisine rejoint la pièce de vie." },
    ],
  },
};

export default trade;
