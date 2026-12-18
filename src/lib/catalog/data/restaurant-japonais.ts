import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "restaurant-japonais",
  sector: "restauration",
  name: "Restaurant japonais",
  synonyms: ["japonais", "sushi", "sushis", "restaurant japonais", "ramen", "izakaya", "maki", "sashimi", "omakase", "yakitori", "bento"],
  activity: "Restaurant japonais",
  business: { name: "Maison Kaito", address: "14 rue des Tanneurs", postalCode: "69002", city: "Lyon", phone: "04 65 71 20 14", email: "bonjour@maison-kaito.example" },
  look: { accent: "#c8553d", ink: "#0e0f12", paper: "#f4f0e8", font: "instrument" },
  title: "Le comptoir japonais de {city}",
  tagline: "Sushis taillés à la commande, douze places au comptoir.",
  intro:
    "Chez {name}, le poisson arrive chaque matin et se travaille devant vous. Le riz est assaisonné tiède, la découpe se fait à la commande, et chaque pièce part du comptoir dès qu'elle est prête.\n\nÀ midi, la formule déjeuner se sert en trente minutes. Le soir, laissez le chef composer : sept services, du plus délicat au plus intense, à {city}.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte",
  services: [
    ["Pour commencer", "Edamame au sel fumé", "Fèves de soja tièdes, fleur de sel fumée", "5 €"],
    ["Pour commencer", "Gyoza grillés", "Porc et gingembre, sauce ponzu maison, six pièces", "9 €"],
    ["Pour commencer", "Tataki de bœuf", "Bœuf saisi, oignon nouveau, sésame torréfié", "13 €"],
    ["Sushis & sashimis", "Nigiri saumon label rouge", "Deux pièces, riz tiède vinaigré", "7 €"],
    ["Sushis & sashimis", "Sashimi de thon rouge", "Six tranches, wasabi frais râpé", "16 €"],
    ["Sushis & sashimis", "Plateau du chef", "Dix-huit pièces choisies selon l'arrivage", "34 €"],
    ["Plats chauds", "Ramen shoyu", "Bouillon douze heures, porc chashu, œuf mollet", "15 €"],
    ["Plats chauds", "Donburi d'anguille", "Anguille laquée, riz, pickles maison", "19 €"],
    ["Desserts", "Mochi glacé", "Thé matcha ou sésame noir, deux pièces", "7 €"],
    ["Desserts", "Cheesecake au yuzu", "Biscuit sablé, crème légère au yuzu", "8 €"],
  ],
  hours: [null, [["12:00", "14:15"], ["19:00", "22:15"]], [["12:00", "14:15"], ["19:00", "22:15"]], [["12:00", "14:15"], ["19:00", "22:15"]], [["12:00", "14:15"], ["19:00", "22:45"]], [["12:00", "14:30"], ["19:00", "22:45"]], [["19:00", "22:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Selon l'arrivage", text: "Carte renouvelée chaque semaine. Allergènes disponibles sur demande." },
    {
      type: "feature",
      title: "Le plateau du chef",
      kicker: "Plat signature",
      text: "Dix-huit pièces composées selon la pêche du jour : nigiris, sashimis et makis, servis dans l'ordre où le chef conseille de les déguster.",
      photo: 1,
      items: [{ title: "Poisson livré chaque matin" }, { title: "Riz assaisonné tiède, à la commande" }, { title: "Wasabi frais râpé devant vous" }],
    },
    {
      type: "plans",
      title: "Les menus",
      kicker: "Midi et soir",
      items: [
        { title: "Déjeuner", value: "22 €", text: "Du mardi au samedi, servi en trente minutes.", points: ["Soupe miso", "Huit pièces du jour", "Thé vert"] },
        { title: "Omakase", value: "68 €", text: "Sept services choisis par le chef, au comptoir.", points: ["Amuse-bouche", "Sashimis et nigiris", "Plat chaud", "Dessert"] },
        { title: "Accord saké", value: "+ 28 €", text: "Quatre sakés servis avec le menu Omakase.", points: ["Junmai", "Ginjo", "Nigori"] },
      ],
    },
    { type: "facts", items: [{ value: "12", title: "places au comptoir" }, { value: "30 min", title: "pour la formule déjeuner" }, { value: "Mar. → Dim.", title: "midi et soir" }] },
    { type: "gallery", title: "Au comptoir", items: [{ title: "Le plateau du chef" }, { title: "Nigiris du jour" }, { title: "Saumon et maki" }, { title: "Le geste" }, { title: "En cuisine" }] },
    {
      type: "faq",
      title: "Avant de venir",
      items: [
        { title: "Faut-il réserver ?", text: "Oui pour le comptoir, qui ne compte que douze places. En salle, les tables se libèrent plus facilement à midi." },
        { title: "Proposez-vous des plats à emporter ?", text: "Les plateaux et les donburis se commandent par téléphone et se retirent sur place." },
        { title: "Y a-t-il des options végétariennes ?", text: "Oui : makis de légumes, tofu grillé et un ramen au bouillon de champignons." },
      ],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Choisissez votre créneau : nous vous confirmons la réservation par téléphone." },
  ],
  photos: [
    { id: 9424910, alt: "Comptoir du restaurant, le chef à l'œuvre", focus: "55% 60%" },
    { id: 31393439, alt: "Plateau du chef : sushis, sashimis et makis", focus: "50% 50%" },
    { id: 2098143, alt: "Nigiris servis sur une assiette longue" },
    { id: 31415302, alt: "Nigiri de saumon et maki sur ardoise" },
    { id: 16388598, alt: "Le chef passe un sushi à la flamme" },
    { id: 35333667, alt: "Le chef dresse une assiette au comptoir" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Thon rouge", "Saumon label rouge", "Riz vinaigré", "Wasabi frais", "Algue nori", "Sésame"],
    chapters: [
      { photo: 0, title: "Le comptoir", text: "Douze places face au chef : la meilleure table de la maison." },
      { photo: 3, title: "Le geste", text: "Chaque pièce est taillée et pressée à la commande, jamais à l'avance." },
      { photo: 2, title: "L'assiette", text: "Servie dans l'ordre où elle se déguste, du plus délicat au plus intense." },
    ],
  },
};

export default trade;
