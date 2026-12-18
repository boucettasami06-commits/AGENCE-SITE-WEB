import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "boxe",
  sector: "sport",
  name: "Boxe — club ou salle",
  synonyms: ["boxe", "club de boxe", "salle de boxe", "boxe anglaise", "kick-boxing", "boxe thaï", "boxing", "cardio boxe", "boxe éducative", "sac de frappe", "sports de combat"],
  activity: "Club de boxe",
  business: { name: "L'Atelier du Ring", address: "41 boulevard National", postalCode: "13001", city: "Marseille", phone: "04 65 71 33 41", email: "bonjour@atelier-du-ring.example" },
  look: { accent: "#b3261e", ink: "#151110", paper: "#f4efe9", font: "unbounded" },
  title: "La boxe pour tous, du sac au ring",
  tagline: "Boxe anglaise et kick-boxing, loisir ou compétition, dès huit ans.",
  intro:
    "{name} est une salle de quartier à {city} : un ring, douze sacs de cuir, une charpente blanche et des entraîneurs qui connaissent chaque adhérent par son prénom. On y vient pour apprendre à boxer, pour se dépenser ou pour préparer un combat.\n\nLes débutants commencent par la garde, les déplacements et le travail au sac. Les assauts ne viennent qu'ensuite, pour celles et ceux qui le souhaitent, avec casque et protections. Le premier cours est offert, gants prêtés.",
  cta: "Réserver un cours d'essai",
  ctaMore: "Voir le planning",
  services: [
    ["Cours adultes", "Boxe anglaise loisir", "Technique, sac et travail à deux sans contact appuyé, 1 h 15", "15 €"],
    ["Cours adultes", "Kick-boxing", "Poings et jambes, enchaînements aux paos et au sac, 1 h 15", "15 €"],
    ["Cours adultes", "Cardio boxe", "Circuit rythmé au sac, sans opposition, 45 minutes", "12 €"],
    ["Cours adultes", "Assauts encadrés", "Mises de gants arbitrées, casque et protections obligatoires", "15 €"],
    ["Jeunes", "Boxe éducative 8-12 ans", "Touches contrôlées, jeux d'esquive et de déplacement", "190 € / an"],
    ["Jeunes", "Boxe ados 13-17 ans", "Technique et préparation physique, deux cours par semaine", "240 € / an"],
    ["Individuel", "Leçon particulière", "Une heure avec un entraîneur : paos, sac, corrections", "45 €"],
    ["Individuel", "Leçon en duo", "À deux, une heure, tarif pour les deux", "60 €"],
    ["Individuel", "Préparation compétition", "Suivi sur huit semaines avant une échéance", "sur devis"],
    ["Matériel", "Prêt de gants", "Gants de 10 à 16 onces, désinfectés après chaque cours", "Offert"],
    ["Matériel", "Bandes de maintien", "La paire, en vente à l'accueil", "8 €"],
  ],
  hours: [[["12:00", "14:00"], ["17:00", "21:30"]], [["12:00", "14:00"], ["17:00", "21:30"]], [["12:00", "14:00"], ["14:30", "21:30"]], [["12:00", "14:00"], ["17:00", "21:30"]], [["12:00", "14:00"], ["17:00", "20:30"]], [["09:30", "13:00"]], null],
  blocks: [
    { type: "offer", title: "Les cours", kicker: "Adultes, jeunes, leçons", text: "Tarifs à l'unité pour les adultes ; les abonnements figurent plus bas. Un certificat médical est demandé à l'inscription." },
    {
      type: "feature",
      title: "Le ring",
      kicker: "Au centre de la salle",
      text: "Un ring de cinq mètres de côté, monté sous la verrière. On y travaille les déplacements dès les premières semaines ; les assauts, eux, sont toujours arbitrés par un entraîneur, par catégories de poids et de niveau.",
      photo: 2,
      items: [{ title: "Assauts arbitrés par un entraîneur" }, { title: "Casque et protections fournis" }, { title: "Jamais d'opposition imposée" }],
    },
    {
      type: "planning",
      title: "La semaine d'entraînement",
      kicker: "Du lundi au samedi",
      text: "Les cours du midi durent une heure. Salle en accès libre pour les adhérents entre les cours.",
      items: [
        { title: "Lundi", points: ["12:15 · Cardio boxe", "18:00 · Boxe anglaise", "19:30 · Kick-boxing"] },
        { title: "Mardi", points: ["12:15 · Boxe anglaise", "17:30 · Ados", "19:00 · Boxe anglaise", "20:15 · Assauts"] },
        { title: "Mercredi", points: ["14:30 · Éducative 8-12 ans", "16:00 · Ados", "18:00 · Kick-boxing", "19:30 · Cardio boxe"] },
        { title: "Jeudi", points: ["12:15 · Kick-boxing", "18:00 · Boxe anglaise", "19:30 · Compétiteurs"] },
        { title: "Vendredi", points: ["12:15 · Cardio boxe", "18:00 · Boxe anglaise", "19:15 · Assauts"] },
        { title: "Samedi", points: ["09:45 · Éducative 8-12 ans", "11:00 · Boxe anglaise"] },
      ],
    },
    {
      type: "plans",
      title: "Les abonnements",
      kicker: "Adultes",
      items: [
        { title: "Cours d'essai", value: "Offert", text: "Un premier cours de boxe anglaise ou de kick-boxing, gants prêtés.", points: ["Sans engagement", "Gants et bandes prêtés", "Sur réservation"] },
        { title: "Carnet de dix", value: "120 €", text: "Dix cours au choix, à utiliser dans les six mois.", points: ["Tous les cours adultes", "Valable six mois"] },
        { title: "Mensuel", value: "45 € / mois", text: "Tous les cours adultes et l'accès libre aux sacs, sans durée minimale.", points: ["Cours illimités", "Accès libre entre les cours", "Résiliable chaque mois"] },
        { title: "Saison", value: "390 €", text: "De septembre à juin, cours illimités et assauts encadrés.", points: ["Cours illimités", "Assauts du mardi et du vendredi", "Paiement en trois fois"] },
      ],
    },
    {
      type: "team",
      title: "Les entraîneurs",
      items: [
        { title: "Samir Belkacem", value: "Boxe anglaise, compétiteurs", text: "Il dirige les cours du soir et prépare les boxeurs qui montent sur le ring en compétition." },
        { title: "Lucie Ferrand", value: "Boxe éducative, cardio boxe", text: "Elle encadre les enfants du mercredi et du samedi, et les cours sans opposition du midi." },
        { title: "Karim Dossou", value: "Kick-boxing", text: "Il enseigne le travail des jambes et des enchaînements, aux paos puis au sac." },
      ],
    },
    { type: "facts", items: [{ value: "12", title: "sacs de frappe en cuir" }, { value: "8 ans", title: "âge du premier cours" }, { value: "6 j / 7", title: "du lundi au samedi" }] },
    {
      type: "faq",
      title: "Avant le premier cours",
      items: [
        { title: "Faut-il déjà savoir boxer ?", text: "Non. Les cours de boxe anglaise et de kick-boxing accueillent les débutants toute l'année : on commence par la garde, les déplacements et les coups de base au sac." },
        { title: "Vais-je recevoir des coups ?", text: "Pas si vous ne le souhaitez pas. Le travail à deux se fait sans contact appuyé ; les assauts sont un cours à part, avec casque, protège-dents et arbitrage." },
        { title: "Quel matériel faut-il apporter ?", text: "Une tenue de sport, des chaussures de salle propres et une gourde. Les gants sont prêtés ; les bandes s'achètent à l'accueil ou se prêtent pour l'essai." },
        { title: "Y a-t-il des vestiaires ?", text: "Oui, deux vestiaires avec douches et casiers. Prévoyez un cadenas si vous laissez des affaires pendant le cours." },
      ],
    },
    { type: "booking", mode: "essai", title: "Réserver un cours d'essai", text: "Choisissez un cours dans le planning : le premier est offert, et nous vous rappelons pour confirmer votre venue." },
  ],
  photos: [
    { id: 8611244, alt: "La salle : ring central et sacs de frappe sous la charpente blanche", focus: "55% 60%" },
    { id: 8611294, alt: "Boxeur en garde, gants noirs, près des cordes du ring", focus: "65% 45%" },
    { id: 8611245, alt: "Assaut d'entraînement entre deux boxeurs sur le ring", focus: "40% 45%" },
    { id: 8611242, alt: "Coup de pied au sac de frappe en cuir", focus: "55% 50%" },
    { id: 8611253, alt: "Un entraîneur, bras croisés, à côté d'un sac de frappe" },
    { id: 8611256, alt: "Un entraîneur en garde, poings levés, dans la salle", focus: "70% 45%" },
    { id: 8611293, alt: "Boxeuse souriante, serviette sur l'épaule, après l'entraînement", focus: "60% 40%" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 3, title: "Le sac", text: "Douze sacs de cuir pour apprendre à frapper juste, puis fort, puis longtemps." },
      { photo: 1, title: "La garde", text: "Mains hautes, menton rentré, appuis souples : la première leçon, et celle qui ne finit jamais." },
      { photo: 2, title: "Le ring", text: "Quand on s'y sent prêt : des assauts courts, arbitrés, entre boxeurs de même niveau." },
    ],
  },
};

export default trade;
