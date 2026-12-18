import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "restaurant-italien",
  sector: "restauration",
  name: "Restaurant italien",
  synonyms: ["italien", "restaurant italien", "trattoria", "osteria", "pâtes fraîches", "pasta", "cuisine italienne", "risotto", "antipasti", "tiramisu"],
  activity: "Restaurant italien",
  business: { name: "Osteria Lunetta", address: "17 rue Bonaparte", postalCode: "06300", city: "Nice", phone: "04 65 71 33 26", email: "ciao@osteria-lunetta.example" },
  look: { accent: "#4f6b2f", ink: "#17160f", paper: "#f8f2e5", font: "dmserif" },
  title: "Pâtes fraîches du jour à {city}",
  tagline: "Pâte laminée chaque matin, sauces mijotées, cave italienne.",
  intro:
    "Chez {name}, la pâte se fait tous les matins : farine de blé dur, œufs fermiers, un long pétrissage puis le laminoir. Tagliatelles, pappardelles et raviolis passent du plan de travail à la casserole dans la journée.\n\nLes sauces prennent leur temps, elles : ragù mijoté cinq heures, pesto pilé au mortier, tomates rôties au four. On termine par un tiramisu monté le jour même et un café serré, comme dans une osteria de quartier, à {city}.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte",
  services: [
    ["Antipasti", "Burrata des Pouilles", "Tomates rôties, basilic, huile d'olive pressée à froid", "13 €"],
    ["Antipasti", "Vitello tonnato", "Veau rosé tranché fin, sauce au thon, câpres", "14 €"],
    ["Antipasti", "Planche de charcuteries", "Jambon de Parme, coppa, mortadelle, focaccia tiède", "17 €"],
    ["Pâtes fraîches", "Spaghetti al ragù", "Ragù de bœuf mijoté cinq heures, parmesan affiné", "17 €"],
    ["Pâtes fraîches", "Tagliatelles au pesto", "Basilic pilé, pignons, noix, pecorino", "16 €"],
    ["Pâtes fraîches", "Pappardelles aux cèpes", "Cèpes poêlés, ail, persil plat, beurre monté", "21 €"],
    ["Pâtes fraîches", "Raviolis ricotta et épinards", "Beurre à la sauge, zeste de citron, parmesan", "18 €"],
    ["Secondi", "Escalope à la milanaise", "Veau pané au beurre clarifié, roquette, citron", "24 €"],
    ["Secondi", "Poisson du jour à la livournaise", "Tomates, olives, câpres, pommes de terre fondantes", "25 €"],
    ["Dolci", "Tiramisu", "Mascarpone monté du jour, café serré, cacao amer", "8 €"],
    ["Dolci", "Panna cotta", "Vanille, coulis de fruits rouges", "7 €"],
  ],
  hours: [null, [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:30"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Pâtes du jour", text: "Toutes les pâtes sont faites sur place le matin même. Pâtes sans gluten sur demande." },
    {
      type: "feature",
      title: "Les spaghetti al ragù",
      kicker: "Plat signature",
      text: "Des spaghetti frais, épais, qui accrochent la sauce ; un ragù de bœuf mijoté cinq heures avec du vin rouge et un trait de lait ; du parmesan râpé au dernier moment. Le plat qui ne quitte jamais la carte.",
      photo: 1,
      items: [{ title: "Pâte fraîche du matin" }, { title: "Ragù mijoté cinq heures" }, { title: "Parmesan affiné 24 mois" }],
    },
    {
      type: "steps",
      title: "La pâte, chaque matin",
      kicker: "En cuisine",
      items: [
        { title: "Pétrir", text: "Farine de blé dur et œufs fermiers, travaillés à la main jusqu'à obtenir une pâte lisse, puis une heure de repos." },
        { title: "Laminer", text: "La pâte passe au laminoir, de plus en plus fine, avant d'être taillée en rubans ou garnie en raviolis." },
        { title: "Cuire", text: "Deux à trois minutes dans une eau très salée, puis la pâte finit sa cuisson dans la sauce, à la poêle." },
      ],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Midi et soir",
      items: [
        { title: "Pranzo", value: "19 €", text: "Le midi en semaine : la pâte du jour et un dessert.", points: ["Pâte du jour", "Tiramisu ou panna cotta", "Café"] },
        { title: "Menu osteria", value: "36 €", text: "Trois services à choisir à la carte, midi et soir.", points: ["Antipasto", "Pâte fraîche ou secondo", "Dolce"] },
        { title: "Tavolata", value: "44 € / pers.", text: "Dès six convives : les plats arrivent au centre de la table.", points: ["Antipasti à partager", "Deux pâtes au plat", "Tiramisu au saladier"] },
      ],
    },
    { type: "gallery", title: "En cuisine et à table", items: [{ title: "Spaghetti al ragù" }, { title: "Les nids de pâtes" }, { title: "Le pétrissage" }, { title: "Tagliatelles au pesto" }, { title: "À la fourchette" }, { title: "La pâte au repos" }] },
    { type: "facts", items: [{ value: "5 h", title: "de mijotage pour le ragù" }, { value: "38", title: "couverts en salle" }, { value: "6 j / 7", title: "du mardi au dimanche" }] },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Indiquez le jour, l'heure et le nombre de convives : nous confirmons par téléphone." },
  ],
  photos: [
    { id: 6287379, alt: "Pâte fraîche étalée au rouleau, œufs et tomates sur le plan de travail", focus: "55% 45%" },
    { id: 725990, alt: "Spaghetti al ragù et parmesan dans un plat en terre cuite", focus: "65% 50%" },
    { id: 6287378, alt: "Nids de pâtes fraîches sur un plan fariné" },
    { id: 6287375, alt: "Les mains pétrissent la pâte" },
    { id: 4748540, alt: "Tagliatelles au pesto, noix et parmesan" },
    { id: 31269844, alt: "Pâtes aux légumes relevées à la fourchette" },
    { id: 6287381, alt: "Pâton, nid de tagliatelles et œufs fermiers" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Blé dur", "Œufs fermiers", "Bœuf mijoté", "Tomate", "Vin rouge", "Parmesan"],
    chapters: [
      { photo: 3, title: "Le pétrissage", text: "Farine, œufs, et la force des mains : la pâte se travaille chaque matin avant le service." },
      { photo: 2, title: "Les nids", text: "Taillées puis roulées en nids, les pâtes sèchent une heure sur le bois fariné." },
      { photo: 4, title: "L'assiette", text: "Deux minutes de cuisson, un tour de poêle dans la sauce, du parmesan râpé minute." },
    ],
  },
};

export default trade;
