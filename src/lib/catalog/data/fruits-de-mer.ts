import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "fruits-de-mer",
  sector: "restauration",
  name: "Fruits de mer",
  synonyms: ["fruits de mer", "restaurant de poissons", "huîtres", "plateau de fruits de mer", "écailler", "bar à huîtres", "poissonnerie", "crustacés", "coquillages", "brasserie de la mer"],
  activity: "Restaurant de poissons et fruits de mer",
  business: { name: "Le Banc du Gabut", address: "8 quai du Gabut", postalCode: "17000", city: "La Rochelle", phone: "05 36 49 17 08", email: "bonjour@banc-du-gabut.example" },
  look: { accent: "#17506b", ink: "#0c161c", paper: "#f0f4f3", font: "playfair" },
  title: "Huîtres, plateaux et poissons de la criée à {city}",
  tagline: "Le banc d'écailler ouvre à midi, la carte suit la marée.",
  intro:
    "Chez {name}, tout commence au banc : les huîtres sont ouvertes à la commande, les langoustines cuites le matin même, les bulots au court-bouillon maison. Les plateaux se composent sous vos yeux et arrivent sur glace pilée, avec pain de seigle et beurre demi-sel.\n\nCôté cuisine, la carte tient en quelques lignes et change avec les arrivages : un poisson entier grillé, une sole meunière, des moules quand c'est la saison. À {city}, on vient ici pour le produit, servi simplement.",
  cta: "Réserver une table",
  ctaMore: "Voir la carte",
  services: [
    ["Au banc", "Huîtres fines de claire n°3", "Les six, vinaigre d'échalote, pain de seigle", "14 €"],
    ["Au banc", "Huîtres spéciales n°2", "Les six, charnues et longues en bouche", "21 €"],
    ["Au banc", "Langoustines", "Les six, cuites du matin, mayonnaise maison", "19 €"],
    ["Au banc", "Bulots", "Court-bouillon maison, aïoli, les 300 g", "11 €"],
    ["Côté cuisine", "Soupe de poissons", "Rouille, croûtons, fromage râpé", "12 €"],
    ["Côté cuisine", "Poisson entier grillé", "Bar ou daurade selon la criée, huile d'olive, citron", "29 €"],
    ["Côté cuisine", "Sole meunière", "Beurre noisette, pommes vapeur", "38 €"],
    ["Côté cuisine", "Moules marinières", "En saison, frites maison", "16 €"],
    ["Desserts", "Tarte au citron meringuée", "Pâte sablée, crème de citron, meringue italienne", "9 €"],
    ["Desserts", "Île flottante", "Crème anglaise à la vanille, caramel, amandes", "8 €"],
  ],
  hours: [null, null, [["12:00", "14:30"], ["19:00", "22:00"]], [["12:00", "14:30"], ["19:00", "22:00"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "14:30"], ["19:00", "22:30"]], [["12:00", "15:00"]]],
  blocks: [
    { type: "offer", title: "La carte", kicker: "Selon la marée", text: "Poissons et coquillages selon les arrivages. Prix des huîtres à la demi-douzaine. Allergènes disponibles sur demande." },
    {
      type: "feature",
      title: "Le plateau Grand Large",
      kicker: "Pour deux",
      text: "Douze huîtres, six langoustines, un tourteau, crevettes roses et grises, bulots et bigorneaux : le plateau se monte à la commande sur un lit de glace pilée et se partage sans se presser.",
      photo: 1,
      items: [{ title: "Huîtres ouvertes à la commande" }, { title: "Crustacés cuits le matin même" }, { title: "Mayonnaise et aïoli maison" }],
    },
    {
      type: "plans",
      title: "Les plateaux",
      kicker: "Sur glace pilée",
      text: "Servis avec pain de seigle, beurre demi-sel, citron et vinaigre d'échalote.",
      items: [
        { title: "L'Écailler", value: "32 €", text: "Pour une personne, en entrée généreuse ou en plat.", points: ["Six huîtres", "Crevettes roses et grises", "Bulots et bigorneaux"] },
        { title: "Le Grand Large", value: "78 €", text: "Pour deux : le plateau de la maison.", points: ["Douze huîtres", "Six langoustines", "Un tourteau", "Crevettes, bulots, bigorneaux"] },
        { title: "Le Royal", value: "124 €", text: "Pour deux, avec un demi-homard par personne.", points: ["Dix-huit huîtres", "Un homard entier", "Langoustines et tourteau", "Coquillages du jour"] },
      ],
    },
    {
      type: "steps",
      title: "Un plateau à emporter",
      kicker: "Pour la maison",
      items: [
        { title: "Vous choisissez", text: "Un plateau de la carte ou une composition libre, à la pièce et au poids." },
        { title: "Vous commandez la veille", text: "Par téléphone ou en ligne, avant 18 h pour le lendemain." },
        { title: "Nous ouvrons au dernier moment", text: "Les huîtres sont ouvertes dans l'heure qui précède le retrait, jamais avant." },
        { title: "Vous repartez sur glace", text: "Plateau filmé, glace pilée, citron et sauces : prêt à poser sur la table." },
      ],
    },
    { type: "facts", items: [{ value: "24 h", title: "pour commander un plateau" }, { value: "60", title: "couverts, terrasse comprise" }, { value: "5 j / 7", title: "du mercredi au dimanche" }] },
    {
      type: "gallery",
      title: "Du banc à la table",
      items: [{ title: "Le plateau Grand Large" }, { title: "Le poisson du jour" }, { title: "La tablée" }, { title: "Fines de claire" }, { title: "Du banc à la salle" }, { title: "Crevettes et langoustines" }, { title: "Le geste" }],
    },
    { type: "booking", mode: "table", title: "Réserver une table", text: "En salle ou en terrasse : choisissez votre créneau, nous confirmons par téléphone." },
  ],
  photos: [
    { id: 35751130, alt: "Huîtres ouvertes sur glace pilée, citron et aneth", focus: "60% 50%" },
    { id: 35382686, alt: "Plateau de fruits de mer : huîtres, langoustines, bulots et crevettes", focus: "55% 50%" },
    { id: 3606800, alt: "Poisson du jour, coquillages et sauce safranée, verre de vin blanc" },
    { id: 6954062, alt: "Tablée autour de moules, d'huîtres et de vin blanc" },
    { id: 10375850, alt: "Huîtres et quartier de citron sur glace, en gros plan" },
    { id: 10375847, alt: "Les assiettes d'huîtres passent du banc à la salle" },
    { id: 37238850, alt: "Crevettes rouges, langoustines et huîtres sur un plat d'argent" },
    { id: 4457125, alt: "Une huître dressée à la pince" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Huîtres", "Langoustines", "Tourteau", "Bulots", "Crevettes roses", "Citron", "Glace pilée"],
    chapters: [
      { photo: 0, title: "Le banc", text: "Les huîtres attendent sur la glace et ne s'ouvrent qu'à la commande." },
      { photo: 3, title: "La table", text: "Un plateau au centre, du pain de seigle, un blanc bien frais : on partage." },
      { photo: 2, title: "La cuisine", text: "Un poisson de la criée, une cuisson juste, une sauce courte. Rien de plus." },
    ],
  },
};

export default trade;
