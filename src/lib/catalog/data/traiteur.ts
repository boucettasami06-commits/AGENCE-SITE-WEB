import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "traiteur",
  sector: "restauration",
  name: "Traiteur",
  synonyms: ["traiteur", "traiteur mariage", "traiteur événementiel", "cocktail dînatoire", "buffet", "réception", "plateaux-repas", "traiteur entreprise", "organisateur de réception", "chef à domicile"],
  activity: "Traiteur de réception",
  business: { name: "Maison Hortense", address: "24 rue Boisnet", postalCode: "49100", city: "Angers", phone: "02 61 91 49 24", email: "contact@maison-hortense.example" },
  look: { accent: "#766a2a", ink: "#17170f", paper: "#f7f6ef", font: "jakarta" },
  title: "Votre traiteur de réception à {city}",
  tagline: "Cocktails, buffets et dîners servis, cuisinés pour le jour dit.",
  intro:
    "{name} cuisine pour les moments qui comptent : mariages, anniversaires, séminaires, inaugurations. Chaque réception commence par un échange, puis une proposition écrite, chiffrée par convive, que l'on ajuste ensemble jusqu'à ce qu'elle vous ressemble.\n\nTout est préparé dans notre laboratoire de {city}, avec des produits de saison : pièces cocktail, salades composées, plats chauds, desserts en verrines. Le jour venu, notre équipe installe, sert et remporte tout, pour que vous restiez avec vos invités.",
  cta: "Demander un devis",
  ctaMore: "Voir les formules",
  services: [
    ["Cocktails", "Cocktail apéritif", "Huit pièces salées par convive", "dès 16 € / pers."],
    ["Cocktails", "Cocktail dînatoire", "Dix-huit pièces salées et sucrées par convive", "dès 38 € / pers."],
    ["Cocktails", "Atelier culinaire", "Découpe de saumon, plancha ou risotto minute", "dès 6 € / pers."],
    ["Buffets et dîners", "Buffet froid", "Salades composées, poissons, viandes froides, desserts", "dès 29 € / pers."],
    ["Buffets et dîners", "Buffet chaud", "Deux plats mijotés, garnitures, fromages, desserts", "dès 36 € / pers."],
    ["Buffets et dîners", "Dîner servi", "Entrée, plat et dessert servis à l'assiette", "dès 52 € / pers."],
    ["Buffets et dîners", "Menu enfant", "Plat et dessert, jusqu'à douze ans", "14 €"],
    ["Buffets et dîners", "Brunch du lendemain", "Viennoiseries, œufs, salades, fruits frais", "dès 22 € / pers."],
    ["Entreprises", "Plateaux-repas", "Entrée, plat, fromage, dessert, livrés avant midi", "dès 19 €"],
    ["Entreprises", "Pause séminaire", "Café, jus, mini-viennoiseries ou mignardises", "dès 7 € / pers."],
    ["Autour du repas", "Service en salle", "Maître d'hôtel et serveurs, un pour vingt-cinq convives", "dès 34 € / h"],
    ["Autour du repas", "Vaisselle et nappage", "Location, livraison et reprise", "dès 4 € / pers."],
  ],
  hours: [[["09:00", "18:00"]], [["09:00", "18:00"]], [["09:00", "18:00"]], [["09:00", "18:00"]], [["09:00", "18:00"]], [["10:00", "13:00"]], null],
  blocks: [
    { type: "offer", title: "Nos prestations", kicker: "Par convive", text: "Prix indicatifs hors boissons, à partir de vingt convives. Chaque devis est établi sur mesure." },
    {
      type: "feature",
      title: "Le buffet de saison",
      kicker: "Notre signature",
      text: "Des salades composées en portions individuelles, des poissons marinés, des légumes rôtis, des fruits frais : le buffet change avec les saisons et se dresse sur nappe blanche, réapprovisionné tout au long du repas.",
      photo: 1,
      items: [{ title: "Portions individuelles, faciles à servir" }, { title: "Recettes ajustées à la saison" }, { title: "Options végétariennes sur chaque buffet" }],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "À partir de",
      items: [
        { title: "Buffet de saison", value: "dès 29 €", text: "Froid ou chaud, dressé et réapprovisionné par notre équipe.", points: ["Six salades et entrées", "Poissons et viandes", "Fromages et desserts"] },
        { title: "Cocktail dînatoire", value: "dès 38 €", text: "Dix-huit pièces par convive, pour deux heures de réception.", points: ["Pièces froides et chaudes", "Un atelier culinaire", "Mignardises"] },
        { title: "Dîner servi", value: "dès 52 €", text: "Trois services à l'assiette, avec maître d'hôtel.", points: ["Mise en bouche", "Entrée, plat, dessert", "Pain et café compris"] },
      ],
    },
    {
      type: "steps",
      title: "De la demande au jour J",
      kicker: "Déroulé",
      items: [
        { title: "Le premier échange", text: "Date, lieu, nombre de convives, budget : trente minutes au téléphone ou à l'atelier." },
        { title: "Le devis détaillé", text: "Vous le recevez sous 72 heures, poste par poste : cuisine, service, matériel." },
        { title: "La dégustation", text: "Pour les réceptions de plus de cinquante convives, vous goûtez le menu avant de signer." },
        { title: "Le jour J", text: "Installation deux heures avant, service, puis rangement complet des lieux." },
      ],
    },
    { type: "facts", items: [{ value: "20", title: "convives au minimum" }, { value: "300", title: "convives au maximum" }, { value: "72 h", title: "pour recevoir votre devis" }] },
    {
      type: "zone",
      title: "Secteur d'intervention",
      text: "Nous livrons et servons dans toute l'agglomération. Le déplacement est compris dans un rayon de 30 kilomètres autour de {city}.",
      items: [{ title: "Avrillé" }, { title: "Trélazé" }, { title: "Les Ponts-de-Cé" }, { title: "Bouchemaine" }, { title: "Beaucouzé" }, { title: "Saint-Barthélemy-d'Anjou" }, { title: "Écouflant" }, { title: "Mûrs-Erigné" }],
    },
    {
      type: "gallery",
      title: "Nos buffets",
      items: [{ title: "Salades de saison" }, { title: "Verrines fruits rouges et granola" }, { title: "Salades César en portions" }, { title: "Le service" }, { title: "Buffet de desserts" }, { title: "Sablés et brochettes de fruits" }, { title: "Panier de crudités" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Combien de temps à l'avance faut-il réserver ?", text: "Comptez trois à six mois pour un mariage en saison, trois semaines pour un cocktail d'entreprise. Pour une demande plus urgente, appelez-nous : il reste parfois une date." },
        { title: "Gérez-vous les allergies et les régimes particuliers ?", text: "Oui. Indiquez-les avec la liste des convives : nous prévoyons des assiettes adaptées, étiquetées, et fournissons la liste des allergènes de chaque plat." },
        { title: "Fournissez-vous les boissons ?", text: "Au choix : nous proposons une carte de vins et de boissons sans alcool, ou vous apportez les vôtres, sans droit de bouchon." },
        { title: "Le matériel est-il compris ?", text: "Le matériel de cuisine et de buffet l'est toujours. La vaisselle, la verrerie et le nappage figurent en option sur le devis." },
      ],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Décrivez votre réception : date, lieu, nombre de convives. Vous recevez une proposition chiffrée sous 72 heures." },
  ],
  photos: [
    { id: 7245480, alt: "Buffet dressé sur nappe blanche : salades, fruits et piles d'assiettes", focus: "65% 45%" },
    { id: 7245482, alt: "Salades de saison en portions individuelles, vues de dessus" },
    { id: 7245477, alt: "Verrines de fromage blanc, fruits rouges et granola" },
    { id: 7245473, alt: "Salades César en bols individuels" },
    { id: 7245478, alt: "Un invité se sert au buffet" },
    { id: 7245485, alt: "Buffet de desserts devant une baie vitrée" },
    { id: 7245476, alt: "Sablés et brochettes de fruits frais" },
    { id: 7245472, alt: "Panier de crudités et bols de salades" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 5, title: "La mise en place", text: "Nappes tendues, vaisselle alignée : tout est prêt deux heures avant vos invités." },
      { photo: 1, title: "Le buffet", text: "Des portions individuelles, renouvelées au fil du repas, toujours fraîches." },
      { photo: 4, title: "Le service", text: "Notre équipe veille, ressert et débarrasse ; vous restez avec vos invités." },
    ],
  },
};

export default trade;
