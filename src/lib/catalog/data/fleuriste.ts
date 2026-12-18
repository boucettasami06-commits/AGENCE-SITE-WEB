import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "fleuriste",
  sector: "boutiques",
  name: "Fleuriste",
  synonyms: ["fleuriste", "fleurs", "bouquet", "bouquets", "artisan fleuriste", "atelier floral", "fleurs de mariage", "livraison de fleurs", "fleurs séchées", "plantes", "abonnement fleurs", "deuil"],
  activity: "Fleuriste",
  business: { name: "Atelier Églantine", address: "8 rue de la Fosse", postalCode: "44000", city: "Nantes", phone: "02 61 91 44 08", email: "bonjour@atelier-eglantine.example" },
  look: { accent: "#55705a", ink: "#141a16", paper: "#f5f1ec", font: "instrument" },
  title: "Des bouquets de saison, composés à {city}",
  tagline: "Fleurs fraîches trois fois par semaine, bouquets liés à la main.",
  intro:
    "Chez {name}, on compose avec ce que la saison donne : pivoines en mai, dahlias à la fin de l'été, anémones et renoncules quand l'hiver s'installe. Les fleurs arrivent trois fois par semaine et chaque bouquet est lié à la main, devant vous ou sur commande.\n\nCommandez en ligne ou par téléphone, puis passez retirer votre bouquet à la boutique. Nous livrons aussi à {city} et dans les communes voisines, du mardi au samedi.",
  cta: "Commander un bouquet",
  ctaMore: "Voir les bouquets",
  services: [
    ["Bouquets de saison", "Le Petit", "Une dizaine de tiges, lié à la main, papier kraft", "28 €"],
    ["Bouquets de saison", "Le Généreux", "Fleurs et feuillages du moment, une vingtaine de tiges", "45 €"],
    ["Bouquets de saison", "Le Grand", "Du volume, des fleurs rares, pour les grandes occasions", "75 €"],
    ["Bouquets de saison", "Bouquet de fleurs séchées", "Tient plusieurs mois, sans eau ni entretien", "dès 32 €"],
    ["Plantes & compositions", "Composition en vase", "Livrée dans son vase en verre, prête à poser", "dès 55 €"],
    ["Plantes & compositions", "Plante d'intérieur", "Fougère, pilea ou ficus, cache-pot en céramique inclus", "dès 22 €"],
    ["Plantes & compositions", "Terrarium", "Succulentes et mousses sous verre", "dès 39 €"],
    ["Événements", "Bouquet de mariée", "Sur rendez-vous, avec essai des fleurs et des tons", "dès 120 €"],
    ["Événements", "Décor de table", "Centres de table et chemins fleuris pour vos réceptions", "sur devis"],
    ["Événements", "Fleurs de deuil", "Gerbes et coussins, livrés sur le lieu de la cérémonie", "dès 80 €"],
  ],
  hours: [null, [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:00", "19:30"]], [["09:30", "13:00"]]],
  blocks: [
    { type: "offer", title: "Bouquets & compositions", kicker: "Fleurs de saison", text: "Les variétés changent chaque semaine selon l'arrivage. Donnez-nous vos couleurs et votre budget, nous composons." },
    {
      type: "feature",
      title: "Le bouquet de saison",
      kicker: "Notre signature",
      text: "Dahlias, lisianthus, œillets et feuillages cueillis au bon moment : un bouquet rond, lié en spirale, qui continue de s'ouvrir chez vous pendant une semaine.",
      photo: 1,
      items: [{ title: "Tiges recoupées juste avant l'emballage" }, { title: "Papier kraft et ruban, sans plastique" }, { title: "Conseils d'entretien glissés dans le bouquet" }],
    },
    {
      type: "plans",
      title: "L'abonnement fleuri",
      kicker: "À la maison ou au bureau",
      items: [
        { title: "Chaque semaine", value: "32 € / bouquet", text: "Un bouquet frais tous les vendredis, à retirer ou livré.", points: ["Fleurs de saison", "Vase offert à l'inscription", "Pause possible à tout moment"] },
        { title: "Tous les quinze jours", value: "36 € / bouquet", text: "Un vendredi sur deux, composé selon les tons que vous aimez.", points: ["Couleurs au choix", "Retrait ou livraison", "Sans engagement"] },
        { title: "Chaque mois", value: "42 € / bouquet", text: "Le grand bouquet du mois, pour marquer le début de la saison.", points: ["Format généreux", "Fleurs rares du moment", "Idéal à offrir"] },
      ],
    },
    {
      type: "steps",
      title: "Commander, puis retirer",
      kicker: "Prêt en deux heures",
      items: [
        { title: "Choisissez", text: "Une taille, des couleurs, une occasion : quelques mots suffisent pour nous guider." },
        { title: "Nous composons", text: "Votre bouquet est lié à la main avec les fleurs arrivées dans la semaine." },
        { title: "Vous retirez", text: "Il vous attend à la boutique au créneau choisi, les tiges dans l'eau jusqu'à votre passage." },
      ],
    },
    { type: "gallery", title: "À l'établi", items: [{ title: "Le bouquet de saison" }, { title: "La préparation des tiges" }, { title: "La composition" }, { title: "Le ruban" }, { title: "L'emballage en kraft" }, { title: "Le comptoir" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Livrez-vous le jour même ?", text: "Oui, pour toute commande passée avant midi, du mardi au samedi, en ville et dans les communes voisines." },
        { title: "Combien de temps tient un bouquet ?", text: "Entre sept et dix jours si vous recoupez les tiges et changez l'eau tous les deux jours. Nous vous indiquons les gestes à l'achat." },
        { title: "Puis-je choisir les fleurs ?", text: "Vous choisissez les tons et le style ; nous sélectionnons les variétés les plus belles de l'arrivage. Une fleur précise se commande 48 heures à l'avance." },
        { title: "Fleurissez-vous les mariages ?", text: "Oui : bouquet de mariée, boutonnières et décor de table. Un premier rendez-vous permet de fixer les fleurs, les tons et le budget." },
      ],
    },
    { type: "booking", mode: "commande", title: "Commander un bouquet", text: "Indiquez la taille, les tons et le créneau de retrait : nous vous confirmons la commande par téléphone." },
  ],
  photos: [
    { id: 5894058, alt: "La boutique : la fleuriste, un bouquet dans les bras, entourée de plantes", focus: "60% 50%" },
    { id: 5894050, alt: "Bouquet de saison rose et crème dans son papier kraft", focus: "65% 45%" },
    { id: 5894099, alt: "Tiges et feuillages préparés sur l'établi en bois" },
    { id: 5894101, alt: "La fleuriste compose un bouquet à l'établi" },
    { id: 5894068, alt: "Un ruban noué autour des tiges d'un bouquet" },
    { id: 5894062, alt: "Bouquet emballé dans du papier kraft" },
    { id: 5894060, alt: "La fleuriste termine une commande au comptoir" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Dahlias", "Lisianthus", "Œillets", "Achillée", "Feuillages", "Papier kraft"],
    chapters: [
      { photo: 0, title: "La boutique", text: "Des seaux de fleurs fraîches, des plantes, et l'établi au milieu de la pièce." },
      { photo: 3, title: "La composition", text: "Chaque tige est choisie puis placée en spirale, une main après l'autre." },
      { photo: 5, title: "L'emballage", text: "Papier kraft, ruban noué : votre bouquet est prêt à partir." },
    ],
  },
};

export default trade;
