import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "restaurant-indien",
  sector: "restauration",
  name: "Restaurant indien",
  synonyms: ["indien", "restaurant indien", "curry", "tandoori", "naan", "biryani", "thali", "tikka masala", "cuisine indienne", "pakistanais", "végétarien indien"],
  activity: "Restaurant indien",
  business: { name: "Maison Nilaya", address: "7 rue de l'Ancien Courrier", postalCode: "34000", city: "Montpellier", phone: "04 65 71 34 07", email: "namaste@maison-nilaya.example" },
  look: { accent: "#a6245a", ink: "#141a18", paper: "#f8f0e4", font: "bodoni" },
  title: "Currys mijotés et tandoor, à {city}",
  tagline: "Épices torréfiées chaque matin, pains cuits à la commande.",
  intro:
    "Chez {name}, les épices arrivent entières. Elles sont torréfiées puis moulues chaque matin, avant de rejoindre des sauces qui mijotent plusieurs heures : poulet au beurre, dal makhani, agneau rogan josh.\n\nLe four tandoor fait le reste : naans soufflés, brochettes marinées au yaourt, paneer grillé. Chaque plat se commande doux, relevé ou fort, et la carte fait une large place aux recettes végétariennes. Midi et soir, à {city}.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte",
  services: [
    ["Pour commencer", "Samossas aux légumes", "Pomme de terre, petits pois, chutney de tamarin, deux pièces", "7 €"],
    ["Pour commencer", "Pakoras d'oignon", "Beignets à la farine de pois chiche, chutney à la menthe", "6,50 €"],
    ["Pour commencer", "Poulet tikka", "Mariné au yaourt et aux épices, cuit au tandoor", "9 €"],
    ["Currys", "Poulet au beurre", "Sauce tomate, beurre clarifié, fenugrec", "17 €"],
    ["Currys", "Agneau rogan josh", "Épaule mijotée, cardamome noire, piment du Cachemire", "19 €"],
    ["Currys", "Dal makhani", "Lentilles noires mijotées une nuit, crème", "13 €"],
    ["Currys", "Palak paneer", "Fromage frais maison, épinards, ail et gingembre", "14 €"],
    ["Tandoor et riz", "Biryani d'agneau", "Riz basmati au safran, cuit à l'étouffée", "19 €"],
    ["Tandoor et riz", "Naan au fromage", "Cuit sur la paroi du tandoor, servi brûlant", "4,50 €"],
    ["Tandoor et riz", "Naan nature ou à l'ail", "Pâte levée, beurre clarifié", "3,50 €"],
    ["Desserts et boissons", "Gulab jamun", "Beignets de lait au sirop de cardamome, deux pièces", "6,50 €"],
    ["Desserts et boissons", "Lassi à la mangue", "Yaourt battu, mangue Alphonso, 30 cl", "5,50 €"],
  ],
  hours: [
    [["12:00", "14:30"], ["19:00", "22:30"]],
    [["12:00", "14:30"], ["19:00", "22:30"]],
    [["12:00", "14:30"], ["19:00", "22:30"]],
    [["12:00", "14:30"], ["19:00", "22:30"]],
    [["12:00", "14:30"], ["19:00", "23:00"]],
    [["12:00", "14:30"], ["19:00", "23:00"]],
    [["12:00", "14:30"], ["19:00", "22:30"]],
  ],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Doux, relevé ou fort", text: "Précisez le niveau d'épices à la commande. Allergènes disponibles sur demande." },
    {
      type: "feature",
      title: "Le poulet au beurre",
      kicker: "Plat signature",
      text: "Le poulet marine une nuit dans le yaourt et les épices, passe au tandoor, puis termine sa cuisson dans une sauce tomate au beurre clarifié et au fenugrec. Doux par défaut, relevé sur demande.",
      photo: 1,
      items: [{ title: "Marinade de douze heures" }, { title: "Cuisson au tandoor, puis en sauce" }, { title: "Trois niveaux d'épices au choix" }],
    },
    {
      type: "plans",
      title: "Les menus",
      kicker: "Midi et soir",
      items: [
        { title: "Thali du midi", value: "17 €", text: "Du lundi au vendredi : un plateau complet, servi d'un seul tenant.", points: ["Deux currys du jour", "Dal, riz basmati, raïta", "Naan nature"] },
        { title: "Menu végétarien", value: "29 €", text: "Trois services sans viande ni poisson.", points: ["Samossas ou pakoras", "Palak paneer ou dal makhani", "Naan et riz", "Dessert"] },
        { title: "Menu découverte", value: "36 €", text: "Pour goûter à tout : entrées mixtes et deux currys à partager.", points: ["Assortiment tandoor", "Deux currys au choix", "Naan au fromage, riz", "Gulab jamun"] },
      ],
    },
    { type: "facts", items: [{ value: "3", title: "niveaux d'épices au choix" }, { value: "52", title: "couverts en salle" }, { value: "7 j / 7", title: "midi et soir" }] },
    {
      type: "team",
      title: "En cuisine et en salle",
      items: [
        { title: "Arjun Malhotra", value: "Chef", text: "Il compose les mélanges d'épices et veille sur les sauces." },
        { title: "Deepak Rana", value: "Tandoor", text: "Naans, brochettes et paneer : tout ce qui passe par le four, c'est lui." },
        { title: "Élise Fournier", value: "Salle", text: "Elle vous guide dans la carte et dans le choix des épices." },
      ],
    },
    {
      type: "gallery",
      title: "La maison",
      items: [{ title: "Le poulet au beurre" }, { title: "La salle" }, { title: "Biryani et épices entières" }, { title: "Le plateau d'épices" }, { title: "Chaï masala" }, { title: "Le thali du midi" }, { title: "Gulab jamun" }],
    },
    {
      type: "faq",
      title: "Avant de venir",
      items: [
        { title: "Les plats sont-ils très épicés ?", text: "Non, sauf si vous le demandez. Chaque curry se commande doux, relevé ou fort ; la version douce reste parfumée sans piquer." },
        { title: "Avez-vous des plats végétariens ou sans gluten ?", text: "Oui : une dizaine de plats végétariens, dont plusieurs végétaliens. Les currys et le riz sont sans gluten ; les naans, eux, sont à la farine de blé." },
        { title: "Peut-on commander à emporter ?", text: "Toute la carte se commande par téléphone et se retire au comptoir, dans des boîtes qui gardent les sauces au chaud." },
      ],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Choisissez votre créneau : nous vous confirmons la réservation par téléphone." },
  ],
  photos: [
    { id: 12737918, alt: "Dal makhani, naans au beurre et oignons au citron vert", focus: "60% 50%" },
    { id: 9609844, alt: "Poulet au beurre servi dans son plat en métal", focus: "50% 50%" },
    { id: 11236817, alt: "La salle : banquettes orangées et chaises cannées" },
    { id: 30748997, alt: "Biryani entouré de ses épices entières" },
    { id: 678414, alt: "Curcuma, fenouil, cannelle et anis étoilé" },
    { id: 36662612, alt: "Chaï masala servi en gobelets de terre cuite" },
    { id: 8148149, alt: "Thali : currys, riz basmati, naan et raïta" },
    { id: 18488298, alt: "Gulab jamun saupoudrés de pistache" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Tomate", "Beurre clarifié", "Fenugrec", "Garam masala", "Gingembre", "Cardamome", "Crème"],
    chapters: [
      { photo: 2, title: "La salle", text: "Banquettes, bois sombre et lumière chaude : on s'installe pour un moment." },
      { photo: 4, title: "Les épices", text: "Entières à l'arrivée, torréfiées puis moulues chaque matin en cuisine." },
      { photo: 3, title: "Le biryani", text: "Riz au safran et agneau cuits ensemble, à l'étouffée, sous un couvercle de pâte." },
    ],
  },
};

export default trade;
