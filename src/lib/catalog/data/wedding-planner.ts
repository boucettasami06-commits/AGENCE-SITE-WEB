import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "wedding-planner",
  sector: "creatifs",
  name: "Wedding planner",
  synonyms: ["wedding planner", "organisatrice de mariage", "organisation de mariage", "mariage", "coordination jour j", "décoration de mariage", "wedding designer", "cérémonie laïque", "organisateur de mariage", "scénographie de mariage"],
  activity: "Wedding planner : organisation de mariages",
  business: { name: "Les Beaux Lendemains", address: "11 rue Bonaparte", postalCode: "06300", city: "Nice", phone: "04 65 71 33 60", email: "bonjour@beaux-lendemains.example" },
  look: { accent: "#506b47", ink: "#121611", paper: "#f6f3ec", font: "playfair" },
  title: "Vous dites oui, on s'occupe du reste",
  tagline: "Organisation, coordination et décoration de mariages à {city}.",
  intro:
    "{name} organise des mariages à {city} et dans la région, de la recherche du lieu au dernier morceau de la soirée. Budget, prestataires, planning, décoration : tout est tenu dans un seul dossier, que vous pouvez consulter à tout moment.\n\nLe jour venu, une coordinatrice est sur place avant le premier livreur et repart après le dernier invité. Vous n'avez ni téléphone à décrocher ni horaire à surveiller : seulement votre journée à vivre.",
  cta: "Parler de votre mariage",
  ctaMore: "Voir les formules",
  services: [
    ["Organisation", "Organisation complète", "Du lieu au jour J, douze à dix-huit mois d'accompagnement", "dès 4 900 €"],
    ["Organisation", "Organisation partielle", "Vous avez commencé : nous reprenons le dossier en cours", "dès 2 800 €"],
    ["Organisation", "Recherche de lieu", "Trois lieux visités avec vous, selon vos critères", "650 €"],
    ["Coordination", "Coordination du jour J", "Reprise du dossier six semaines avant, présence sur place", "dès 1 500 €"],
    ["Coordination", "Coordination week-end", "Dîner de la veille, jour J et brunch du lendemain", "dès 2 300 €"],
    ["Décoration", "Scénographie", "Planche d'inspiration, plan de salle, choix des fleurs", "dès 900 €"],
    ["Décoration", "Installation et démontage", "Mise en place le matin, rangement dans la nuit", "dès 600 €"],
    ["Décoration", "Papeterie", "Faire-part, menus et plan de table assortis", "sur devis"],
    ["À la carte", "Rendez-vous conseil", "Deux heures pour structurer votre organisation", "150 €"],
    ["À la carte", "Cérémonie laïque", "Écriture du déroulé, accompagnement des intervenants", "dès 700 €"],
  ],
  hours: [[["09:30", "18:00"]], [["09:30", "18:00"]], [["09:30", "18:00"]], [["09:30", "18:00"]], [["09:30", "18:00"]], null, null],
  blocks: [
    { type: "offer", title: "Les prestations", kicker: "Honoraires fixes", text: "Honoraires TTC, fixés à la signature. Les rendez-vous ont lieu en semaine, le samedi étant réservé aux mariages." },
    {
      type: "feature",
      title: "Le jour J, quelqu'un veille",
      kicker: "Coordination",
      text: "Pendant que vous vous préparez, la coordinatrice accueille le fleuriste, vérifie chaque table face au plan, cale le traiteur sur l'horaire de la cérémonie et garde un œil sur le ciel. Vous n'apprenez les imprévus qu'une fois réglés.",
      photo: 1,
      items: [{ title: "Un déroulé minute par minute, partagé avec tous" }, { title: "Un seul numéro pour les prestataires" }, { title: "Une solution de repli prête en cas de pluie" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Selon l'avancée de vos préparatifs",
      items: [
        { title: "Jour J", value: "1 500 €", text: "Vous avez tout organisé : nous prenons le relais six semaines avant.", points: ["Reprise du dossier", "Repérage sur le lieu", "Présence de 9 h à 2 h"] },
        { title: "Partielle", value: "2 800 €", text: "Le lieu et la date sont choisis, il reste des prestataires à trouver.", points: ["Cinq prestataires à trouver", "Suivi du budget", "Coordination du jour J"] },
        { title: "Complète", value: "4 900 €", text: "Tout reste à faire : nous avançons ensemble, du lieu à la soirée.", points: ["Recherche du lieu", "Tous les prestataires", "Scénographie", "Coordination du jour J"] },
      ],
    },
    {
      type: "steps",
      title: "Douze mois, quatre étapes",
      kicker: "Le calendrier",
      items: [
        { title: "Douze mois avant", text: "Premier échange, budget posé poste par poste, visite des lieux et réservation de la date." },
        { title: "Neuf mois avant", text: "Traiteur, photographe, musique, fleurs : deux ou trois propositions par poste, rencontrées avec vous." },
        { title: "Trois mois avant", text: "Décoration arrêtée, plan de table, hébergement des invités et déroulé complet de la journée." },
        { title: "Le jour J", text: "Installation dès le matin, accueil des prestataires, respect des horaires : vous ne gérez plus rien." },
      ],
    },
    {
      type: "team",
      title: "Vos interlocutrices",
      items: [
        { title: "Camille Ferrand", value: "Organisatrice", text: "Suit votre dossier de la première rencontre au lendemain du mariage." },
        { title: "Lucie Bianchi", value: "Coordinatrice du jour J", text: "Présente sur place du matin à la nuit, déroulé en main." },
        { title: "Théo Marchetti", value: "Scénographe", text: "Dessine les tables, les fleurs et la lumière, puis dirige l'installation." },
      ],
    },
    {
      type: "gallery",
      title: "Quelques mariages",
      items: [{ title: "La dernière vérification" }, { title: "Les longues tables" }, { title: "La clairière" }, { title: "Le dîner" }, { title: "Sous les guirlandes" }, { title: "Le détail" }],
    },
    {
      type: "faq",
      title: "Vos questions",
      items: [
        { title: "Quand faut-il vous contacter ?", text: "Douze à dix-huit mois avant la date, surtout pour un samedi d'été. La coordination du jour J peut se décider jusqu'à trois mois avant." },
        { title: "Touchez-vous des commissions des prestataires ?", text: "Non. Nos honoraires sont fixés au départ, et les remises obtenues auprès des prestataires vous reviennent intégralement." },
        { title: "Pouvons-nous garder nos propres prestataires ?", text: "Bien sûr. Nous travaillons avec ceux que vous avez choisis et complétons seulement là où il manque quelqu'un." },
      ],
    },
    { type: "booking", mode: "contact", title: "Racontez-nous votre projet", text: "Date envisagée, nombre d'invités, idées de lieu : écrivez-nous quelques lignes, nous vous rappelons pour un premier échange offert." },
  ],
  photos: [
    { id: 37710451, alt: "Cérémonie dressée sous une verrière, arbres de fleurs blanches", focus: "50% 45%" },
    { id: 31985705, alt: "Dernières vérifications autour d'une table fleurie", focus: "35% 40%" },
    { id: 38545968, alt: "Longues tables blanches dressées dans un jardin", focus: "55% 45%" },
    { id: 11433914, alt: "Chaises blanches et arche fleurie dans une clairière", focus: "50% 60%" },
    { id: 35985242, alt: "Dîner du soir, tables de fleurs blanches et de feuillage", focus: "50% 60%" },
    { id: 20281151, alt: "Dîner entre invités sous les arbres et les guirlandes", focus: "50% 70%" },
    { id: 30539610, alt: "Détail d'une table dressée sous une pergola", focus: "50% 70%" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 1, title: "La mise en place", text: "Chaque table est vérifiée face au plan avant l'arrivée du premier invité." },
      { photo: 3, title: "La cérémonie", text: "Les chaises alignées, l'arche fleurie, la musique prête : il ne manque plus que vous." },
      { photo: 4, title: "Le dîner", text: "Bougies allumées, service calé sur les discours : la soirée suit son cours sans vous solliciter." },
    ],
  },
};

export default trade;
