import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "spa",
  sector: "beaute",
  name: "Spa",
  synonyms: ["spa", "sauna", "hammam", "jacuzzi", "bain bouillonnant", "centre de bien-être", "espace détente", "balnéo", "day spa", "spa privatif", "soins spa"],
  activity: "Spa et espace bien-être",
  business: { name: "Les Bains Céladon", address: "6 avenue d'Albigny", postalCode: "74000", city: "Annecy", phone: "04 65 71 06 74", email: "accueil@bains-celadon.example" },
  look: { accent: "#27666b", ink: "#101516", paper: "#eef0ec", font: "bodoni" },
  title: "Bassin chaud, sauna et soins à {city}",
  tagline: "Deux heures de pierre, de bois et d'eau à 34 °C, sur réservation.",
  intro:
    "{name} tient en quelques pièces : un bassin de pierre où l'eau reste à 34 °C, une cascade pour les épaules, un sauna en bois clair et un salon de repos autour du feu. On y entre par créneaux de deux heures, douze personnes au plus, pour que le lieu reste silencieux.\n\nLes soins se réservent en complément ou seuls : massages à l'huile tiède, gommages, soin du visage. Peignoir, serviette et sandales vous attendent au vestiaire ; il suffit d'apporter un maillot de bain. À deux pas du lac, à {city}.",
  cta: "Réserver un créneau",
  ctaMore: "Voir les formules",
  services: [
    ["Accès au spa", "Parcours deux heures", "Bassin, cascade, sauna et salon de repos, linge fourni", "42 €"],
    ["Accès au spa", "Parcours en semaine", "Du lundi au jeudi avant 16 h, deux heures", "34 €"],
    ["Accès au spa", "Privatisation à deux", "Le spa pour vous seuls pendant une heure trente", "190 €"],
    ["Massages", "Massage relaxant", "Corps entier, huile tiède, 50 minutes", "88 €"],
    ["Massages", "Massage profond", "Pressions lentes et appuyées, 80 minutes", "128 €"],
    ["Massages", "Dos, nuque et épaules", "Le soin court à ajouter à un parcours, 25 minutes", "48 €"],
    ["Soins", "Gommage du corps", "Sel fin et huile de pépins de raisin, 30 minutes", "52 €"],
    ["Soins", "Enveloppement", "Argile tiède sous couverture chauffante, 30 minutes", "48 €"],
    ["Soins", "Soin du visage", "Nettoyage, modelage et masque, 60 minutes", "82 €"],
  ],
  hours: [[["11:00", "20:00"]], [["11:00", "20:00"]], [["11:00", "20:00"]], [["11:00", "21:00"]], [["10:00", "22:00"]], [["10:00", "22:00"]], [["10:00", "19:00"]]],
  blocks: [
    { type: "offer", title: "Accès et soins", kicker: "La carte", text: "Tout soin de 50 minutes ou plus donne accès au parcours pendant une heure, avant le rendez-vous." },
    {
      type: "feature",
      title: "Le bassin de pierre",
      kicker: "Le cœur du lieu",
      text: "Une eau maintenue à 34 °C, des banquettes immergées et une cascade large pour dénouer la nuque. La lumière est rasante, le sol tiède, et l'on n'entend que l'eau.",
      photo: 1,
      items: [{ title: "Eau à 34 °C toute l'année" }, { title: "Cascade et banquettes immergées" }, { title: "Douze personnes au plus par créneau" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Seul ou à deux",
      items: [
        { title: "Parcours", value: "42 €", text: "Deux heures entre bassin, sauna et salon de repos.", points: ["Peignoir et serviette fournis", "Tisane au salon de repos"] },
        { title: "Parcours et massage", value: "118 €", text: "Deux heures de spa, puis cinquante minutes de massage relaxant.", points: ["Accès de deux heures", "Massage de 50 minutes", "Tisane et fruits secs"] },
        { title: "Soirée à deux", value: "190 €", text: "Le spa privatisé une heure trente, le vendredi ou le samedi soir.", points: ["Spa pour vous seuls", "Boisson sans alcool offerte", "Créneaux de 19 h et 20 h 30"] },
      ],
    },
    { type: "facts", items: [{ value: "34 °C", title: "température du bassin" }, { value: "12", title: "personnes par créneau" }, { value: "16 ans", title: "âge minimum d'accès" }] },
    {
      type: "steps",
      title: "Votre venue",
      kicker: "Deux heures",
      items: [
        { title: "L'arrivée", text: "Présentez-vous dix minutes avant. Peignoir, serviette et sandales vous sont remis au vestiaire." },
        { title: "Le chaud", text: "Dix à quinze minutes de sauna, une douche fraîche, puis un temps de repos avant de recommencer." },
        { title: "L'eau", text: "Le bassin et sa cascade, aussi longtemps que vous le souhaitez pendant votre créneau." },
        { title: "Le repos", text: "Une tisane près du feu, dans le salon, avant de regagner le vestiaire." },
      ],
    },
    {
      type: "gallery",
      title: "Les lieux",
      items: [{ title: "La cascade" }, { title: "Le sauna" }, { title: "Les pierres chaudes" }, { title: "Le massage" }, { title: "Le feu du salon" }, { title: "Les fauteuils de repos" }, { title: "L'huile tiède" }],
    },
    {
      type: "faq",
      title: "Bon à savoir",
      items: [
        { title: "Que faut-il apporter ?", text: "Un maillot de bain, c'est tout. Peignoir, serviette, sandales, gel douche et sèche-cheveux sont à disposition." },
        { title: "Le spa est-il accessible aux femmes enceintes ?", text: "Le sauna et le bassin chaud sont déconseillés pendant la grossesse. Demandez l'accord de votre médecin ; un massage adapté peut être proposé à partir du quatrième mois." },
        { title: "Peut-on annuler une réservation ?", text: "Oui, sans frais jusqu'à 24 heures avant le créneau. Passé ce délai, la réservation reste due mais peut être offerte à un proche." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Réserver un créneau", text: "Choisissez la date, l'heure et le nombre de personnes : nous confirmons votre réservation par téléphone." },
  ],
  photos: [
    { id: 6667425, alt: "Bassin d'eau chaude entouré de murs en pierre, lumière rasante", focus: "50% 55%" },
    { id: 6667430, alt: "Cascade d'eau tombant dans le bassin bouillonnant", focus: "65% 50%" },
    { id: 8092430, alt: "Intérieur d'un sauna en bois clair, seaux et banquettes", focus: "50% 55%" },
    { id: 6667422, alt: "Pierres du poêle de sauna dans leur panier de fonte" },
    { id: 10894308, alt: "Massage du dos à l'huile, lumière tamisée", focus: "60% 50%" },
    { id: 6667420, alt: "Flammes dans la cheminée du salon de repos" },
    { id: 6667418, alt: "Deux fauteuils de repos en osier, murs de pierre claire" },
    { id: 10894305, alt: "Huile tiède versée dans les mains avant un massage" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 2, title: "Le sauna", text: "Bois clair, chaleur sèche : dix minutes suffisent pour relâcher les épaules." },
      { photo: 1, title: "La cascade", text: "L'eau tombe en nappe large sur la nuque, dans un bassin à 34 °C." },
      { photo: 4, title: "Le soin", text: "En cabine, un massage à l'huile tiède prolonge la détente." },
      { photo: 5, title: "Le repos", text: "Une tisane près du feu, sans regarder l'heure, avant de repartir." },
    ],
  },
};

export default trade;
