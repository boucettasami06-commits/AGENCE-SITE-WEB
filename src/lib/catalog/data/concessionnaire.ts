import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "concessionnaire",
  sector: "automobile",
  name: "Concessionnaire",
  synonyms: ["concessionnaire", "concession automobile", "vente de voitures", "voiture neuve", "voiture d'occasion", "occasion", "showroom auto", "reprise", "mandataire auto", "essai voiture", "leasing", "concessionnaire automobile", "vendeur de voitures", "vendeur de voitures d'occasion", "concession moto", "concessionnaire moto"],
  activity: "Concession automobile",
  business: { name: "Automobiles Kessler", address: "41 route de Colmar", postalCode: "67100", city: "Strasbourg", phone: "03 53 01 68 41", email: "accueil@automobiles-kessler.example" },
  look: { accent: "#96222f", ink: "#111417", paper: "#f3f4f3", font: "jakarta" },
  title: "Essayez-la avant de la choisir, à {city}",
  tagline: "Véhicules neufs, occasions révisées, reprise et financement sous un même toit.",
  intro:
    "Une voiture se choisit au volant. Chez {name}, chaque modèle exposé peut être essayé sur un vrai parcours, en ville et sur voie rapide, avec un conseiller qui répond aux questions sans pousser à la signature.\n\nNeuf ou occasion, nous étudions avec vous la reprise de votre véhicule actuel et la formule de financement adaptée à votre usage. L'atelier de {city} assure ensuite l'entretien, au même endroit.",
  cta: "Réserver un essai",
  ctaMore: "Voir les véhicules",
  services: [
    ["Véhicules neufs", "Citadines et compactes", "Essence, hybride ou électrique, configurées avec vous", "dès 21 900 €"],
    ["Véhicules neufs", "SUV familiaux", "Cinq ou sept places, à essayer en ville et sur voie rapide", "dès 34 500 €"],
    ["Véhicules neufs", "Électriques", "Autonomie et recharge expliquées, borne à domicile en option", "dès 28 900 €"],
    ["Occasions", "Occasions révisées", "Contrôle en atelier, historique d'entretien remis", "dès 11 900 €"],
    ["Occasions", "Reprise de votre véhicule", "Estimation en concession, offre écrite valable quinze jours", "gratuite"],
    ["Occasions", "Dépôt-vente", "Nous préparons, photographions et présentons votre véhicule", "sur devis"],
    ["Financement", "Location avec option d'achat", "Durée et kilométrage ajustés à votre usage", "sur étude"],
    ["Financement", "Crédit classique", "Simulation personnalisée en concession, sans engagement", "sur étude"],
    ["Atelier", "Entretien et révision", "Atelier sur place, véhicule de prêt sur réservation", "dès 149 €"],
    ["Atelier", "Extension de garantie", "Douze à trente-six mois supplémentaires", "dès 390 €"],
  ],
  hours: [
    [["14:00", "19:00"]],
    [["09:00", "12:00"], ["14:00", "19:00"]],
    [["09:00", "12:00"], ["14:00", "19:00"]],
    [["09:00", "12:00"], ["14:00", "19:00"]],
    [["09:00", "12:00"], ["14:00", "19:00"]],
    [["09:00", "18:00"]],
    null,
  ],
  blocks: [
    { type: "offer", title: "Véhicules et services", kicker: "Neuf, occasion, financement", text: "Prix à partir de, hors options et frais d'immatriculation. Le stock change chaque semaine : appelez-nous pour connaître les disponibilités." },
    {
      type: "feature",
      title: "L'essai sur route",
      kicker: "Trente minutes au volant",
      text: "Vous prenez place, réglez le siège et partez sur un parcours mêlant centre-ville et voie rapide. Le conseiller vous accompagne, ou vous laisse seul à bord si vous préférez.",
      photo: 1,
      items: [{ title: "Parcours ville et voie rapide" }, { title: "Essai accompagné ou en autonomie" }, { title: "Sur présentation du permis" }],
    },
    { type: "facts", items: [{ value: "30 min", title: "d'essai sur route" }, { value: "15 j", title: "de validité pour la reprise" }, { value: "6 j / 7", title: "du lundi au samedi" }] },
    {
      type: "steps",
      title: "De l'essai à la livraison",
      kicker: "Votre parcours",
      items: [
        { title: "L'essai", text: "Vous réservez un créneau et venez avec votre permis. Trente minutes suffisent pour se faire une idée." },
        { title: "La reprise", text: "Nous estimons votre véhicule actuel sur place. L'offre écrite reste valable quinze jours." },
        { title: "Le financement", text: "Comptant, crédit ou location avec option d'achat : nous comparons les formules, chiffres à l'appui." },
        { title: "La livraison", text: "Véhicule préparé, plein fait, prise en main des équipements avec votre conseiller." },
      ],
    },
    {
      type: "team",
      title: "Vos interlocuteurs",
      items: [
        { title: "Camille Roth", value: "Conseillère véhicules neufs", text: "Elle configure le modèle avec vous et organise l'essai." },
        { title: "Julien Meyer", value: "Conseiller occasions et reprises", text: "Il estime votre véhicule et présente l'historique de chaque occasion." },
        { title: "Sonia Weiss", value: "Responsable de l'atelier", text: "Elle suit l'entretien de votre voiture après la livraison." },
      ],
    },
    {
      type: "gallery",
      title: "En concession",
      items: [{ title: "À bord, avant l'essai" }, { title: "Le tour du véhicule" }, { title: "Sous le capot" }, { title: "Au volant" }, { title: "La remise des clés" }, { title: "Conseil en showroom" }, { title: "Première prise en main" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Que faut-il apporter pour un essai ?", text: "Votre permis de conduire en cours de validité et une pièce d'identité. L'essai est gratuit et ne vous engage à rien." },
        { title: "Les occasions sont-elles garanties ?", text: "Chaque occasion est contrôlée en atelier et vendue avec une garantie de douze mois au minimum, pièces et main-d'œuvre. Une extension est possible." },
        { title: "Reprenez-vous un véhicule sans achat ?", text: "Oui. L'estimation se fait sur rendez-vous, en une demi-heure environ, et l'offre vous est remise par écrit." },
        { title: "Quels sont les délais pour un véhicule neuf ?", text: "Les modèles en stock sont livrés sous dix jours. Pour une commande configurée, le délai du constructeur vous est indiqué avant la signature." },
      ],
    },
    { type: "booking", mode: "essai", title: "Réserver un essai", text: "Choisissez le modèle et le créneau : un conseiller vous confirme le rendez-vous par téléphone." },
  ],
  photos: [
    { id: 36729869, alt: "Un client et une conseillère dans le showroom", focus: "35% 35%" },
    { id: 36729870, alt: "Un couple installé à bord avant l'essai", focus: "50% 40%" },
    { id: 36729859, alt: "Le conseiller présente un véhicule à un couple", focus: "55% 40%" },
    { id: 36729856, alt: "Conseiller et client penchés sous le capot ouvert", focus: "50% 55%" },
    { id: 36729866, alt: "Un client au volant, le conseiller à la portière", focus: "50% 45%" },
    { id: 36729862, alt: "Poignée de main et remise de la clé", focus: "50% 50%" },
    { id: 36729858, alt: "Le conseiller accompagne un client près d'un véhicule sombre", focus: "35% 40%" },
    { id: 36729864, alt: "Un client à bord, la clé en main", focus: "65% 40%" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 0, title: "Le showroom", text: "Les modèles sont exposés portes ouvertes : on s'assoit, on touche, on compare." },
      { photo: 3, title: "Le tour du véhicule", text: "Motorisation, coffre, équipements : le conseiller détaille ce qui compte pour vous." },
      { photo: 1, title: "L'essai", text: "Trente minutes au volant, en ville et sur voie rapide, avant toute décision." },
      { photo: 5, title: "La remise des clés", text: "Véhicule préparé, documents signés, prise en main des équipements." },
    ],
  },
};

export default trade;
