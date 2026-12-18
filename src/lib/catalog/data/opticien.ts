import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "opticien",
  sector: "sante",
  name: "Opticien",
  synonyms: ["opticien", "optique", "lunettes", "lunetier", "lunetterie", "montures", "verres progressifs", "lunettes de soleil", "lentilles", "examen de vue", "magasin d'optique"],
  activity: "Opticien lunetier",
  business: { name: "Lunetterie Hoche", address: "9 rue Hoche", postalCode: "35000", city: "Rennes", phone: "02 61 91 35 09", email: "bonjour@lunetterie-hoche.example" },
  look: { accent: "#5a3b70", ink: "#16121a", paper: "#f5f3f0", font: "syne" },
  title: "Vos lunettes, choisies et ajustées à {city}",
  tagline: "Montures de créateurs, verres taillés sur mesure, examen de vue sur rendez-vous.",
  intro:
    "Chez {name}, on prend le temps d'essayer. Les montures sont choisies une à une chez des lunetiers indépendants : acétate, titane, métal fin, du classique au plus affirmé. L'opticien vous guide selon votre visage, votre correction et l'usage que vous ferez de vos lunettes.\n\nLes mesures sont prises sur la monture retenue et les verres sont commandés à votre vue. Ajustage, entretien et petites réparations sont assurés à l'atelier pendant toute la vie de vos lunettes, à {city}.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les collections",
  services: [
    ["Montures", "Montures de créateurs", "Acétate, titane ou métal, petites séries", "dès 180 €"],
    ["Montures", "Sélection 100 % Santé", "Montures de classe A, sans reste à charge avec les verres", "30 €"],
    ["Montures", "Solaires", "Verres polarisés, ou à votre vue sur demande", "dès 140 €"],
    ["Montures", "Lunettes pour enfants", "Montures souples, branches réglables", "dès 90 €"],
    ["Verres", "Verres unifocaux", "Amincis, antireflet et anti-rayures, la paire", "dès 90 €"],
    ["Verres", "Verres progressifs", "Mesures individualisées, la paire", "dès 290 €"],
    ["Verres", "Verres pour écrans", "Vision intermédiaire, filtre de la lumière bleue", "dès 140 €"],
    ["Services", "Examen de vue", "Vérification de la correction, avec une ordonnance valide", "offert"],
    ["Services", "Adaptation de lentilles", "Essai, apprentissage de la pose et contrôle", "45 €"],
    ["Services", "Ajustage et entretien", "Réglage, plaquettes, vis et nettoyage", "offert"],
    ["Services", "Réparation", "Branche, charnière ou soudure, selon la monture", "sur devis"],
  ],
  hours: [[["14:00", "19:00"]], [["10:00", "19:00"]], [["10:00", "19:00"]], [["10:00", "19:00"]], [["10:00", "19:00"]], [["10:00", "19:00"]], null],
  blocks: [
    { type: "offer", title: "Montures, verres et services", kicker: "Les tarifs", text: "Un devis détaillé est remis avant toute commande. Tiers payant avec la plupart des mutuelles ; offre 100 % Santé disponible en magasin." },
    {
      type: "feature",
      title: "La monture en acétate",
      kicker: "Pièce phare",
      text: "Découpée dans une plaque d'acétate de coton, polie à la main, puis ajustée à chaud sur votre visage. Une matière dense, légère sur le nez, qui se répare et se repolit au fil des années.",
      photo: 1,
      items: [{ title: "Charnières rivetées" }, { title: "Plaquettes et branches réglées à l'atelier" }, { title: "Repolissage possible à tout moment" }],
    },
    {
      type: "plans",
      title: "Les forfaits monture et verres",
      kicker: "Prix complets",
      items: [
        { title: "Essentiel", value: "dès 190 €", text: "Une monture de la sélection et deux verres unifocaux amincis.", points: ["Antireflet", "Anti-rayures", "Étui et chiffon"] },
        { title: "Progressif", value: "dès 420 €", text: "Une monture au choix et deux verres progressifs sur mesure.", points: ["Mesures individualisées", "Antireflet", "Suivi d'adaptation"] },
        { title: "Seconde paire", value: "dès 59 €", text: "Une paire de secours ou solaire à votre vue, commandée en même temps.", points: ["Monture de la sélection", "Verres teintés possibles"] },
      ],
    },
    {
      type: "steps",
      title: "De l'ordonnance à vos lunettes",
      kicker: "Quatre étapes",
      items: [
        { title: "L'ordonnance", text: "Apportez votre ordonnance et votre carte de mutuelle. Si la prescription le permet, l'opticien vérifie votre correction sur place." },
        { title: "Le choix", text: "Essayage libre, puis sélection guidée : forme, taille, couleur, selon votre visage et votre correction." },
        { title: "Les mesures", text: "Écarts pupillaires et hauteurs sont relevés sur la monture retenue. Un devis détaillé vous est remis." },
        { title: "La livraison", text: "Comptez sept à dix jours. Les lunettes sont ajustées sur vous, et réglées de nouveau aussi souvent que nécessaire." },
      ],
    },
    { type: "gallery", title: "En boutique", items: [{ title: "La monture en main" }, { title: "Le mur des optiques" }, { title: "L'essayage" }, { title: "Comparer deux formes" }, { title: "Les nouveautés" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      kicker: "Ordonnance, mutuelle, délais",
      items: [
        { title: "Mon ordonnance est-elle encore valable ?", text: "Elle est valable un an avant 16 ans, cinq ans de 16 à 42 ans et trois ans au-delà. Dans ces délais, l'opticien peut adapter la correction, sauf mention contraire du médecin." },
        { title: "Pratiquez-vous le tiers payant ?", text: "Oui, avec la plupart des mutuelles : vous ne réglez que le reste à charge indiqué sur le devis." },
        { title: "Qu'est-ce que l'offre 100 % Santé ?", text: "Une sélection de montures et de verres de classe A, prise en charge intégralement par l'Assurance Maladie et les mutuelles responsables." },
        { title: "Peut-on garder sa monture et changer les verres ?", text: "Oui, si son état le permet. L'opticien la contrôle avant de commander les verres." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Examen de vue, essayage accompagné ou adaptation de lentilles : choisissez votre créneau, nous vous le confirmons." },
  ],
  photos: [
    { id: 5766609, alt: "Montures optiques alignées sur des étagères en verre", focus: "50% 50%" },
    { id: 5201992, alt: "Une monture noire tenue en main devant le présentoir", focus: "55% 50%" },
    { id: 5201993, alt: "Une cliente choisit une monture sur le mur des optiques" },
    { id: 5201990, alt: "Essayage d'une monture devant le miroir" },
    { id: 5201939, alt: "Une cliente compare deux montures" },
    { id: 5201989, alt: "Présentoir de montures en boutique" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Acétate", "Titane", "Écaille", "Verres amincis", "Antireflet", "Réglage sur mesure"],
    chapters: [
      { photo: 0, title: "Les collections", text: "Des montures choisies une à une, rangées par forme plutôt que par marque." },
      { photo: 2, title: "Le choix", text: "L'opticien écarte ce qui ne convient pas à votre correction et retient trois ou quatre formes." },
      { photo: 3, title: "L'essayage", text: "Devant le miroir, sans se presser : la bonne monture est celle que l'on oublie." },
    ],
  },
};

export default trade;
