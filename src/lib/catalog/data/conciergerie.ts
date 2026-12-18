import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "conciergerie",
  sector: "services",
  name: "Conciergerie",
  synonyms: ["conciergerie", "conciergerie airbnb", "location saisonnière", "gestion locative saisonnière", "meublé de tourisme", "location courte durée", "ménage location", "remise des clés", "gestion de résidence secondaire", "accueil voyageurs"],
  activity: "Conciergerie de locations saisonnières",
  business: { name: "Les Clés de la Baie", address: "11 rue Bonaparte", postalCode: "06300", city: "Nice", phone: "04 65 71 06 11", email: "bonjour@cles-de-la-baie.example" },
  look: { accent: "#8a651c", ink: "#16140f", paper: "#f6f3ec", font: "bodoni" },
  title: "Votre location saisonnière, gérée de A à Z",
  tagline: "Annonce, accueil des voyageurs, ménage et linge : vous n'avez plus à vous en occuper.",
  intro:
    "{name} prend en charge votre appartement ou votre villa à {city} et sur la côte voisine : création de l'annonce, réglage des prix, échanges avec les voyageurs, remise des clés, ménage, linge et petites réparations.\n\nVous gardez la main sur votre calendrier et bloquez les dates que vous souhaitez. Chaque mois, vous recevez un relevé clair : nuits louées, revenus, frais, interventions réalisées. Pour une résidence secondaire inoccupée, nous assurons aussi les visites de contrôle et la garde des clés.",
  cta: "Confier mon logement",
  ctaMore: "Voir les formules",
  services: [
    ["Location saisonnière", "Gestion complète", "Annonce, voyageurs, ménage, linge, maintenance", "20 % des loyers"],
    ["Location saisonnière", "Création de l'annonce", "Reportage photo, texte, réglage des prix", "290 €"],
    ["Location saisonnière", "Accueil des voyageurs", "Remise des clés en personne ou arrivée autonome", "35 €"],
    ["Location saisonnière", "Panier d'accueil", "Produits du marché déposés avant l'arrivée", "dès 28 €"],
    ["Entretien", "Ménage entre deux séjours", "Selon la surface, produits fournis", "dès 55 €"],
    ["Entretien", "Linge de maison", "Draps et serviettes blanchis, lits faits à l'arrivée", "12 € / pers."],
    ["Entretien", "Grand ménage de saison", "Vitres, terrasse, literie, avant l'été", "dès 180 €"],
    ["Entretien", "Petite maintenance", "Ampoule, joint, serrure : intervention sous 48 heures", "45 € / h"],
    ["Résidence secondaire", "Garde des clés", "Un jeu conservé au coffre, remis aux personnes autorisées", "15 € / mois"],
    ["Résidence secondaire", "Visite de contrôle", "Aération, courrier, compte rendu avec photos", "30 €"],
    ["Résidence secondaire", "Préparation avant votre venue", "Ménage, lits faits, courses déposées", "dès 95 €"],
  ],
  hours: [[["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["10:00", "17:00"]]],
  blocks: [
    { type: "offer", title: "Les prestations", kicker: "À la carte ou en gestion complète", text: "Commission calculée sur les loyers encaissés, hors frais de ménage réglés par les voyageurs. Aucun frais d'entrée, contrat résiliable à tout moment, en prévenant un mois à l'avance." },
    {
      type: "feature",
      title: "Un logement prêt à chaque arrivée",
      kicker: "Entre deux séjours",
      text: "Ménage complet, lits faits, linge blanchi, produits d'accueil renouvelés. Avant chaque arrivée, l'intendante contrôle le logement pièce par pièce et vous signale ce qui doit être réparé ou remplacé.",
      photo: 1,
      items: [{ title: "Contrôle en quarante points" }, { title: "Linge fourni et blanchi" }, { title: "Photos envoyées après chaque passage" }],
    },
    {
      type: "plans",
      title: "Trois formules",
      kicker: "Selon votre besoin",
      items: [
        { title: "À la carte", value: "dès 35 €", text: "Vous gérez vos réservations, nous intervenons sur place.", points: ["Remise des clés", "Ménage et linge", "Facturation au passage"] },
        { title: "Gestion complète", value: "20 %", text: "Tout est pris en charge, de l'annonce au départ des voyageurs.", points: ["Annonce et prix", "Échanges avec les voyageurs", "Ménage, linge, maintenance", "Relevé mensuel"] },
        { title: "Résidence secondaire", value: "dès 90 € / mois", text: "Votre logement est surveillé et prêt quand vous arrivez.", points: ["Deux visites par mois", "Garde des clés", "Préparation avant votre venue"] },
      ],
    },
    {
      type: "steps",
      title: "Démarrer en quatre étapes",
      kicker: "Comment cela se passe",
      items: [
        { title: "La visite", text: "Nous venons voir le logement, relevons ce qui manque et estimons avec vous un prix par nuit selon la saison." },
        { title: "La mise en place", text: "Inventaire, double des clés, linge, reportage photo et rédaction de l'annonce. Comptez dix jours." },
        { title: "Les séjours", text: "Nous répondons aux voyageurs, les accueillons et préparons le logement entre deux réservations." },
        { title: "Le relevé", text: "Chaque début de mois : nuits louées, loyers encaissés, frais et interventions, puis virement de votre part." },
      ],
    },
    {
      type: "zone",
      title: "Secteur d'intervention",
      kicker: "De Cagnes à Èze",
      text: "Nos équipes sont sur place en moins de quarante minutes, sept jours sur sept pendant la saison.",
      items: [{ title: "Nice" }, { title: "Villefranche-sur-Mer" }, { title: "Beaulieu-sur-Mer" }, { title: "Saint-Jean-Cap-Ferrat" }, { title: "Èze" }, { title: "Saint-Laurent-du-Var" }, { title: "Cagnes-sur-Mer" }],
    },
    {
      type: "faq",
      title: "Questions de propriétaires",
      kicker: "Avant de vous lancer",
      items: [
        { title: "Quelles démarches faut-il faire ?", text: "La location meublée de tourisme se déclare en mairie et peut être soumise à autorisation selon le logement. Nous vous indiquons les démarches à faire avant la première réservation." },
        { title: "Puis-je occuper mon logement quand je veux ?", text: "Oui. Vous bloquez vos dates dans le calendrier partagé ; nous préparons le logement pour votre arrivée." },
        { title: "Qui paie le ménage ?", text: "Les frais de ménage sont facturés aux voyageurs à chaque séjour. Seul le grand ménage de saison reste à votre charge." },
        { title: "Que se passe-t-il en cas de dégât ?", text: "Un état du logement est fait à chaque départ. Nous montons le dossier auprès de la plateforme ou de l'assurance et faisons intervenir un artisan." },
      ],
    },
    { type: "booking", mode: "devis", title: "Confier mon logement", text: "Décrivez votre logement et la formule envisagée : nous vous rappelons pour fixer une visite et vous remettre un devis." },
  ],
  photos: [
    { id: 31989061, alt: "Trousseau de clés tenu devant la porte d'un appartement", focus: "55% 40%" },
    { id: 6782569, alt: "Séjour et cuisine ouverte, prêts à accueillir des voyageurs", focus: "50% 55%" },
    { id: 6782567, alt: "Chambre préparée, lit fait et bouquet sur le chevet" },
    { id: 4239031, alt: "Dépoussiérage d'un miroir avant une arrivée" },
    { id: 3682240, alt: "Oreillers et linge de lit blancs" },
    { id: 6782571, alt: "Salle de bain, baignoire et produits d'accueil" },
    { id: 7642000, alt: "Remise d'un trousseau de clés de la main à la main" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 3, title: "Préparer", text: "Ménage complet, linge frais, contrôle pièce par pièce avant chaque arrivée." },
      { photo: 6, title: "Accueillir", text: "Les clés sont remises en main propre, avec les bonnes adresses du quartier." },
      { photo: 2, title: "Séjourner", text: "Vos voyageurs trouvent un logement prêt ; vous, un relevé clair en fin de mois." },
    ],
  },
};

export default trade;
