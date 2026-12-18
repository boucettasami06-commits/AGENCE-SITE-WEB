import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "brunch-cafe",
  sector: "restauration",
  name: "Brunch et café",
  synonyms: ["brunch", "café", "coffee shop", "salon de thé", "café de spécialité", "petit-déjeuner", "barista", "pancakes", "latte", "torréfacteur"],
  activity: "Coffee shop et brunch",
  business: { name: "Café Mésange", address: "6 rue Sommeiller", postalCode: "74000", city: "Annecy", phone: "04 65 71 74 06", email: "bonjour@cafe-mesange.example" },
  look: { accent: "#2f6b4f", ink: "#14201a", paper: "#f8f4ea", font: "grotesk" },
  title: "Brunch et café de spécialité à {city}",
  tagline: "Café de spécialité toute la semaine, brunch maison samedi et dimanche.",
  intro:
    "{name} est un café de quartier où l'on vient pour un espresso au comptoir comme pour une matinée entière près de la fenêtre. Le café arrive en grains d'un torréfacteur artisanal, le lait est entier ou végétal, et chaque tasse est préparée à la demande.\n\nEn cuisine, tout est fait sur place : pancakes, œufs pochés, granola, brioche perdue. En semaine, la carte se commande à toute heure ; samedi et dimanche, place au brunch complet, servi en deux services à {city}.",
  cta: "Réserver pour le brunch",
  ctaMore: "Voir la carte",
  services: [
    ["Cafés", "Espresso", "Origine du moment, extraction courte", "2,50 €"],
    ["Cafés", "Flat white", "Double ristretto, lait micro-moussé", "4,50 €"],
    ["Cafés", "Café filtre", "Méthode douce, origine unique, 25 cl", "4,50 €"],
    ["Cafés", "Latte matcha ou chaï", "Lait entier ou boisson d'avoine", "5 €"],
    ["Salé", "Tartine avocat, œuf poché", "Pain au levain, pickles d'oignon, sésame", "12 €"],
    ["Salé", "Œufs Bénédicte", "Muffin maison, hollandaise, lard fumé ou saumon", "14 €"],
    ["Salé", "Œufs brouillés", "Champignons poêlés, herbes fraîches, pain grillé", "11 €"],
    ["Sucré", "Pancakes", "Fruits rouges, sirop d'érable, beurre salé", "11 €"],
    ["Sucré", "Granola maison", "Yaourt fermier, fruits de saison, miel", "8 €"],
    ["Sucré", "Brioche perdue", "Caramel au beurre salé, crème crue", "10 €"],
    ["Sucré", "Pâtisserie du jour", "Banana bread, cookie ou cake au citron", "4 €"],
  ],
  hours: [null, [["08:00", "17:00"]], [["08:00", "17:00"]], [["08:00", "17:00"]], [["08:00", "17:00"]], [["09:00", "17:00"]], [["09:30", "16:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "À toute heure", text: "Laits végétaux sans supplément. Carte salée servie jusqu'à 15 h. Allergènes disponibles au comptoir." },
    {
      type: "feature",
      title: "Le brunch complet",
      kicker: "Samedi et dimanche",
      text: "Une boisson chaude, un jus pressé, une assiette salée, une douceur : le brunch arrive en une fois sur la table et se partage volontiers. Tout sort de notre cuisine, du granola à la hollandaise.",
      photo: 1,
      items: [{ title: "Œufs pochés à la commande" }, { title: "Jus pressés à la minute" }, { title: "Pain au levain d'un boulanger voisin" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Matin et week-end",
      items: [
        { title: "Petit-déjeuner", value: "9 €", text: "En semaine, jusqu'à 11 h 30.", points: ["Boisson chaude", "Jus pressé", "Tartines ou granola"] },
        { title: "Brunch", value: "26 €", text: "Le week-end, en deux services.", points: ["Boisson chaude et jus pressé", "Assiette salée au choix", "Pancakes ou granola"] },
        { title: "Brunch enfant", value: "13 €", text: "Jusqu'à dix ans.", points: ["Chocolat chaud ou jus", "Œufs brouillés", "Mini pancakes"] },
      ],
    },
    {
      type: "planning",
      title: "La semaine au café",
      kicker: "Du mardi au dimanche",
      items: [
        { title: "Mardi", points: ["08:00 · Petit-déjeuner", "12:00 · Carte salée"] },
        { title: "Mercredi", points: ["08:00 · Petit-déjeuner", "12:00 · Carte salée", "15:30 · Goûter maison"] },
        { title: "Jeudi", points: ["08:00 · Petit-déjeuner", "12:00 · Carte salée"] },
        { title: "Vendredi", points: ["08:00 · Petit-déjeuner", "12:00 · Carte salée", "16:00 · Dégustation de filtres"] },
        { title: "Samedi", points: ["09:00 · Cafés et pâtisseries", "10:00 · Brunch, premier service", "12:30 · Brunch, second service"] },
        { title: "Dimanche", points: ["10:00 · Brunch, premier service", "12:30 · Brunch, second service"] },
      ],
    },
    { type: "facts", items: [{ value: "2", title: "services de brunch" }, { value: "1 h 45", title: "par table le week-end" }, { value: "6 j / 7", title: "du mardi au dimanche" }] },
    {
      type: "gallery",
      title: "Au café",
      items: [{ title: "Le brunch complet" }, { title: "La salle, côté fenêtres" }, { title: "Le comptoir" }, { title: "Le lait, versé à la main" }, { title: "Pancakes et œufs au plat" }, { title: "Cappuccinos et bol de fruits" }, { title: "Tartines avocat, œufs pochés" }],
    },
    { type: "booking", mode: "table", title: "Réserver pour le brunch", text: "Le brunch du week-end se réserve. En semaine, les tables sont libres, sans réservation." },
  ],
  photos: [
    { id: 4063728, alt: "Cappuccino et tartine à l'œuf poché sur une table en bois", focus: "65% 65%" },
    { id: 3838633, alt: "Table de brunch : œufs au lard, tartine garnie, bol de fruits et cafés" },
    { id: 4063732, alt: "La salle baignée de lumière, grandes fenêtres et suspensions" },
    { id: 4063731, alt: "Le comptoir : machine à espresso et viennoiseries sous cloche" },
    { id: 30226594, alt: "Lait versé dans un cappuccino" },
    { id: 17950484, alt: "Pancakes aux fruits rouges, œufs au plat et granola" },
    { id: 3838634, alt: "Deux cappuccinos et un bol de fruits près de la vitre" },
    { id: 3838628, alt: "Tartines d'avocat et œufs pochés, vues de dessus" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Œufs au plat", "Lard fumé", "Pancakes", "Avocat", "Fruits frais", "Cappuccino"],
    chapters: [
      { photo: 2, title: "Le lieu", text: "De grandes fenêtres, des tables en bois clair : la lumière du matin fait le décor." },
      { photo: 3, title: "Le comptoir", text: "Espresso, filtre ou flat white : chaque tasse est préparée à la demande." },
      { photo: 0, title: "La table", text: "Une tartine, un cappuccino, et tout le temps qu'il faut pour les finir." },
    ],
  },
};

export default trade;
