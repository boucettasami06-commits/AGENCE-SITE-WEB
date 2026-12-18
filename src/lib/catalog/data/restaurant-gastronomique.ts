import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "restaurant-gastronomique",
  sector: "restauration",
  name: "Restaurant gastronomique",
  synonyms: ["gastronomique", "restaurant gastronomique", "gastro", "table gastronomique", "menu dégustation", "haute cuisine", "cuisine d'auteur", "restaurant de chef", "accord mets et vins", "fine dining"],
  activity: "Restaurant gastronomique",
  business: { name: "Maison Séverac", address: "5 quai des Bateliers", postalCode: "67000", city: "Strasbourg", phone: "03 53 01 18 05", email: "reservation@maison-severac.example" },
  look: { accent: "#8b6a35", ink: "#12100d", paper: "#f4f1ea", font: "bodoni" },
  title: "Une table d'auteur à {city}",
  tagline: "Menu unique en six ou neuf temps, écrit au fil des saisons.",
  intro:
    "{name} propose un menu unique, écrit chaque semaine avec ce que les maraîchers, les pêcheurs et les éleveurs livrent le matin même. Les assiettes sont courtes, lisibles : un produit, une cuisson, un jus.\n\nLa salle ne reçoit que vingt-quatre convives par service, pour que chaque table ait le temps qu'il lui faut. Le sommelier compose les accords verre par verre, et la cuisine adapte le menu à vos contraintes si vous nous prévenez à la réservation, à {city}.",
  cta: "Réserver une table",
  ctaMore: "Découvrir les menus",
  services: [
    ["Pour commencer", "Royale de champignons", "Consommé brun, noisette torréfiée, huile de livèche", "26 €"],
    ["Pour commencer", "Langoustine juste saisie", "Bisque réduite, agrumes confits, fenouil cru", "38 €"],
    ["Pour commencer", "Œuf parfait, truffe de saison", "Mousseline de céleri, jus de volaille corsé", "32 €"],
    ["La rivière & la terre", "Sandre du Rhin", "Cuit sur la peau, chou pointu, beurre fumé", "44 €"],
    ["La rivière & la terre", "Pigeon rôti sur le coffre", "Cuisse confite, blettes, jus au genièvre", "52 €"],
    ["La rivière & la terre", "Ris de veau croustillant", "Morilles, jus réduit, pousses d'épinard", "56 €"],
    ["Pour finir", "Chariot de fromages affinés", "Fromages fermiers, pain aux fruits secs", "18 €"],
    ["Pour finir", "Riz au lait soufflé, miel de sapin", "Crémeux vanillé, sablé au beurre noisette", "19 €"],
    ["Pour finir", "Chocolat noir, sarrasin grillé", "Ganache tiède, glace au grué, fleur de sel", "21 €"],
  ],
  hours: [null, null, [["19:30", "21:30"]], [["12:15", "13:30"], ["19:30", "21:30"]], [["12:15", "13:30"], ["19:30", "21:30"]], [["12:15", "13:30"], ["19:30", "21:30"]], [["12:15", "13:30"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Au fil des saisons", text: "Carte courte, renouvelée chaque semaine. Les mêmes assiettes composent les menus dégustation." },
    {
      type: "feature",
      title: "Le ris de veau, jus réduit",
      kicker: "Assiette signature",
      text: "Doré au beurre mousseux, laqué de son jus et posé sur quelques pousses d'épinard. Trois éléments, rien de plus : toute la cuisine de la maison tient dans cette assiette.",
      photo: 1,
      items: [{ title: "Jus réduit pendant deux jours" }, { title: "Dressage à la minute, au passe" }, { title: "Accord conseillé : un pinot noir d'Alsace" }],
    },
    {
      type: "plans",
      title: "Les menus",
      kicker: "Dégustation",
      items: [
        { title: "Déjeuner", value: "58 €", text: "Trois temps, du jeudi au dimanche, en une heure et quart.", points: ["Entrée", "Plat", "Dessert"] },
        { title: "Six temps", value: "98 €", text: "Le menu de saison, servi à l'ensemble de la table.", points: ["Amuse-bouches", "Deux entrées", "Poisson et viande", "Dessert"] },
        { title: "Neuf temps", value: "138 €", text: "La version longue, avec les assiettes hors carte de la cheffe.", points: ["Menu six temps", "Trois assiettes hors carte", "Fromages affinés"] },
        { title: "Accord mets et vins", value: "+ 62 €", text: "Cinq verres choisis par le sommelier, servis au fil du menu.", points: ["Vins d'Alsace et du Jura", "Vignerons en bio", "Option sans alcool"] },
      ],
    },
    {
      type: "steps",
      title: "Le déroulé d'un dîner",
      kicker: "De l'accueil au café",
      items: [
        { title: "L'accueil", text: "Vestiaire, apéritif au salon ou à table : on prend le temps d'arriver." },
        { title: "Le menu", text: "Le maître d'hôtel présente les assiettes du soir et recueille vos contraintes alimentaires." },
        { title: "Le service", text: "Les temps se suivent toutes les vingt minutes environ ; comptez deux heures trente pour six temps." },
        { title: "Les mignardises", text: "Café, infusion du jardin et douceurs maison closent le repas, sans se presser." },
      ],
    },
    {
      type: "team",
      title: "La brigade",
      items: [
        { title: "Hélène Kessler", value: "Cheffe", text: "Elle écrit le menu chaque semaine, au retour des livraisons du matin." },
        { title: "Mathieu Roth", value: "Sommelier", text: "Il tient une cave tournée vers l'Alsace, le Jura et la Bourgogne." },
        { title: "Inès Caron", value: "Cheffe pâtissière", text: "Ses desserts jouent sur l'amertume et le grillé plutôt que sur le sucre." },
      ],
    },
    {
      type: "faq",
      title: "Bon à savoir",
      items: [
        { title: "Pouvez-vous adapter le menu ?", text: "Oui, pour les allergies, les régimes végétariens ou sans gluten, à condition de nous prévenir à la réservation : le menu est préparé le matin même." },
        { title: "Y a-t-il une tenue exigée ?", text: "Aucune tenue n'est imposée. Une tenue de ville convient parfaitement." },
        { title: "Peut-on privatiser la salle ?", text: "La salle se privatise pour vingt-quatre convives au maximum, le lundi et le mardi. Le menu est alors composé avec vous." },
        { title: "Combien de temps à l'avance réserver ?", text: "Les réservations ouvrent soixante jours à l'avance. Les tables du samedi soir partent en premier." },
      ],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "Choisissez la date et le nombre de convives : nous vous rappelons pour confirmer et recueillir vos contraintes alimentaires." },
  ],
  photos: [
    { id: 28561583, alt: "Assiette creuse à liseré doré : royale et consommé brun", focus: "50% 50%" },
    { id: 29259652, alt: "Ris de veau laqué et pousses d'épinard, sur marbre noir", focus: "50% 50%" },
    { id: 36028724, alt: "La salle : nappes blanches et verres fins" },
    { id: 24186307, alt: "Dessert : riz au lait soufflé et miel" },
    { id: 38127716, alt: "Les mains du cuisinier au dressage" },
    { id: 40090789, alt: "Le vin est carafé puis servi à table" },
    { id: 38431749, alt: "Assiettes prêtes au passe" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Ris de veau", "Jus réduit", "Épinard", "Beurre noisette", "Morille", "Fleur de sel"],
    chapters: [
      { photo: 2, title: "La salle", text: "Vingt-quatre couverts, des nappes blanches, la lumière basse : le calme fait partie du service." },
      { photo: 0, title: "Le premier temps", text: "Une royale, un consommé versé à table : le menu commence par une assiette toute en retenue." },
      { photo: 3, title: "Le dessert", text: "Peu de sucre, du grillé, du lacté : la pâtisserie prolonge le repas sans l'alourdir." },
    ],
  },
};

export default trade;
