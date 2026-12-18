import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "bistrot",
  sector: "restauration",
  name: "Bistrot",
  synonyms: ["bistrot", "bistro", "brasserie", "restaurant traditionnel", "cuisine française", "plat du jour", "bouchon", "bistronomie", "restaurant de quartier", "cuisine du marché"],
  activity: "Bistrot",
  business: { name: "Bistrot Gaspard", address: "9 rue des Petits-Carreaux", postalCode: "75002", city: "Paris", phone: "01 99 00 41 09", email: "bonjour@bistrot-gaspard.example" },
  look: { accent: "#8a2332", ink: "#1b1311", paper: "#f6efe3", font: "playfair" },
  title: "Le bistrot de quartier, à {city}",
  tagline: "Ardoise du jour, cuissons justes, vins de vignerons servis au verre.",
  intro:
    "{name} tient à peu de choses : une ardoise qui change chaque matin selon le marché, des cuissons justes, une purée montée au beurre et un jus réduit pendant des heures. Les classiques sont là toute l'année, du poireau vinaigrette au magret rôti.\n\nLa salle garde ses grandes fenêtres, ses banquettes en cuir et ses tables en bois clair. On y déjeune vite et bien en semaine, on s'y attarde le soir autour d'une bouteille choisie chez des vignerons que nous connaissons, à {city}.",
  cta: "Réserver une table",
  ctaMore: "Voir l'ardoise",
  services: [
    ["Entrées", "Œuf mayonnaise", "Œufs fermiers, mayonnaise montée à la main, ciboulette", "6 €"],
    ["Entrées", "Poireaux vinaigrette", "Poireaux fondants, vinaigrette à la moutarde, noisettes", "9 €"],
    ["Entrées", "Terrine de campagne", "Recette maison, cornichons, pain de campagne grillé", "10 €"],
    ["Plats", "Magret de canard rôti", "Endive braisée, jus court, fleur de sel", "24 €"],
    ["Plats", "Confit de canard", "Cuisse confite, purée au beurre, jus de volaille", "21 €"],
    ["Plats", "Poisson du marché", "Selon l'arrivage, légumes de saison, beurre blanc", "23 €"],
    ["Plats", "Saucisse purée", "Saucisse au couteau, purée maison, jus à l'oignon", "17 €"],
    ["Plats", "Entrecôte, frites maison", "Environ 300 g, beurre maître d'hôtel, salade", "28 €"],
    ["Fromages & desserts", "Assiette de fromages", "Trois fromages affinés, confiture de saison", "10 €"],
    ["Fromages & desserts", "Crème caramel", "Recette de famille, caramel blond", "7 €"],
    ["Fromages & desserts", "Mousse au chocolat", "Chocolat noir, servie au saladier", "8 €"],
  ],
  hours: [[["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "23:00"]], [["12:00", "15:00"], ["19:00", "23:00"]], null],
  blocks: [
    { type: "offer", title: "L'ardoise", kicker: "Cuisine du marché", text: "L'ardoise change selon le marché. Prix nets, service compris." },
    {
      type: "feature",
      title: "Le magret rôti, jus court",
      kicker: "Le plat de la maison",
      text: "Rôti sur la peau, reposé, tranché épais et servi rosé avec une endive braisée et un jus réduit. Un verre de rouge à côté, et le déjeuner est fait.",
      photo: 1,
      items: [{ title: "Canard du Sud-Ouest" }, { title: "Jus réduit en cuisine" }, { title: "Vin au verre conseillé à l'ardoise" }],
    },
    {
      type: "planning",
      title: "Les plats du jour",
      kicker: "Du lundi au samedi",
      text: "Le midi : plat du jour à 16 €, plat et dessert à 21 €.",
      items: [
        { title: "Lundi", points: ["Blanquette de veau, riz pilaf", "Tarte fine aux pommes"] },
        { title: "Mardi", points: ["Saucisse au couteau, purée", "Île flottante"] },
        { title: "Mercredi", points: ["Poulet rôti, jus et frites", "Riz au lait vanillé"] },
        { title: "Jeudi", points: ["Bœuf bourguignon, pommes vapeur", "Crème caramel"] },
        { title: "Vendredi", points: ["Poisson du marché, beurre blanc", "Tarte au citron"] },
        { title: "Samedi", points: ["Côte de bœuf pour deux", "Profiteroles au chocolat"] },
      ],
    },
    { type: "facts", items: [{ value: "46", title: "couverts en salle" }, { value: "16 €", title: "le plat du jour, le midi" }, { value: "6 j / 7", title: "du lundi au samedi" }] },
    { type: "gallery", title: "Dans la salle", items: [{ title: "Le magret rôti" }, { title: "Le coin cheminée" }, { title: "L'entrée de saison" }, { title: "Le confit de canard" }, { title: "Le poisson du marché" }, { title: "La terrasse, le soir" }] },
    {
      type: "team",
      title: "L'équipe",
      items: [
        { title: "Antoine Lemoine", value: "Chef et patron", text: "Il écrit l'ardoise chaque matin en revenant du marché." },
        { title: "Claire Vasseur", value: "Salle et cave", text: "Elle choisit les vins chez des vignerons qu'elle visite chaque hiver." },
        { title: "Samir Haddad", value: "Second de cuisine", text: "Les jus, les terrines et la purée, c'est lui." },
      ],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Choisissez le jour et l'heure : nous confirmons par téléphone. Le midi, quelques tables restent libres sans réservation." },
  ],
  photos: [
    { id: 16716574, alt: "La salle du bistrot : banquettes en cuir et grandes fenêtres", focus: "50% 60%" },
    { id: 21562983, alt: "Magret rôti tranché, endive braisée et verre de vin rouge", focus: "50% 60%" },
    { id: 16716576, alt: "Tables en bois clair près de la cheminée" },
    { id: 21562984, alt: "Entrée de saison : radis, herbes fraîches et crème légère" },
    { id: 14537662, alt: "Cuisse de canard confite nappée de son jus" },
    { id: 21562982, alt: "Poisson du marché, légumes grillés et verre de vin blanc" },
    { id: 30949734, alt: "La terrasse couverte, le soir" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 2, title: "S'installer", text: "Une banquette, une table en bois clair, la lumière des grandes fenêtres : la salle se remplit vite." },
      { photo: 3, title: "Commencer", text: "L'entrée suit le marché : légumes croquants, herbes fraîches, assaisonnement net." },
      { photo: 4, title: "Se régaler", text: "Le confit arrive doré, nappé de son jus : on sauce jusqu'à la dernière goutte." },
    ],
  },
};

export default trade;
