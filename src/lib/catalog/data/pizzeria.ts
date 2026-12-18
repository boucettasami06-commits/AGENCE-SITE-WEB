import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "pizzeria",
  sector: "restauration",
  name: "Pizzeria",
  synonyms: ["pizzeria", "pizza", "pizzas", "pizza à emporter", "pizza au feu de bois", "pizzaiolo", "pizza napolitaine", "livraison pizza", "click and collect", "margherita"],
  activity: "Pizzeria",
  business: { name: "Pâte & Braise", address: "31 rue de Saint-Malo", postalCode: "35000", city: "Rennes", phone: "02 61 91 47 30", email: "bonjour@pate-et-braise.example" },
  look: { accent: "#c2351f", ink: "#1a1210", paper: "#fbf3e6", font: "archivo" },
  title: "La pizza au feu de bois de {city}",
  tagline: "Pâte levée 48 heures, cuisson minute, à emporter ou sur place.",
  intro:
    "Chez {name}, la pâte lève quarante-huit heures avant de passer au four. Elle en sort en une minute trente, gonflée, tachetée, souple au centre. Dessus : une tomate concassée crue, de la mozzarella fior di latte, du basilic et un filet d'huile d'olive.\n\nCommandez en ligne ou par téléphone, choisissez votre créneau et passez prendre vos pizzas au comptoir : elles sortent du four à votre arrivée. Quelques tables accueillent aussi ceux qui préfèrent manger sur place, à {city}.",
  cta: "Commander une pizza",
  ctaMore: "Voir la carte",
  services: [
    ["Les classiques", "Margherita", "Tomate, fior di latte, basilic, huile d'olive", "10 €"],
    ["Les classiques", "Regina", "Tomate, fior di latte, jambon blanc, champignons", "13 €"],
    ["Les classiques", "Napolitaine", "Tomate, anchois, câpres, olives noires, origan", "12 €"],
    ["Les classiques", "Quatre fromages", "Fior di latte, gorgonzola, taleggio, parmesan", "14 €"],
    ["Les créations", "Diavola", "Tomate, fior di latte, spianata piquante, miel pimenté", "14 €"],
    ["Les créations", "Parma", "Fior di latte, jambon de Parme, roquette, parmesan", "16 €"],
    ["Les créations", "Truffe et champignons", "Crème de truffe, fior di latte, champignons rôtis", "17 €"],
    ["Les créations", "Verde", "Crème de courgette, fior di latte, pistache, basilic", "14 €"],
    ["À côté", "Burrata, tomates rôties", "Burrata crémeuse, tomates confites, focaccia", "9 €"],
    ["À côté", "Salade de roquette", "Roquette, parmesan, vinaigre balsamique", "6 €"],
    ["À côté", "Tiramisu maison", "Mascarpone, café, cacao, en pot à emporter", "5 €"],
  ],
  hours: [null, [["11:45", "14:00"], ["18:30", "22:00"]], [["11:45", "14:00"], ["18:30", "22:00"]], [["11:45", "14:00"], ["18:30", "22:00"]], [["11:45", "14:00"], ["18:30", "22:30"]], [["11:45", "14:00"], ["18:30", "22:30"]], [["18:30", "22:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Sur place ou à emporter", text: "Toutes les pizzas mesurent 31 cm. Pâte sans gluten sur commande la veille." },
    {
      type: "feature",
      title: "La margherita",
      kicker: "La pizza de référence",
      text: "Trois ingrédients et nulle part où se cacher : une tomate concassée à cru, une fior di latte égouttée le matin, du basilic posé à la sortie du four. C'est elle qu'il faut goûter en premier.",
      photo: 1,
      items: [{ title: "Pâte levée 48 heures" }, { title: "Cuisson au feu de bois" }, { title: "Basilic ajouté à la sortie du four" }],
    },
    { type: "facts", items: [{ value: "48 h", title: "de levée pour la pâte" }, { value: "90 s", title: "de cuisson au feu de bois" }, { value: "15 min", title: "entre commande et retrait" }] },
    {
      type: "steps",
      title: "Commander, mode d'emploi",
      kicker: "Click & collect",
      items: [
        { title: "Choisissez", text: "Composez votre commande en ligne ou par téléphone : pizzas, à-côtés et desserts." },
        { title: "Fixez le créneau", text: "Retrait toutes les dix minutes, de 11 h 45 à 14 h et de 18 h 30 à 22 h." },
        { title: "Passez au comptoir", text: "Vos pizzas sortent du four à votre arrivée et partent dans une boîte ventilée." },
      ],
    },
    {
      type: "zone",
      title: "Livraison le soir",
      text: "Nous livrons le soir à {city} et dans les communes voisines, dans la limite de vingt minutes de trajet.",
      items: [{ title: "Saint-Jacques-de-la-Lande" }, { title: "Cesson-Sévigné" }, { title: "Saint-Grégoire" }, { title: "Chantepie" }, { title: "Vezin-le-Coquet" }, { title: "Montgermont" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Peut-on manger sur place ?", text: "Oui, une vingtaine de places en salle, sans réservation. Aux heures de pointe, la commande à emporter reste le plus rapide." },
        { title: "Comment réchauffer une pizza ?", text: "Quatre minutes dans un four très chaud, à 250 °C, directement sur la grille. Évitez le micro-ondes, qui ramollit la pâte." },
        { title: "Proposez-vous des pizzas végétariennes ?", text: "Plus de la moitié de la carte l'est : margherita, quatre fromages, verde, truffe et champignons. Mozzarella végétale sur demande." },
        { title: "Prenez-vous les commandes de groupe ?", text: "Oui. À partir de dix pizzas, commandez la veille : nous réservons un créneau de four pour que tout sorte en même temps." },
      ],
    },
    { type: "booking", mode: "commande", title: "Commander à emporter", text: "Choisissez vos pizzas et votre créneau de retrait : nous confirmons la commande par SMS." },
  ],
  photos: [
    { id: 5056624, alt: "Le pizzaiolo façonne un pâton sur le plan de travail fariné", focus: "55% 50%" },
    { id: 10802332, alt: "Margherita à la croûte tachetée, basilic frais", focus: "50% 50%" },
    { id: 5056629, alt: "Tomates, planche et fonds de pâte prêts à garnir" },
    { id: 5056628, alt: "La cuisine en plein service" },
    { id: 5056617, alt: "Pizza prête à partir dans sa boîte" },
    { id: 33240983, alt: "Margherita sur la pelle, devant les braises" },
    { id: 5056625, alt: "Les pizzas sont garnies à la main" },
    { id: 5056618, alt: "Le pizzaiolo présente une pizza sortie du four" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Tomate crue", "Fior di latte", "Basilic", "Huile d'olive", "Pâte 48 h", "Feu de bois"],
    chapters: [
      { photo: 0, title: "Le pâton", text: "Levé deux jours, étalé à la main, jamais au rouleau : c'est lui qui fait la pizza." },
      { photo: 2, title: "La garniture", text: "Tomate concassée, fromage égoutté le matin, légumes taillés avant chaque service." },
      { photo: 3, title: "Le service", text: "Du four au comptoir en quelques pas : les boîtes partent encore fumantes." },
    ],
  },
};

export default trade;
