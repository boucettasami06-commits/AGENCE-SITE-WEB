import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "epicerie-fine",
  sector: "boutiques",
  name: "Épicerie fine",
  synonyms: ["épicerie fine", "epicerie fine", "épicerie", "produits du terroir", "cave", "caviste", "fromagerie", "traiteur", "coffret gourmand", "panier garni", "produits régionaux", "huile d'olive"],
  activity: "Épicerie fine et cave",
  business: { name: "Maison Vauclair", address: "17 rue Musette", postalCode: "21000", city: "Dijon", phone: "03 53 01 21 17", email: "bonjour@maison-vauclair.example" },
  look: { accent: "#7a2640", ink: "#18110f", paper: "#f6efe5", font: "dmserif" },
  title: "L'épicerie fine et la cave de {city}",
  tagline: "Produits d'artisans, vins de vignerons, coffrets composés sur place.",
  intro:
    "{name} réunit ce que l'on aime trouver sur une table : moutardes à l'ancienne, huiles de première pression, terrines, confitures de petits producteurs, fromages affinés et une cave choisie bouteille par bouteille chez les vignerons.\n\nGoûtez avant de choisir, demandez un accord pour votre dîner ou laissez-nous composer un coffret. Les commandes passées en ligne vous attendent au comptoir, à {city}, deux heures plus tard.",
  cta: "Commander en ligne",
  ctaMore: "Voir la sélection",
  services: [
    ["Épicerie salée", "Moutarde à l'ancienne au vin blanc", "Graines broyées à la meule, pot en grès de 200 g", "7,50 €"],
    ["Épicerie salée", "Huile d'olive vierge extra", "Première pression à froid, récolte de l'année, 50 cl", "19 €"],
    ["Épicerie salée", "Terrine de campagne au poivre", "Recette charcutière, bocal de 180 g", "8,90 €"],
    ["Épicerie salée", "Rillettes de truite fumée", "Truite de rivière, bocal de 90 g", "7,20 €"],
    ["Épicerie sucrée", "Confiture de cassis", "Cuite au chaudron, 65 % de fruits, 250 g", "6,80 €"],
    ["Épicerie sucrée", "Pain d'épices au miel", "Miel de fleurs, tranché à la demande", "9,50 €"],
    ["Épicerie sucrée", "Chocolat noir aux éclats de fève", "Tablette à 70 % de cacao, 80 g", "7,90 €"],
    ["Cave", "Bourgogne aligoté", "Blanc vif d'un petit domaine, pour l'apéritif", "14 €"],
    ["Cave", "Hautes-Côtes de Nuits rouge", "Pinot noir élevé en fût, à ouvrir sur une volaille", "26 €"],
    ["Cave", "Crémant de Bourgogne brut", "Méthode traditionnelle, bulles fines", "17 €"],
    ["Fromages & planches", "Époisses affiné", "Lait cru, croûte lavée au marc de Bourgogne", "9,80 €"],
    ["Fromages & planches", "Planche à partager", "Trois fromages, deux charcuteries, condiments", "24 €"],
  ],
  hours: [null, [["10:00", "13:00"], ["15:00", "19:30"]], [["10:00", "13:00"], ["15:00", "19:30"]], [["10:00", "13:00"], ["15:00", "19:30"]], [["10:00", "13:00"], ["15:00", "19:30"]], [["09:30", "19:30"]], [["10:00", "13:00"]]],
  blocks: [
    { type: "offer", title: "La sélection", kicker: "Épicerie, cave, fromages", text: "Sélection renouvelée au fil des saisons et des récoltes. L'abus d'alcool est dangereux pour la santé, à consommer avec modération." },
    {
      type: "feature",
      title: "La cave",
      kicker: "Choisie chez les vignerons",
      text: "Des bourgognes, bien sûr, mais aussi des vins de Loire, du Jura et du Rhône. Chaque bouteille a été goûtée avant d'entrer en rayon, et nous savons vous dire avec quoi l'ouvrir.",
      photo: 1,
      items: [{ title: "Domaines de petite taille, visités sur place" }, { title: "Un accord proposé pour chaque plat" }, { title: "Bouteilles conservées en armoires tempérées" }],
    },
    {
      type: "plans",
      title: "Les coffrets",
      kicker: "À offrir ou à partager",
      items: [
        { title: "L'Apéritif", value: "39 €", text: "De quoi garnir une planche pour quatre, avec la bouteille qui va avec.", points: ["Terrine de campagne", "Rillettes de truite fumée", "Crackers au sarrasin", "Bourgogne aligoté"] },
        { title: "Le Bourguignon", value: "65 €", text: "Les classiques de la région, réunis dans une caisse en bois.", points: ["Moutarde à l'ancienne", "Pain d'épices au miel", "Confiture de cassis", "Hautes-Côtes de Nuits"] },
        { title: "Sur mesure", value: "dès 30 €", text: "Vous fixez le budget, nous composons selon les goûts de la personne.", points: ["Choix libre en boutique", "Carte écrite à la main", "Emballage cadeau inclus"] },
      ],
    },
    { type: "facts", items: [{ value: "2 h", title: "pour préparer une commande" }, { value: "48 h", title: "expédition des coffrets" }, { value: "6 j / 7", title: "du mardi au dimanche" }] },
    {
      type: "team",
      title: "Derrière le comptoir",
      items: [
        { title: "Hélène Marceau", value: "Épicière", text: "Elle choisit chaque produit chez l'artisan et vous raconte d'où il vient." },
        { title: "Julien Roche", value: "Caviste", text: "Il goûte, sélectionne et trouve la bouteille qui convient à votre menu." },
        { title: "Inès Ferrand", value: "Fromages et coffrets", text: "Elle affine, coupe à la demande et compose les coffrets sur mesure." },
      ],
    },
    {
      type: "faq",
      title: "Bon à savoir",
      items: [
        { title: "Peut-on goûter avant d'acheter ?", text: "Oui : huiles, moutardes, fromages et quelques vins ouverts chaque semaine se dégustent au comptoir." },
        { title: "Expédiez-vous les coffrets ?", text: "Partout en France métropolitaine, sous 48 heures, dans un colis protégé. Les produits frais ne voyagent pas : ils se retirent en boutique." },
        { title: "Préparez-vous des coffrets pour les entreprises ?", text: "Oui, à partir de dix coffrets identiques, avec carte personnalisée. Comptez une semaine de préparation." },
        { title: "Comment se passe le retrait d'une commande ?", text: "Votre commande est prête deux heures après validation. Présentez-vous au comptoir avec votre nom, le règlement se fait sur place." },
      ],
    },
    { type: "booking", mode: "commande", title: "Commander et retirer au comptoir", text: "Dressez votre liste et choisissez un créneau : nous préparons la commande et vous prévenons dès qu'elle est prête." },
  ],
  photos: [
    { id: 6309832, alt: "Le mur de la cave : bouteilles, bocaux et gerbe de fleurs séchées", focus: "50% 55%" },
    { id: 6309844, alt: "Les armoires à vin et la grande table de dégustation" },
    { id: 4087609, alt: "Planche de fromages affinés, fruits secs et miel", focus: "60% 50%" },
    { id: 15487882, alt: "Bocaux de confitures alignés sur des étagères en bois sombre" },
    { id: 6309829, alt: "Préparation d'une commande derrière le comptoir" },
    { id: 15487881, alt: "Le comptoir des fromages au fond de la boutique" },
    { id: 6309831, alt: "Rayonnages éclairés et tables de dégustation" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 0, title: "Les rayons", text: "Bocaux, bouteilles et conserves d'artisans, classés par maison et par terroir." },
      { photo: 1, title: "La cave", text: "Des vins de vignerons, goûtés un à un, avec un accord proposé pour chaque plat." },
      { photo: 2, title: "La planche", text: "Fromages affinés, fruits secs et miel : composée à la demande, prête à partager." },
    ],
  },
};

export default trade;
