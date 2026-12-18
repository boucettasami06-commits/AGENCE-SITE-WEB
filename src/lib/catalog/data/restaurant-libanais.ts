import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "restaurant-libanais",
  sector: "restauration",
  name: "Restaurant libanais",
  synonyms: ["libanais", "restaurant libanais", "mezze", "mezzés", "houmous", "falafel", "chawarma", "taboulé", "cuisine du levant", "oriental", "grillades libanaises"],
  activity: "Restaurant libanais",
  business: { name: "Beit Nour", address: "18 rue Sainte", postalCode: "13001", city: "Marseille", phone: "04 65 71 13 18", email: "ahlan@beit-nour.example" },
  look: { accent: "#b0621b", ink: "#1a130d", paper: "#f7f0e3", font: "serif" },
  title: "La table libanaise de {city}",
  tagline: "Mezzés à partager, grillades au charbon et pain servi chaud.",
  intro:
    "Chez {name}, on ne commande pas un plat : on couvre la table. Houmous monté à l'huile d'olive, taboulé très vert, moutabal fumé, falafels frits à la commande : les mezzés arrivent ensemble et se partagent avec le pain encore chaud.\n\nViennent ensuite les grillades, marinées la veille et saisies au charbon de bois. À midi, la formule se sert en quarante minutes ; le soir, prenez le temps du grand mezzé, au cœur de {city}.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte",
  services: [
    ["Mezzés froids", "Houmous", "Pois chiches, tahiné, citron, huile d'olive", "7 €"],
    ["Mezzés froids", "Moutabal", "Caviar d'aubergine fumée, tahiné, grenade", "7,50 €"],
    ["Mezzés froids", "Taboulé", "Persil plat, menthe, tomate, boulgour fin, citron", "8 €"],
    ["Mezzés froids", "Feuilles de vigne", "Farcies au riz et aux herbes, six pièces", "8 €"],
    ["Mezzés chauds", "Falafels", "Fèves et pois chiches, sauce tarator, six pièces", "8 €"],
    ["Mezzés chauds", "Rakakat", "Feuilletés croustillants au fromage, quatre pièces", "8,50 €"],
    ["Mezzés chauds", "Kebbé", "Boulettes de bœuf et boulgour, pignons, quatre pièces", "9 €"],
    ["Grillades au charbon", "Chich taouk", "Brochettes de poulet mariné, crème d'ail, pickles", "18 €"],
    ["Grillades au charbon", "Kafta", "Bœuf et agneau hachés, persil, oignon, pain plat", "17 €"],
    ["Grillades au charbon", "Grillades mixtes", "Chich taouk, kafta et agneau, riz aux vermicelles", "24 €"],
    ["Desserts", "Baklawas", "Pistache, noix de cajou et pignons, quatre pièces", "7 €"],
    ["Desserts", "Mouhallabié", "Crème de lait à la fleur d'oranger, pistaches", "6,50 €"],
  ],
  hours: [null, [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "23:00"]], [["12:00", "14:30"], ["19:00", "23:00"]], [["12:00", "15:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Mezzés et grillades", text: "Les mezzés se commandent à la pièce ou en formule. Allergènes disponibles sur demande." },
    {
      type: "feature",
      title: "Le mezzé de la maison",
      kicker: "À partager",
      text: "Sept préparations servies en même temps, froides et chaudes, pour deux ou pour toute la tablée. On commence par où l'on veut : le pain fait office de couvert.",
      photo: 1,
      items: [{ title: "Pois chiches cuits et montés sur place" }, { title: "Pain libanais réchauffé à la commande" }, { title: "Huile d'olive pressée à froid" }],
    },
    {
      type: "steps",
      title: "L'ordre du mezzé",
      kicker: "Mode d'emploi",
      items: [
        { title: "Le froid", text: "Houmous, moutabal, taboulé et labné ouvrent le repas, avec le pain et les crudités." },
        { title: "Le chaud", text: "Falafels, rakakat et kebbé sortent de la friteuse au fur et à mesure, jamais avant." },
        { title: "Le gril", text: "Chich taouk et kafta arrivent sur pain plat, avec la crème d'ail et les pickles." },
        { title: "Le sucré", text: "Baklawas, mouhallabié à la fleur d'oranger et café blanc pour finir." },
      ],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Midi et soir",
      items: [
        { title: "Formule midi", value: "19 €", text: "Du mardi au vendredi, servie en quarante minutes.", points: ["Trois mezzés au choix", "Grillade ou falafels", "Café ou thé à la menthe"] },
        { title: "Mezzé à partager", value: "32 € / pers.", text: "Dès deux convives : la table couverte, sans rien avoir à choisir.", points: ["Sept mezzés froids et chauds", "Grillades mixtes", "Baklawas"] },
        { title: "Grande tablée", value: "42 € / pers.", text: "À partir de huit personnes, sur réservation.", points: ["Dix mezzés", "Agneau confit aux épices", "Desserts et café blanc"] },
      ],
    },
    {
      type: "gallery",
      title: "À table",
      items: [{ title: "Le mezzé de la maison" }, { title: "Kafta au charbon" }, { title: "Houmous à la menthe" }, { title: "Le pain, au four" }, { title: "Baklawas à la pistache" }, { title: "Les falafels" }, { title: "La vaisselle de la maison" }],
    },
    {
      type: "faq",
      title: "Avant de venir",
      items: [
        { title: "Les mezzés conviennent-ils aux végétariens ?", text: "Oui : plus de la moitié de la carte est végétarienne, et une grande partie végétalienne. Le mezzé à partager existe en version sans viande." },
        { title: "Peut-on commander à emporter ?", text: "Les mezzés et les sandwichs se commandent par téléphone et se retirent sur place, en quinze minutes environ." },
        { title: "Recevez-vous les groupes ?", text: "Oui, jusqu'à vingt personnes sur une même table. À partir de huit convives, la grande tablée se réserve quarante-huit heures à l'avance." },
        { title: "Servez-vous de l'alcool ?", text: "La carte propose des vins libanais de la Bekaa et de l'arak, servi avec glace et eau comme le veut l'usage." },
      ],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Indiquez le nombre de convives : nous confirmons la réservation par téléphone." },
  ],
  photos: [
    { id: 38431262, alt: "Mezzés partagés à table : houmous, falafels et pain pita", focus: "50% 45%" },
    { id: 14930572, alt: "Assortiment de mezzés : houmous, taboulé, feuilles de vigne et labné", focus: "55% 50%" },
    { id: 15058963, alt: "Brochettes de kafta sur pain plat, persil et citron" },
    { id: 14930604, alt: "Houmous à la menthe, grenade et pain libanais" },
    { id: 36953524, alt: "Les pains plats sortent du four à bois" },
    { id: 30945420, alt: "Baklawas à la pistache" },
    { id: 29253318, alt: "Une main saisit un falafel sur le plateau de mezzés" },
    { id: 20243912, alt: "Salades et mezzés servis dans la vaisselle de la maison" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Pois chiches", "Tahiné", "Huile d'olive", "Persil plat", "Grenade", "Sumac", "Feuilles de vigne"],
    chapters: [
      { photo: 0, title: "La table", text: "Les mezzés arrivent tous ensemble : on pioche, on partage, on recommence." },
      { photo: 4, title: "Le four", text: "Le pain est cuit au fur et à mesure et arrive chaud, gonflé de vapeur." },
      { photo: 2, title: "Le gril", text: "Kafta et chich taouk marinent la veille et se saisissent au charbon de bois." },
      { photo: 5, title: "La douceur", text: "Baklawas à la pistache et café blanc à la fleur d'oranger pour finir." },
    ],
  },
};

export default trade;
