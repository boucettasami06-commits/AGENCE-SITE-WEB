import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "studio-de-yoga",
  sector: "sport",
  name: "Studio de yoga",
  synonyms: ["yoga", "studio de yoga", "cours de yoga", "hatha", "vinyasa", "yin yoga", "méditation", "yoga prénatal", "ashtanga", "pranayama", "professeur de yoga"],
  activity: "Studio de yoga",
  business: { name: "Studio Lunaison", address: "9 rue de la Tour d'Auvergne", postalCode: "44200", city: "Nantes", phone: "02 61 91 37 09", email: "bonjour@studio-lunaison.example" },
  look: { accent: "#a0623a", ink: "#17130f", paper: "#f5efe6", font: "serif" },
  title: "Un studio de yoga baigné de lumière à {city}",
  tagline: "Hatha, vinyasa, yin et méditation, quatorze tapis par cours.",
  intro:
    "{name} est une grande salle au sol de liège, ouverte sur trois côtés par des baies vitrées. On y pratique le hatha, le vinyasa et le yin en petits groupes, avec des professeurs qui prennent le temps de regarder chaque posture.\n\nLes cours sont ouverts à tous les niveaux, sauf mention contraire au planning. Tapis, briques et bolsters vous attendent sur place : il suffit de réserver votre place et d'arriver dix minutes avant le début, à {city}.",
  cta: "Réserver un cours d'essai",
  ctaMore: "Voir le planning",
  services: [
    ["Cours collectifs", "Hatha", "Postures tenues et respiration, 75 minutes", "18 €"],
    ["Cours collectifs", "Vinyasa", "Enchaînements rythmés par le souffle, 60 minutes", "18 €"],
    ["Cours collectifs", "Yin", "Postures longues au sol, avec supports, 75 minutes", "18 €"],
    ["Cours collectifs", "Méditation guidée", "Assise et respiration, 45 minutes", "12 €"],
    ["Cours collectifs", "Yoga prénatal", "Dès le quatrième mois, avec accord médical", "20 €"],
    ["Cours particuliers", "Cours individuel", "Une heure avec un professeur, au studio", "65 €"],
    ["Cours particuliers", "Cours en duo", "À deux, une heure, tarif pour les deux", "80 €"],
    ["Ateliers", "Atelier du dimanche", "Deux heures sur un thème, un dimanche par mois", "35 €"],
    ["Ateliers", "Initiation en quatre séances", "Les bases du hatha pour débuter, en groupe de huit", "64 €"],
  ],
  hours: [[["07:15", "21:15"]], [["09:15", "20:15"]], [["07:15", "21:00"]], [["09:15", "20:15"]], [["07:15", "20:00"]], [["09:15", "12:30"]], [["09:45", "12:15"], ["17:45", "19:30"]]],
  blocks: [
    { type: "offer", title: "Les cours", kicker: "Tous niveaux", text: "Tarifs à l'unité. Le matériel est fourni ; vous pouvez bien sûr venir avec votre tapis." },
    {
      type: "feature",
      title: "La salle",
      kicker: "110 m² sur liège",
      text: "Un sol de liège tiède sous les pieds, de grandes baies sur trois côtés et quatorze tapis au plus. La lumière change au fil de la journée : franche pour le vinyasa du matin, plus douce pour le yin du soir.",
      photo: 1,
      items: [{ title: "Quatorze places par cours" }, { title: "Tapis, briques et bolsters fournis" }, { title: "Vestiaire et tisanerie" }],
    },
    {
      type: "planning",
      title: "Le planning de la semaine",
      kicker: "Réservation en ligne",
      text: "Les places s'ouvrent quinze jours à l'avance. Annulation sans frais jusqu'à trois heures avant le cours.",
      items: [
        { title: "Lundi", points: ["07:30 · Vinyasa", "12:30 · Hatha", "18:30 · Vinyasa", "20:00 · Yin"] },
        { title: "Mardi", points: ["09:30 · Hatha doux", "12:30 · Vinyasa", "19:00 · Hatha"] },
        { title: "Mercredi", points: ["07:30 · Vinyasa", "10:00 · Yoga prénatal", "18:30 · Hatha", "20:00 · Méditation"] },
        { title: "Jeudi", points: ["09:30 · Yin", "12:30 · Vinyasa", "19:00 · Vinyasa"] },
        { title: "Vendredi", points: ["07:30 · Hatha", "12:30 · Vinyasa", "18:30 · Yin"] },
        { title: "Samedi", points: ["09:30 · Vinyasa", "11:00 · Hatha doux"] },
        { title: "Dimanche", points: ["10:00 · Atelier mensuel", "18:00 · Yin"] },
      ],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "À l'unité ou au mois",
      items: [
        { title: "Cours d'essai", value: "10 €", text: "Un premier cours au choix dans le planning, pour découvrir le studio.", points: ["Tous les cours collectifs", "Matériel fourni", "Une fois par personne"] },
        { title: "Carnet de dix", value: "150 €", text: "Dix cours à utiliser en six mois, soit 15 € le cours.", points: ["Valable six mois", "Partageable à deux", "Méditation comprise"] },
        { title: "Illimité", value: "95 € / mois", text: "Tous les cours collectifs, autant de fois que vous le souhaitez.", points: ["Cours collectifs illimités", "Sans engagement de durée", "Ateliers à 25 €"] },
      ],
    },
    {
      type: "team",
      title: "Les professeurs",
      items: [
        { title: "Maëlle Kervadec", value: "Fondatrice, hatha et yin", text: "Elle a ouvert le studio pour enseigner un yoga lent et précis, où l'on prend le temps d'installer chaque posture." },
        { title: "Inès Dautry", value: "Vinyasa", text: "Ses cours enchaînent les postures sur le souffle, avec des variantes proposées pour chaque niveau." },
        { title: "Tristan Hervouet", value: "Méditation et hatha doux", text: "Il guide les assises du mercredi et les cours du matin, à un rythme accessible à tous." },
      ],
    },
    {
      type: "steps",
      title: "Votre premier cours",
      kicker: "Rien à apporter",
      items: [
        { title: "Réservez", text: "Choisissez un cours « tous niveaux » dans le planning. Vous recevez une confirmation et le code de la porte." },
        { title: "Arrivez dix minutes avant", text: "Le temps de poser vos affaires au vestiaire, de vous installer et de signaler au professeur une gêne ou une blessure." },
        { title: "Pratiquez à votre mesure", text: "Chaque posture est proposée avec des variantes. Vous pouvez vous arrêter à tout moment et reprendre quand vous le souhaitez." },
        { title: "Restez un moment", text: "Une tisane est servie après chaque cours. C'est le bon moment pour poser vos questions au professeur." },
      ],
    },
    { type: "gallery", title: "Au studio", items: [{ title: "La salle" }, { title: "L'assise" }, { title: "Le vinyasa" }, { title: "La posture de l'enfant" }, { title: "L'ancrage" }, { title: "Le cercle" }, { title: "Les tapis" }] },
    { type: "booking", mode: "essai", title: "Réserver un cours d'essai", text: "Indiquez le cours qui vous tente : nous vous confirmons votre place et vous disons tout ce qu'il faut savoir avant de venir." },
  ],
  photos: [
    { id: 8436748, alt: "Trois pratiquantes assises, mains jointes levées, face aux baies vitrées", focus: "50% 45%" },
    { id: 8436685, alt: "Cours collectif, bras levés, dans la salle baignée de lumière", focus: "50% 55%" },
    { id: 8436719, alt: "Méditation assise en fin de séance" },
    { id: 8436683, alt: "Posture du chien tête en haut pendant un cours de vinyasa" },
    { id: 8436699, alt: "Posture de l'enfant, bras étendus sur le tapis" },
    { id: 8436712, alt: "Pieds en appui sur un tapis de yoga" },
    { id: 8436741, alt: "Le professeur assis face au groupe" },
    { id: 8436574, alt: "Les élèves installent leurs tapis côte à côte" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 7, title: "S'installer", text: "Un tapis, une brique, un bolster : tout est prêt, il ne reste qu'à choisir sa place." },
      { photo: 3, title: "Pratiquer", text: "Le souffle donne le rythme, le professeur ajuste, et chacun va à sa mesure." },
      { photo: 2, title: "Se poser", text: "Quelques minutes d'assise en fin de cours, face à la lumière, avant de repartir." },
    ],
  },
};

export default trade;
