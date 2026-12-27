import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "domaine-viticole",
  sector: "boutiques",
  name: "Domaine viticole",
  synonyms: ["vigneron", "vigneronne", "domaine viticole", "vignoble", "château viticole", "cave du domaine", "producteur de vin", "viticulteur", "caveau de dégustation", "vente de vin au domaine", "œnotourisme", "exploitation viticole"],
  activity: "Domaine viticole",
  business: { name: "Domaine des Trois Sorbiers", address: "Chemin des Sorbiers", postalCode: "81600", city: "Gaillac", phone: "05 36 49 27 14", email: "bonjour@trois-sorbiers.example" },
  look: { accent: "#7b2d3a", ink: "#1c1714", paper: "#f4eee2", font: "serif" },
  title: "Vins de vigneron, à {city}",
  tagline: "Douze hectares travaillés à la main, des cuvées élevées sans hâte.",
  intro:
    "{name} cultive douze hectares de coteaux argilo-calcaires, vendangés à la main et vinifiés parcelle par parcelle. Peu de cuvées, des rendements tenus, des élevages longs : chaque bouteille doit raconter son millésime avant de raconter la cave.\n\nLe caveau reçoit sur rendez-vous, au milieu des vignes. On y goûte les vins du moment, on descend au chai, et l'on repart avec ses cartons ou l'on se fait livrer chez soi.",
  cta: "Réserver une visite",
  ctaMore: "Voir les cuvées",
  services: [
    ["Les rouges", "Les Sorbiers", "Fruit croquant, cuve béton, à boire dans ses trois premières années", "11 €"],
    ["Les rouges", "Coteau du Levant", "Vieilles vignes, douze mois de fût, tanins fondus", "18 €"],
    ["Les rouges", "Parcelle Haute", "Sélection parcellaire, élevage de dix-huit mois, à garder", "29 €"],
    ["Les blancs", "Premier Matin", "Blanc sec, vendange à la fraîche, agrumes et fleurs blanches", "12 €"],
    ["Les blancs", "Les Galets", "Élevé sur lies en demi-muid, ample et salin", "21 €"],
    ["Rosé & bulles", "Rosé d'Août", "Pressurage direct, pâle et vif, pour la table", "10 €"],
    ["Rosé & bulles", "Méthode ancestrale", "Bulle naturelle, une seule fermentation, peu sucrée", "15 €"],
    ["Au caveau", "Carton panaché", "Six bouteilles au choix parmi les cuvées du moment", "78 €"],
    ["Au caveau", "Magnum Coteau du Levant", "1,5 litre, coffret bois, sur réservation", "42 €"],
  ],
  hours: [null, [["10:00", "12:30"], ["14:00", "18:00"]], [["10:00", "12:30"], ["14:00", "18:00"]], [["10:00", "12:30"], ["14:00", "18:00"]], [["10:00", "12:30"], ["14:00", "18:30"]], [["10:00", "18:30"]], null],
  blocks: [
    { type: "offer", title: "Les cuvées", kicker: "Millésimes en vente", text: "Prix départ cave, par bouteille de 75 cl. L'abus d'alcool est dangereux pour la santé, à consommer avec modération." },
    {
      type: "feature",
      title: "Vendanges à la main, grappe après grappe",
      kicker: "Dans les rangs",
      text: "Chaque parcelle est ramassée à maturité, en petites caisses, puis triée sur table avant d'entrer en cuve. Aucune machine dans les rangs : c'est plus long, et c'est ce qui se goûte dans le verre.",
      photo: 1,
      items: [{ title: "Vendange manuelle en caisses de 12 kg" }, { title: "Tri sur table avant la cuve" }, { title: "Vinification parcelle par parcelle" }],
    },
    {
      type: "plans",
      title: "Visites et dégustations",
      kicker: "Sur rendez-vous",
      items: [
        { title: "Découverte", value: "12 €", text: "Quarante-cinq minutes au caveau.", points: ["Quatre vins commentés", "Remboursée dès six bouteilles achetées"] },
        { title: "Des vignes au chai", value: "25 €", text: "Une heure et demie avec la vigneronne.", points: ["Balade dans les parcelles", "Visite du chai à barriques", "Six vins, dont une cuvée parcellaire"] },
        { title: "Accord au domaine", value: "48 €", text: "Deux heures, à partir de quatre personnes.", points: ["Visite complète", "Six vins et une verticale", "Planche de produits du pays"] },
      ],
    },
    {
      type: "steps",
      title: "De la vigne à la bouteille",
      kicker: "Une année au domaine",
      items: [
        { title: "L'hiver, la taille", text: "Chaque cep est taillé court pour limiter le nombre de grappes." },
        { title: "L'été, le travail du sol", text: "Enherbement entre les rangs, griffage sous le pied, aucun désherbant." },
        { title: "Septembre, la vendange", text: "Ramassage à la main, le matin, quand le raisin est encore frais." },
        { title: "L'élevage au chai", text: "Cuve béton pour le fruit, fûts et demi-muids pour les cuvées de garde." },
      ],
    },
    { type: "facts", items: [{ value: "12 ha", title: "de vignes en coteaux" }, { value: "7", title: "cuvées par millésime" }, { value: "100 %", title: "de vendanges à la main" }] },
    {
      type: "gallery",
      title: "Au fil des saisons",
      items: [{ title: "La vendange, sécateur en main" }, { title: "Le chai voûté et ses foudres" }, { title: "Les coteaux en fin de journée" }, { title: "La dégustation au caveau" }, { title: "Une grappe à maturité" }, { title: "Le chai à barriques" }, { title: "Le vignoble vu du plateau" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Faut-il réserver pour venir au caveau ?", text: "Oui, la visite se fait sur rendez-vous pour vous recevoir tranquillement. Le samedi, le caveau reste ouvert en continu." },
        { title: "Livrez-vous à domicile ?", text: "Oui, par cartons de six ou douze bouteilles, en France métropolitaine. Les frais de port sont indiqués avant la commande." },
        { title: "Peut-on venir en groupe ?", text: "Jusqu'à douze personnes par visite. Au-delà, écrivez-nous : nous organisons un accueil sur mesure." },
        { title: "Les enfants sont-ils les bienvenus ?", text: "Bien sûr : jus de raisin du domaine pour eux, et la balade dans les vignes plaît à tout le monde." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Réserver une visite", text: "Choisissez la formule et le jour : nous confirmons par téléphone. Pour une commande de vin, indiquez les cuvées dans votre message." },
  ],
  photos: [
    { id: 442116, alt: "Les rangs de vigne en été, la maison du domaine au bout de l'allée", focus: "50% 55%" },
    { id: 3840331, alt: "Vendange à la main : une grappe de raisin noir coupée au sécateur" },
    { id: 38478792, alt: "Le chai voûté en brique et ses foudres cerclés de rouge" },
    { id: 2331884, alt: "Les coteaux plantés de vigne au coucher du soleil" },
    { id: 8775400, alt: "Vin blanc versé dans une rangée de verres de dégustation" },
    { id: 7347169, alt: "Une grappe de raisin noir tenue dans la main, au milieu des rangs" },
    { id: 338347, alt: "L'allée centrale du chai à barriques" },
    { id: 17559379, alt: "Le vignoble et les collines vus du plateau" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 3, title: "Les coteaux", text: "Douze hectares en pente douce, exposés au levant : le raisin mûrit lentement et garde sa fraîcheur." },
      { photo: 2, title: "Le chai", text: "Sous la voûte, les foudres et les barriques laissent au vin le temps de se faire." },
      { photo: 6, title: "L'élevage", text: "Douze à dix-huit mois de fût pour les cuvées de garde, avant la mise en bouteille au domaine." },
    ],
  },
};

export default trade;
