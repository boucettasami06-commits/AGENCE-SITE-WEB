import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "burger",
  sector: "restauration",
  name: "Burger",
  synonyms: ["burger", "burgers", "hamburger", "cheeseburger", "smash burger", "restaurant de burgers", "fast-food", "burger à emporter", "frites", "street food"],
  activity: "Restaurant de burgers",
  business: { name: "Hector Burger", address: "48 rue de Gand", postalCode: "59800", city: "Lille", phone: "03 53 01 62 44", email: "salut@hector-burger.example" },
  look: { accent: "#b9540b", ink: "#130f0b", paper: "#faf2e6", font: "unbounded" },
  title: "Le burger bien fait, à {city}",
  tagline: "Bœuf haché le matin, pain du boulanger, frites fraîches.",
  intro:
    "Chez {name}, la viande est hachée chaque matin, façonnée à la main et saisie à la commande sur une plaque très chaude. Le pain arrive du boulanger voisin, le cheddar fond sur le steak, les sauces sont montées maison.\n\nCommandez en ligne, choisissez votre heure et passez au comptoir : votre menu vous attend, emballé pour arriver chaud. Les frites sont taillées dans des pommes de terre fraîches et cuites en deux bains, à {city}.",
  cta: "Commander en ligne",
  ctaMore: "Voir la carte",
  services: [
    ["Burgers", "Le Classique", "Bœuf 150 g, cheddar affiné, pickles, sauce maison", "11 €"],
    ["Burgers", "Le Bacon", "Bœuf, cheddar, bacon croustillant, oignons confits", "13 €"],
    ["Burgers", "Le Double", "Deux steaks de 100 g, double cheddar, moutarde douce", "14 €"],
    ["Burgers", "L'Oignons frits", "Bœuf, cheddar, oignons frits, sauce barbecue fumée", "13 €"],
    ["Burgers", "Le Poulet croustillant", "Poulet pané, tomme, bacon, tomate, salade", "13 €"],
    ["Burgers", "Le Végétarien", "Galette de haricots rouges, cheddar, avocat, pickles", "12 €"],
    ["À côté", "Frites fraîches", "Pommes de terre du Nord, deux bains, sel fin", "4 €"],
    ["À côté", "Frites au cheddar", "Sauce cheddar maison, oignons frits, ciboulette", "6 €"],
    ["À côté", "Croquettes de poulet", "Six pièces, panure maison, sauce au choix", "6 €"],
    ["Desserts & boissons", "Milkshake vanille", "Glace artisanale, lait entier, chantilly", "6 €"],
    ["Desserts & boissons", "Cookie tiède", "Chocolat noir, noisettes, fleur de sel", "3,50 €"],
  ],
  hours: [[["11:45", "14:30"], ["18:30", "22:00"]], [["11:45", "14:30"], ["18:30", "22:00"]], [["11:45", "14:30"], ["18:30", "22:00"]], [["11:45", "14:30"], ["18:30", "22:00"]], [["11:45", "14:30"], ["18:30", "23:00"]], [["11:45", "14:30"], ["18:30", "23:00"]], [["18:30", "22:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Fait minute", text: "Tous les burgers existent en version double (+ 3 €). Pain sans gluten et allergènes sur demande." },
    {
      type: "feature",
      title: "Le Bacon",
      kicker: "Le burger de la maison",
      text: "Un steak de 150 g saisi sur plaque, un cheddar affiné qui fond dessus, deux tranches de bacon croustillant, des oignons confits pendant trois heures et un pain complet toasté au beurre.",
      photo: 1,
      items: [{ title: "Bœuf haché le matin" }, { title: "Cheddar affiné neuf mois" }, { title: "Pain du boulanger voisin" }],
    },
    {
      type: "plans",
      title: "Les menus",
      kicker: "Burger, frites, boisson",
      items: [
        { title: "Menu classique", value: "15 €", text: "Un burger au choix parmi les trois premiers de la carte.", points: ["Burger", "Frites fraîches", "Boisson 33 cl"] },
        { title: "Menu complet", value: "19 €", text: "Le menu qui cale : burger, frites, boisson et un dessert.", points: ["Burger au choix", "Frites fraîches", "Boisson", "Cookie ou milkshake"] },
        { title: "Menu enfant", value: "9 €", text: "Jusqu'à dix ans, en portion adaptée.", points: ["Petit burger ou croquettes", "Frites", "Jus de pomme"] },
        { title: "Box à partager", value: "42 €", text: "Pour quatre, à emporter : idéale pour un soir de match.", points: ["Quatre burgers", "Deux grandes frites", "Croquettes de poulet"] },
      ],
    },
    {
      type: "steps",
      title: "Commander à emporter",
      kicker: "Click & collect",
      items: [
        { title: "Composez", text: "Choisissez burgers, cuisson et accompagnements en ligne ou au comptoir." },
        { title: "Choisissez l'heure", text: "Retrait par créneaux de dix minutes, midi et soir, sept jours sur sept." },
        { title: "Récupérez", text: "La cuisson est lancée dix minutes avant votre créneau : le menu part emballé, encore chaud." },
      ],
    },
    { type: "gallery", title: "Les burgers", items: [{ title: "Le Bacon" }, { title: "L'Oignons frits" }, { title: "Le Poulet croustillant" }, { title: "Le menu complet" }, { title: "Le Bacon, version salade" }, { title: "Le Double" }, { title: "Le menu classique" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Peut-on choisir la cuisson ?", text: "Oui : rosé, à point ou bien cuit. Par défaut, le steak est servi à point, avec une croûte bien saisie." },
        { title: "Livrez-vous ?", text: "Oui, le soir, par coursier à vélo dans {city}. Le retrait au comptoir reste le plus rapide, et sans frais." },
        { title: "Y a-t-il des options végétariennes ?", text: "Oui : le Végétarien, à la galette de haricots rouges. Tous les autres burgers peuvent aussi être préparés avec cette galette à la place du bœuf." },
        { title: "Peut-on manger sur place ?", text: "Oui, vingt-huit places assises et un comptoir. Pas de réservation : les tables tournent vite." },
      ],
    },
    { type: "booking", mode: "commande", title: "Commander à emporter", text: "Composez votre menu et choisissez votre créneau : la commande est prête à l'heure dite, au comptoir." },
  ],
  photos: [
    { id: 18713428, alt: "Burger aux oignons frits, frites fraîches et boisson", focus: "45% 55%" },
    { id: 18713429, alt: "Burger au bacon, cheddar fondu et oignons confits", focus: "50% 50%" },
    { id: 18713425, alt: "Burger au cheddar et aux oignons frits, pain brioché" },
    { id: 18713432, alt: "Burger au poulet croustillant, tomate et salade" },
    { id: 18713430, alt: "Menu complet : burger, frites, croquettes et boisson" },
    { id: 18713424, alt: "Burger au bacon, salade et sauce maison" },
    { id: 34407509, alt: "Double cheeseburger tenu à deux mains" },
    { id: 18713427, alt: "Menu classique : cheeseburger, frites et boisson" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Bœuf haché", "Cheddar affiné", "Bacon", "Oignons confits", "Pain toasté", "Sauce maison"],
    chapters: [
      { photo: 2, title: "Le bœuf", text: "Haché le matin, façonné à la main, saisi sur une plaque à 250 °C pour une croûte nette." },
      { photo: 3, title: "Le poulet", text: "Pané maison, frit à la commande : croustillant dehors, juteux dedans." },
      { photo: 4, title: "Le menu", text: "Frites fraîches en deux bains, boisson, croquettes : tout part emballé, encore chaud." },
    ],
  },
};

export default trade;
