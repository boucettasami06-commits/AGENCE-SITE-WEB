import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "menuisier",
  sector: "habitat",
  name: "Menuisier",
  synonyms: ["menuisier", "menuiserie", "ébéniste", "agencement sur mesure", "bibliothèque sur mesure", "dressing", "escalier bois", "placard", "meuble sur mesure", "parquet", "atelier bois"],
  activity: "Menuiserie et agencement sur mesure",
  business: { name: "Atelier du Semnoz", address: "16 route de Vovray", postalCode: "74000", city: "Annecy", phone: "04 65 71 33 08", email: "bonjour@atelier-du-semnoz.example" },
  look: { accent: "#8f5526", ink: "#18120c", paper: "#f6efe4", font: "serif" },
  title: "Le bois, dessiné et fabriqué pour votre intérieur",
  tagline: "Bibliothèques, dressings, escaliers : tout sort de notre atelier de {city}.",
  intro:
    "Chez {name}, chaque ouvrage commence par un relevé chez vous et se termine par une pose au millimètre. Entre les deux, le bois est choisi planche par planche, débité, assemblé et fini dans notre atelier de {city} : rien n'est sous-traité, rien n'est standard.\n\nBibliothèque sous rampant, dressing dans une alcôve, escalier à remplacer : nous dessinons avec vous, vous validez un plan coté et un échantillon de finition, puis nous fabriquons. Vous pouvez passer voir votre meuble en cours de montage.",
  cta: "Demander un devis",
  ctaMore: "Voir les réalisations",
  services: [
    ["Agencement sur mesure", "Bibliothèque", "Chêne ou noyer, montants fixes et tablettes réglables", "dès 2 800 €"],
    ["Agencement sur mesure", "Dressing", "Caissons, penderies, tiroirs à sortie totale", "dès 2 400 €"],
    ["Agencement sur mesure", "Placard sous pente ou sous escalier", "Façades ajustées à la pente, ouverture sans poignée", "dès 1 600 €"],
    ["Agencement sur mesure", "Meuble de salle de bain", "Bois massif huilé, plan de vasque intégré", "dès 1 900 €"],
    ["Ouvrages", "Escalier en chêne", "Limons, marches et garde-corps fabriqués à l'atelier", "dès 6 500 €"],
    ["Ouvrages", "Porte intérieure sur mesure", "Bâti, ouvrant et quincaillerie, pose comprise", "dès 950 €"],
    ["Ouvrages", "Plan de travail massif", "Chêne, frêne ou noyer, prix au mètre linéaire", "dès 480 €"],
    ["Mobilier", "Table de repas", "Plateau massif de 2 m, piètement assemblé à tenons", "dès 2 200 €"],
    ["Mobilier", "Banc ou console", "Pièce unique dessinée pour son emplacement", "dès 780 €"],
    ["Restauration", "Boiseries et volets", "Reprise des assemblages, greffes, remise en teinte", "sur devis"],
  ],
  hours: [[["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "17:00"]], [["09:00", "12:00"]], null],
  blocks: [
    { type: "offer", title: "Ce que nous fabriquons", kicker: "Prix de départ, pose comprise", text: "Chaque prix dépend de l'essence, des dimensions et de la finition : le devis les détaille ligne par ligne." },
    {
      type: "feature",
      title: "La bibliothèque sur mesure",
      kicker: "Ouvrage signature",
      text: "Sous un rampant, autour d'une porte ou sur un mur entier : la bibliothèque est dessinée pour la pièce, pas l'inverse. Les montants suivent la pente, les tablettes sont calculées pour ne pas fléchir sous les livres, et la teinte est validée sur échantillon avant fabrication.",
      photo: 1,
      items: [{ title: "Plan coté validé avant de débiter le bois" }, { title: "Assemblages traditionnels, sans vis apparente" }, { title: "Finition huilée ou vernie, réparable dans le temps" }],
    },
    {
      type: "steps",
      title: "De votre idée à la pose",
      kicker: "Comptez huit à dix semaines",
      items: [
        { title: "Relevé chez vous", text: "Nous prenons les cotes, les faux aplombs et la lumière de la pièce, et nous écoutons ce que le meuble doit ranger." },
        { title: "Dessin et devis", text: "Vous recevez un plan coté, une vue en perspective et un prix ferme. Les échantillons de bois et de finition se choisissent à l'atelier." },
        { title: "Fabrication", text: "Débit, assemblage, ponçage, finition : tout se fait chez nous. Un montage à blanc vérifie chaque ajustement." },
        { title: "Pose", text: "L'ouvrage est livré et posé par ceux qui l'ont fabriqué, en une à deux journées, chantier laissé propre." },
      ],
    },
    { type: "gallery", title: "À l'atelier et chez nos clients", items: [{ title: "Bibliothèque sous rampant" }, { title: "Copeaux de rabot" }, { title: "Les ciseaux à bois" }, { title: "Escalier en chêne" }, { title: "Ajustage à la main" }, { title: "Claustra en noyer" }, { title: "Mortaise au ciseau" }] },
    {
      type: "team",
      title: "L'atelier",
      items: [
        { title: "Baptiste Mermillod", value: "Menuisier, fondateur", text: "Il dessine chaque projet et suit la fabrication du premier débit à la pose." },
        { title: "Clémence Arvin", value: "Dessin et relevés", text: "Elle traduit vos besoins en plans cotés et prépare les échantillons de finition." },
        { title: "Hugo Perrillat", value: "Menuisier poseur", text: "Il assemble les ouvrages à l'atelier et les ajuste chez vous." },
      ],
    },
    {
      type: "faq",
      title: "Avant de vous lancer",
      items: [
        { title: "Quels bois travaillez-vous ?", text: "Surtout le chêne, le noyer et le frêne, en massif ou en plaqué sur panneau selon l'usage. Nous vous montrons les planches à l'atelier avant de choisir." },
        { title: "Quel est le délai de fabrication ?", text: "Huit à dix semaines entre la validation du plan et la pose, selon la taille de l'ouvrage et le temps de séchage des finitions." },
        { title: "Vous déplacez-vous hors de {city} ?", text: "Oui, nous posons dans les communes voisines et plus loin pour les ouvrages importants. Le déplacement est indiqué au devis." },
        { title: "Peut-on visiter l'atelier ?", text: "Volontiers, sur rendez-vous. C'est le meilleur moyen de voir les essences, de toucher les finitions et de suivre l'avancée de votre meuble." },
      ],
    },
    { type: "booking", mode: "devis", title: "Parlons de votre projet", text: "Décrivez la pièce, l'ouvrage souhaité et vos dimensions approximatives : nous revenons vers vous pour fixer un relevé." },
  ],
  photos: [
    { id: 5974403, alt: "Rabotage d'une pièce de bois à l'établi, copeaux au premier plan", focus: "45% 45%" },
    { id: 16501687, alt: "Bibliothèque sur mesure en bois sous un plafond rampant", focus: "40% 55%" },
    { id: 5974251, alt: "Copeaux de rabot sur l'établi" },
    { id: 5973920, alt: "Ciseaux à bois rangés sur un râtelier mural" },
    { id: 8134804, alt: "Escalier en chêne massif dans une maison contemporaine", focus: "70% 60%" },
    { id: 8447803, alt: "Ajustage de pièces de bois à la main, scie japonaise posée sur l'établi" },
    { id: 2883049, alt: "Bibliothèque-claustra en noyer séparant un bureau" },
    { id: 5974417, alt: "Ciseau à bois frappé au maillet" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 3, title: "L'atelier", text: "Des outils affûtés chaque matin : le bois se travaille d'abord à la main, puis à la machine." },
      { photo: 5, title: "L'ajustage", text: "Chaque assemblage est présenté, repris, présenté encore, jusqu'à fermer sans jeu." },
      { photo: 1, title: "La pose", text: "L'ouvrage arrive fini et s'installe au millimètre, comme s'il avait toujours été là." },
    ],
  },
};

export default trade;
