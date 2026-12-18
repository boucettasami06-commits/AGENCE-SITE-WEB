import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "restaurant-mexicain",
  sector: "restauration",
  name: "Restaurant mexicain",
  synonyms: ["mexicain", "restaurant mexicain", "tacos", "taqueria", "burrito", "tex-mex", "guacamole", "quesadilla", "cantina", "cuisine mexicaine", "margarita"],
  activity: "Restaurant mexicain",
  business: { name: "Casa Maguey", address: "22 rue des Filatiers", postalCode: "31000", city: "Toulouse", phone: "05 36 49 22 17", email: "hola@casa-maguey.example" },
  look: { accent: "#0e7468", ink: "#1d140f", paper: "#fbf2e3", font: "bricolage" },
  title: "Tacos, maïs frais et mezcal à {city}",
  tagline: "Tortillas pressées chaque matin, viandes mijotées, salsas maison.",
  intro:
    "Chez {name}, tout part du maïs : les tortillas sont pressées et cuites sur le comal chaque matin, puis garnies à la commande. Porc al pastor mariné, effiloché de bœuf mijoté six heures, crevettes saisies, salsas pilées maison.\n\nOn partage les assiettes autour de grandes tables en bois, avec un guacamole écrasé minute et une margarita au citron vert. Et pour les soirs pressés, toute la carte se commande à emporter, à {city}.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte",
  services: [
    ["Pour commencer", "Guacamole minute", "Avocat écrasé à la commande, citron vert, totopos maison", "9 €"],
    ["Pour commencer", "Elote grillé", "Épi de maïs, crème, fromage frais émietté, piment doux", "7 €"],
    ["Pour commencer", "Ceviche de daurade", "Citron vert, coriandre, oignon rouge, tostadas", "13 €"],
    ["Tacos", "Al pastor", "Porc mariné aux piments, ananas rôti, oignon, coriandre", "4,50 €"],
    ["Tacos", "Barbacoa de bœuf", "Effiloché mijoté six heures, oignon rouge mariné", "5 €"],
    ["Tacos", "Crevettes al ajillo", "Crevettes saisies à l'ail, guacamole, pico de gallo", "5,50 €"],
    ["Tacos", "Champignons et maïs", "Pleurotes rôtis, maïs grillé, salsa verde", "4,50 €"],
    ["Plats", "Burrito de la maison", "Riz rouge, haricots noirs, viande au choix, salsa verde", "14 €"],
    ["Plats", "Quesadilla au fromage filant", "Tortilla de blé, fromage fondu, piments doux, crème", "11 €"],
    ["Desserts & boissons", "Flan au caramel", "Flan aux œufs, caramel au sel, zeste de citron vert", "7 €"],
    ["Desserts & boissons", "Margarita classique", "Tequila, citron vert pressé, bord de sel pimenté", "10 €"],
  ],
  hours: [null, [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:15"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "23:00"]], [["12:00", "14:30"], ["19:00", "23:00"]], [["12:00", "15:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Maïs, piments, citron vert", text: "Les tacos sont servis à la pièce : comptez-en trois à quatre par personne. Allergènes sur demande." },
    {
      type: "feature",
      title: "Les tacos de la maison",
      kicker: "Plat signature",
      text: "Deux tortillas de maïs tièdes, une viande mijotée longuement, un œuf au plat ou des oignons marinés au citron vert : le taco se compose à la minute et se mange avec les doigts.",
      photo: 1,
      items: [{ title: "Tortillas de maïs pressées le matin" }, { title: "Viandes marinées et mijotées sur place" }, { title: "Trois salsas maison, de douce à relevée" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Sur place ou à emporter",
      items: [
        { title: "Déjeuner", value: "16 €", text: "Du mardi au vendredi, servi en vingt minutes.", points: ["Trois tacos au choix", "Riz rouge et haricots", "Agua fresca"] },
        { title: "À partager", value: "29 € / pers.", text: "Dès deux convives : la table se couvre de petites assiettes.", points: ["Guacamole et totopos", "Six tacos assortis", "Elote grillé", "Flan au caramel"] },
        { title: "À emporter", value: "24 €", text: "Le coffret pour deux, prêt en vingt minutes, à retirer au comptoir.", points: ["Huit tacos assortis", "Guacamole et totopos", "Trois salsas"] },
      ],
    },
    {
      type: "feature",
      title: "La tortilla, faite ici",
      kicker: "Le geste",
      text: "Le maïs est cuit, moulu puis pressé en galettes fines, saisies une minute sur le comal en terre cuite. C'est ce qui donne aux tacos leur goût de céréale grillée et leur tenue.",
      photo: 3,
      items: [{ title: "Maïs moulu sur place" }, { title: "Cuisson sur comal en terre cuite" }, { title: "Servies tièdes, jamais réchauffées" }],
    },
    { type: "gallery", title: "À table", items: [{ title: "Les tacos de la maison" }, { title: "La salle" }, { title: "La tortilla sur le comal" }, { title: "La table à partager" }, { title: "Le burrito" }, { title: "Tacos al pastor" }] },
    {
      type: "faq",
      title: "Avant de venir",
      items: [
        { title: "Peut-on commander à emporter ?", text: "Oui : toute la carte se commande par téléphone ou au comptoir et se retire en vingt minutes. Les tacos voyagent dans un coffret qui garde les tortillas tièdes." },
        { title: "Les plats sont-ils très épicés ?", text: "Non. Les marinades sont parfumées plutôt que piquantes ; le piment se dose à table grâce aux trois salsas, de la plus douce à la plus relevée." },
        { title: "Y a-t-il des options végétariennes ?", text: "Oui : tacos aux champignons et maïs grillé, quesadilla au fromage, guacamole et elote. Les haricots noirs sont cuisinés sans viande." },
        { title: "Accueillez-vous les groupes ?", text: "Les grandes tables en bois reçoivent jusqu'à douze convives. Au-delà de huit personnes, réservez par téléphone pour composer un menu à partager." },
      ],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Indiquez le jour, l'heure et le nombre de convives : nous confirmons votre table par téléphone." },
  ],
  photos: [
    { id: 27365273, alt: "Tacos de crevettes et de poulet, totopos et margarita sur une table en bois", focus: "40% 65%" },
    { id: 27365279, alt: "Tacos à l'œuf au plat et au bœuf effiloché, oignons marinés", focus: "50% 55%" },
    { id: 27365287, alt: "La salle : grandes tables en bois brut et lanternes ciselées" },
    { id: 7613441, alt: "Une tortilla de maïs posée sur le comal en terre cuite" },
    { id: 27365274, alt: "Table à partager : tacos, burrito, épi de maïs et totopos" },
    { id: 27365284, alt: "Burrito coupé en deux, riz rouge et haricots noirs" },
    { id: 7388095, alt: "Tacos al pastor, coriandre fraîche et salsa rouge" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Maïs", "Bœuf effiloché", "Œuf au plat", "Oignon mariné", "Avocat", "Citron vert", "Coriandre"],
    chapters: [
      { photo: 2, title: "La salle", text: "De grandes tables en bois brut, des lanternes ciselées : on s'installe comme chez des amis." },
      { photo: 3, title: "Le comal", text: "Chaque tortilla est pressée puis saisie une minute sur la terre cuite, juste avant le service." },
      { photo: 4, title: "Le partage", text: "Tacos, elote, guacamole : les assiettes arrivent au centre et tout le monde se sert." },
    ],
  },
};

export default trade;
