import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "bar-a-vin",
  sector: "restauration",
  name: "Bar à vin",
  synonyms: ["bar à vin", "bar à vins", "cave à manger", "caviste", "vin au verre", "dégustation de vin", "œnologie", "planche apéro", "vins naturels", "sommelier"],
  activity: "Bar à vin et cave",
  business: { name: "Les Douze Verres", address: "14 rue Verrerie", postalCode: "21000", city: "Dijon", phone: "03 53 01 21 14", email: "bonsoir@les-douze-verres.example" },
  look: { accent: "#6b2a52", ink: "#131214", paper: "#f3efec", font: "instrument" },
  title: "Douze vins au verre, au cœur de {city}",
  tagline: "Vins de vignerons, planches à partager, dégustations commentées.",
  intro:
    "Chez {name}, la carte tient sur une ardoise : douze vins servis au verre, renouvelés chaque semaine, et une cave de deux cents références à emporter ou à ouvrir sur place. Tous viennent de vignerons que nous avons rencontrés, en Bourgogne d'abord, puis ailleurs.\n\nPour accompagner, des planches de fromages affinés et de charcuteries, du pain de campagne, quelques assiettes simples. Le mardi et le jeudi, la grande table accueille les dégustations commentées. À {city}, du mardi au samedi.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte des vins",
  services: [
    ["Au verre", "Bourgogne aligoté", "Blanc vif et salin, 12 cl", "7 €"],
    ["Au verre", "Chablis", "Blanc minéral et tendu, 12 cl", "10 €"],
    ["Au verre", "Pinot noir des Hautes-Côtes", "Fruits rouges, tanins fins, 12 cl", "9 €"],
    ["Au verre", "Crémant de Bourgogne", "Brut, bulle fine, 12 cl", "9 €"],
    ["Au verre", "Verre du caviste", "Une belle bouteille ouverte pour l'occasion, 12 cl", "dès 12 €"],
    ["À la bouteille", "Sélection de la cave", "Prix caviste, droit de bouchon de 10 € sur place", "dès 24 €"],
    ["À la bouteille", "Magnums", "À partager à partir de six convives", "dès 70 €"],
    ["À partager", "Planche de fromages", "Cinq fromages affinés, confiture, pain de campagne", "16 €"],
    ["À partager", "Planche de charcuteries", "Jambon persillé, saucisson, rosette, cornichons", "16 €"],
    ["À partager", "Planche mixte", "Fromages et charcuteries, pour deux à trois personnes", "24 €"],
    ["À partager", "Gougères tièdes", "Les six, au comté", "7 €"],
    ["À partager", "Œufs en meurette", "Sauce au vin rouge, lardons, croûtons", "12 €"],
  ],
  hours: [null, [["18:00", "23:30"]], [["18:00", "23:30"]], [["18:00", "23:30"]], [["17:00", "00:30"]], [["11:00", "13:30"], ["17:00", "00:30"]], null],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Vins et planches", text: "L'ardoise change chaque mardi. Toutes les bouteilles sont en vente à emporter. L'abus d'alcool est dangereux pour la santé." },
    {
      type: "feature",
      title: "L'ardoise de la semaine",
      kicker: "Douze vins ouverts",
      text: "Du blanc vif au rouge de garde, douze bouteilles sont ouvertes chaque semaine. Vous pouvez goûter avant de choisir, commander au verre de 12 cl ou en demi-verre pour comparer deux cuvées côte à côte.",
      photo: 2,
      items: [{ title: "Demi-verres pour comparer" }, { title: "Carte renouvelée chaque mardi" }, { title: "Bouteilles en vente à emporter" }],
    },
    {
      type: "plans",
      title: "Les dégustations",
      kicker: "À la grande table",
      items: [
        { title: "Initiation", value: "35 €", text: "Le mardi soir : cinq vins, une région, les bases pour en parler.", points: ["Cinq vins commentés", "Planche à partager", "1 h 30, douze places"] },
        { title: "Vigneron invité", value: "48 €", text: "Un jeudi par mois, un vigneron raconte ses cuvées.", points: ["Six cuvées du domaine", "Accords avec les fromages", "Vente au prix du domaine"] },
        { title: "Soirée privée", value: "sur devis", text: "La salle pour vous seuls, de dix à trente personnes.", points: ["Dégustation sur mesure", "Planches et gougères", "Sommelier à votre table"] },
      ],
    },
    {
      type: "planning",
      title: "La semaine",
      kicker: "Du mardi au samedi",
      items: [
        { title: "Mardi", points: ["18:00 · Nouvelle ardoise", "19:30 · Dégustation initiation"] },
        { title: "Mercredi", points: ["18:00 · Bar et planches", "20:00 · Verre mystère, à l'aveugle"] },
        { title: "Jeudi", points: ["18:00 · Bar et planches", "19:30 · Vigneron invité, une fois par mois"] },
        { title: "Vendredi", points: ["17:00 · Cave ouverte", "18:00 · Bar et planches"] },
        { title: "Samedi", points: ["11:00 · Cave ouverte, dégustation libre", "17:00 · Bar et planches"] },
      ],
    },
    {
      type: "team",
      title: "Derrière le comptoir",
      items: [
        { title: "Baptiste Morel", value: "Sommelier", text: "Il choisit les douze vins de l'ardoise et anime les dégustations." },
        { title: "Claire Vasseur", value: "Caviste", text: "Elle sillonne les domaines et tient la cave à emporter." },
      ],
    },
    {
      type: "gallery",
      title: "Autour de la table",
      items: [{ title: "La salle, avant le service" }, { title: "L'ardoise de la semaine" }, { title: "Un rouge, une planche" }, { title: "Le service au verre" }, { title: "La grande table" }, { title: "À la vôtre" }],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Pour une table, une dégustation ou une soirée privée : nous confirmons par téléphone." },
  ],
  photos: [
    { id: 8775399, alt: "Verres de vin, bougie et planche de fromages sur la grande table", focus: "50% 60%" },
    { id: 8775387, alt: "La salle aux murs anthracite, le sommelier prépare la table" },
    { id: 8775400, alt: "Vin blanc versé dans une rangée de verres" },
    { id: 8775394, alt: "Verre de vin rouge devant les planches à partager" },
    { id: 8775392, alt: "Le sommelier sert les verres de dégustation" },
    { id: 8775401, alt: "Convives trinquant autour de la grande table, sous le lustre" },
    { id: 8775398, alt: "Une main lève un verre de vin blanc" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 4, title: "L'accueil", text: "Le sommelier vous écoute, puis fait goûter deux ou trois vins avant de choisir." },
      { photo: 2, title: "L'ardoise", text: "Douze vins ouverts chaque semaine, au verre ou en demi-verre pour comparer." },
      { photo: 0, title: "La table", text: "Une planche, du pain de campagne, une bougie : on s'installe pour la soirée." },
    ],
  },
};

export default trade;
