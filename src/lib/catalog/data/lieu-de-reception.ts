import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "lieu-de-reception",
  sector: "creatifs",
  name: "Lieu de réception",
  synonyms: ["lieu de réception", "salle de réception", "salle de mariage", "lieu de mariage", "domaine", "location de salle", "salle de séminaire", "séminaire", "salle des fêtes", "château", "orangerie"],
  activity: "Lieu de réception : mariages et séminaires",
  business: { name: "Domaine de la Brugue", address: "1250 chemin des Pins", postalCode: "81600", city: "Gaillac", phone: "05 36 49 52 10", email: "contact@domaine-labrugue.example" },
  look: { accent: "#2e5a7a", ink: "#10151a", paper: "#f5f1e8", font: "dmserif" },
  title: "Un domaine pour vos grandes journées, près de {city}",
  tagline: "Mariages, fêtes de famille et séminaires, de 30 à 180 invités.",
  intro:
    "À dix minutes de {city}, {name} réunit une bastide en pierre claire, une cour aux murs de brique et une grande salle de 240 m² ouverte sur le parc. Le domaine se loue en exclusivité : un seul événement à la fois, du vendredi au dimanche pour un mariage, à la journée pour un séminaire.\n\nVous venez avec le traiteur de votre choix ou piochez dans notre carnet d'adresses. Tables, chaises, sonorisation et éclairage du parc sont compris ; douze chambres et un gîte permettent à vos proches de dormir sur place.",
  cta: "Vérifier une date",
  ctaMore: "Voir les formules",
  services: [
    ["Mariages et fêtes", "Week-end mariage", "Du vendredi 14 h au dimanche 17 h, domaine en exclusivité", "dès 5 400 €"],
    ["Mariages et fêtes", "Samedi seul", "De 10 h à 4 h du matin, hors haute saison", "dès 3 200 €"],
    ["Mariages et fêtes", "Fête de famille", "Baptême, anniversaire : la salle et la cour pour la journée", "dès 1 400 €"],
    ["Mariages et fêtes", "Brunch du lendemain", "La cour et l'office jusqu'à 16 h", "450 €"],
    ["Séminaires", "Journée d'étude", "Salle plénière, deux pauses et déjeuner", "68 € / pers."],
    ["Séminaires", "Séminaire résidentiel", "Deux jours, une nuit, tous les repas compris", "dès 245 € / pers."],
    ["Séminaires", "Salle de sous-commission", "Jusqu'à douze personnes, écran et tableau", "180 € / jour"],
    ["Hébergement", "Chambre double", "Douze chambres dans la bastide, petit-déjeuner compris", "110 € / nuit"],
    ["Hébergement", "Gîte de la Bergerie", "Trois chambres, six couchages, cuisine équipée", "320 € / nuit"],
    ["Options", "Cérémonie dans le parc", "Arche, bancs et sonorisation installés sous les pins", "390 €"],
    ["Options", "Chauffage de la salle", "D'octobre à avril, forfait pour le week-end", "250 €"],
  ],
  hours: [null, [["09:30", "18:00"]], [["09:30", "18:00"]], [["09:30", "18:00"]], [["09:30", "18:00"]], [["10:00", "17:00"]], null],
  blocks: [
    { type: "offer", title: "Les locations", kicker: "Saison 2026", text: "Tarifs TTC. Tables, chaises et ménage de fin de séjour compris. Haute saison de mai à septembre. Visites sur rendez-vous." },
    {
      type: "feature",
      title: "La grande salle",
      kicker: "240 m² sous les poutres",
      text: "Parquet en chêne, hautes fenêtres sur trois côtés, bar au fond de la pièce : la salle accueille 180 personnes assises en tables rondes, et garde la place d'une piste de danse. L'office du traiteur communique directement avec elle.",
      photo: 1,
      items: [{ title: "Tables rondes, chaises et sonorisation comprises" }, { title: "Office traiteur attenant, chambre froide" }, { title: "Accès de plain-pied depuis le parc" }],
    },
    { type: "facts", items: [{ value: "180", title: "invités assis" }, { value: "30", title: "couchages sur place" }, { value: "80", title: "places de stationnement" }] },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Domaine en exclusivité",
      items: [
        { title: "Samedi", value: "3 200 €", text: "La salle, la cour et le parc de 10 h à 4 h, d'octobre à avril.", points: ["Grande salle et office", "Mobilier pour 180 invités", "Éclairage du parc"] },
        { title: "Week-end", value: "5 400 €", text: "Du vendredi 14 h au dimanche 17 h : le temps d'installer, de fêter, de ranger.", points: ["Tout le domaine", "Brunch du dimanche possible", "Chambres réservées à vos invités"] },
        { title: "Séminaire", value: "68 € / pers.", text: "La journée d'étude en semaine, à partir de quinze participants.", points: ["Salle plénière équipée", "Deux pauses et déjeuner", "Stationnement sur place"] },
      ],
    },
    {
      type: "gallery",
      title: "Le domaine en images",
      items: [{ title: "La grande salle" }, { title: "La cour" }, { title: "La table" }, { title: "La bastide" }, { title: "Le jardin" }, { title: "La soirée" }],
    },
    {
      type: "steps",
      title: "De la visite au jour J",
      kicker: "Comment réserver",
      items: [
        { title: "La visite", text: "Une heure sur place, en semaine ou le samedi, pour parcourir la salle, la cour, le parc et les chambres." },
        { title: "L'option", text: "Votre date est bloquée dix jours sans frais, le temps de réfléchir et de comparer." },
        { title: "La réservation", text: "Un contrat et un acompte de 30 % confirment la location. Le solde est réglé un mois avant l'événement." },
        { title: "Les préparatifs", text: "Un rendez-vous technique réunit votre traiteur et vos prestataires un mois avant, puis les clés vous sont remises." },
      ],
    },
    {
      type: "faq",
      title: "Bon à savoir",
      items: [
        { title: "Le traiteur est-il imposé ?", text: "Non. Vous êtes libres de votre traiteur, qui dispose d'un office équipé. Nous pouvons aussi vous en recommander plusieurs, pour différents budgets." },
        { title: "Jusqu'à quelle heure peut-on faire la fête ?", text: "La musique est autorisée jusqu'à 4 h dans la grande salle, portes fermées à partir de minuit. Le parc reste éclairé toute la nuit." },
        { title: "Que se passe-t-il s'il pleut ?", text: "La cérémonie se replie sous la halle de la cour et le vin d'honneur dans la grande salle. La décision se prend avec vous la veille au matin." },
      ],
    },
    { type: "booking", mode: "devis", title: "Vérifier une date", text: "Indiquez la date souhaitée et le nombre d'invités : nous vous répondons sous 48 heures avec les disponibilités et un devis." },
  ],
  photos: [
    { id: 13935476, alt: "La bastide du domaine entre cyprès et pins parasols", focus: "60% 55%" },
    { id: 19351563, alt: "Grande salle dressée de tables rondes sous de hautes poutres", focus: "50% 55%" },
    { id: 28976225, alt: "Longues tables dressées dans la cour, le long d'un mur de brique", focus: "55% 55%" },
    { id: 30562608, alt: "Table en bois dressée devant un mur de brique éclairé", focus: "60% 55%" },
    { id: 33335478, alt: "Façade en pierre de la bastide et son cyprès", focus: "55% 45%" },
    { id: 15120600, alt: "Table de dîner dans le jardin sous un ciel de guirlandes", focus: "45% 60%" },
    { id: 34597474, alt: "Soirée dans le parc à la tombée du jour, guirlandes allumées", focus: "50% 60%" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 1, title: "La grande salle", text: "240 m² de parquet et de lumière, dressés pour 180 convives." },
      { photo: 2, title: "La cour", text: "Entre les murs de brique, le vin d'honneur se prolonge jusqu'à la tombée du jour." },
      { photo: 6, title: "La soirée", text: "Les guirlandes s'allument dans le parc, et la fête peut durer jusqu'à 4 h." },
    ],
  },
};

export default trade;
