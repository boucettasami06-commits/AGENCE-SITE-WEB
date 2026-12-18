import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "architecte-d-interieur",
  sector: "creatifs",
  name: "Architecte d'intérieur",
  synonyms: ["architecte d'intérieur", "architecte d'interieur", "décorateur", "décoratrice d'intérieur", "décoration", "aménagement intérieur", "rénovation d'appartement", "agencement", "home staging", "design d'espace"],
  activity: "Architecte d'intérieur",
  business: { name: "Atelier Vellin", address: "42 rue Notre-Dame", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 18 42", email: "bonjour@atelier-vellin.example" },
  look: { accent: "#8a5a3c", ink: "#161412", paper: "#f5f2ec", font: "grotesk" },
  title: "Des intérieurs dessinés pour la vie qu'on y mène",
  tagline: "Architecture intérieure, rénovation et décoration à {city}.",
  intro:
    "{name} conçoit et suit la rénovation d'appartements, de maisons et de commerces à {city}. Avant de choisir une couleur, on regarde comment vous vivez : où tombe la lumière le matin, où l'on pose les clés, combien vous êtes à table le dimanche.\n\nPlans, vues en trois dimensions, choix des matières, consultation des artisans, suivi du chantier : vous décidez de l'étendue de la mission. Le premier rendez-vous, chez vous, sert à poser le projet et le budget, sans engagement.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les missions",
  services: [
    ["Conseil", "Visite conseil", "Deux heures chez vous, compte rendu écrit sous huit jours", "190 €"],
    ["Conseil", "Planche d'ambiance", "Couleurs, matières et mobilier pour une pièce", "dès 350 €"],
    ["Conseil", "Liste d'achats", "Mobilier et luminaires sélectionnés, références et budgets", "dès 250 €"],
    ["Conception", "Plans d'aménagement", "Relevé, deux propositions, plan définitif coté", "dès 45 € / m²"],
    ["Conception", "Vues en 3D", "Images réalistes des pièces principales", "dès 280 € la vue"],
    ["Conception", "Dossier technique", "Électricité, plomberie, menuiseries, carnet de détails", "dès 30 € / m²"],
    ["Chantier", "Consultation des artisans", "Descriptif des travaux, comparaison des devis", "dès 900 €"],
    ["Chantier", "Suivi de chantier", "Réunion hebdomadaire, comptes rendus, réception", "8 % des travaux"],
    ["Sur mesure", "Cuisine dessinée", "Plans d'exécution et coordination du menuisier", "sur devis"],
    ["Sur mesure", "Bibliothèque et rangements", "Dessinés au centimètre pour la pièce", "sur devis"],
  ],
  hours: [[["09:00", "18:00"]], [["09:00", "18:00"]], [["09:00", "18:00"]], [["09:00", "18:00"]], [["09:00", "18:00"]], [["10:00", "13:00"]], null],
  blocks: [
    { type: "offer", title: "Les missions", kicker: "Honoraires", text: "Honoraires TTC. Chaque mission fait l'objet d'une proposition écrite, détaillée poste par poste." },
    {
      type: "feature",
      title: "Le salon, pièce maîtresse",
      kicker: "Réalisation",
      text: "Un canapé bas, une table en pierre claire, un mur laissé nu pour accrocher la lumière de l'après-midi. Ici, le projet a consisté à enlever plutôt qu'à ajouter : moins de meubles, des matières plus justes.",
      photo: 1,
      items: [{ title: "Trois teintes, pas davantage" }, { title: "Mobilier choisi pièce par pièce" }, { title: "Lumière naturelle laissée libre" }],
    },
    {
      type: "steps",
      title: "La méthode",
      kicker: "De la première visite à la remise des clés",
      items: [
        { title: "La rencontre", text: "Une heure sur place pour voir les volumes, écouter vos habitudes et cadrer le budget. La proposition d'honoraires suit sous une semaine." },
        { title: "L'esquisse", text: "Relevé précis des lieux, puis deux hypothèses de plan. On discute, on déplace une cloison, on choisit une direction." },
        { title: "Le projet", text: "Plans définitifs, vues en 3D, planche de matières et dossier technique : tout ce qu'il faut aux artisans pour chiffrer." },
        { title: "Le chantier", text: "Une réunion par semaine, un compte rendu à chaque visite, puis la réception des travaux et la mise en place du mobilier." },
      ],
    },
    {
      type: "plans",
      title: "Trois niveaux de mission",
      kicker: "Selon votre projet",
      items: [
        { title: "Conseil", value: "190 €", text: "Une visite de deux heures pour débloquer une pièce ou un plan.", points: ["Visite sur place", "Croquis et recommandations", "Compte rendu écrit"] },
        { title: "Conception", value: "dès 45 € / m²", text: "Le projet complet sur plans, prêt à être confié aux artisans.", points: ["Plans et vues en 3D", "Choix des matières", "Dossier technique"] },
        { title: "Mission complète", value: "10 à 12 %", text: "Conception et chantier réunis, honoraires calculés sur le montant des travaux.", points: ["Consultation des artisans", "Suivi hebdomadaire", "Réception des travaux", "Mise en place du mobilier"] },
      ],
    },
    {
      type: "gallery",
      title: "Réalisations et matières",
      items: [{ title: "Le salon" }, { title: "Le plan" }, { title: "Les matières" }, { title: "L'îlot en marbre" }, { title: "Les fenêtres cintrées" }, { title: "La planche de matières" }],
    },
    {
      type: "team",
      title: "L'atelier",
      items: [
        { title: "Hélène Vellin", value: "Architecte d'intérieur", text: "Dessine chaque projet et reste votre interlocutrice jusqu'à la remise des clés." },
        { title: "Baptiste Morel", value: "Chef de projet travaux", text: "Coordonne les artisans et tient le planning du chantier, semaine après semaine." },
        { title: "Inès Carrère", value: "Décoratrice", text: "Choisit textiles, luminaires et mobilier, et compose les planches de matières." },
      ],
    },
    {
      type: "faq",
      title: "Avant de se lancer",
      items: [
        { title: "Faut-il un budget minimum ?", text: "Non. La visite conseil convient à une seule pièce. Pour une rénovation complète, comptez en général de 1 000 à 1 800 € de travaux par mètre carré, hors mobilier." },
        { title: "Travaillez-vous avec vos propres artisans ?", text: "Nous consultons des entreprises que nous connaissons, et vous restez libre de proposer les vôtres. Chaque devis vous est présenté et expliqué." },
        { title: "Combien de temps dure un projet ?", text: "Six à huit semaines d'études pour un appartement, puis trois à cinq mois de chantier selon l'ampleur des travaux." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Premier rendez-vous", text: "Une heure chez vous ou à l'atelier pour parler du lieu, de vos envies et du budget. Sans engagement." },
  ],
  photos: [
    { id: 36777547, alt: "Cuisine ouverte en chêne clair et îlot en marbre", focus: "40% 55%" },
    { id: 6070190, alt: "Salon aux tons sable, table basse en pierre claire", focus: "50% 70%" },
    { id: 5292237, alt: "Dessin d'un plan d'aménagement à la main", focus: "60% 50%" },
    { id: 4968694, alt: "Choix d'échantillons de tissu et de pierre sur un plan en marbre", focus: "55% 45%" },
    { id: 33326580, alt: "Îlot de cuisine en marbre veiné et façades en chêne", focus: "50% 60%" },
    { id: 15571770, alt: "Salon aux fenêtres cintrées, canapé vert amande" },
    { id: 19328891, alt: "Planche de matières présentée sur un plateau" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 2, title: "Le plan", text: "Tout commence à la main : circulations, rangements, place de la table." },
      { photo: 3, title: "Les matières", text: "Pierre, tissu, peinture : les échantillons se choisissent ensemble, à la lumière du jour." },
      { photo: 4, title: "La réalisation", text: "Le chantier suit le dessin au centimètre, jusqu'au veinage du marbre." },
    ],
  },
};

export default trade;
