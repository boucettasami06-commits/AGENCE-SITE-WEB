import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "pilates",
  sector: "sport",
  name: "Pilates — studio",
  synonyms: ["pilates", "studio pilates", "reformer", "pilates reformer", "pilates sur machine", "cadillac", "cours de pilates", "pilates prénatal", "matwork", "gym douce", "renforcement profond"],
  activity: "Studio de Pilates",
  business: { name: "Studio Alba", address: "18 rue des Martyrs", postalCode: "75009", city: "Paris", phone: "01 99 00 52 18", email: "bonjour@studio-alba.example" },
  look: { accent: "#4f6d8a", ink: "#12161b", paper: "#f3f1ec", font: "dmserif" },
  title: "Le Pilates sur machines, en tout petit groupe",
  tagline: "Six reformers en bois, une salle claire, un professeur pour six.",
  intro:
    "Chez {name}, on pratique le Pilates sur reformer : un chariot, des ressorts, des sangles, et un professeur qui règle la machine à votre taille avant chaque exercice. Six places par cours, pas une de plus, pour que chaque placement puisse être repris.\n\nLe studio est ouvert aux débutants comme aux pratiquants réguliers. La première séance commence par un point sur vos habitudes et vos éventuelles gênes, puis par les mouvements de base. Comptez une heure, à {city}, chaussettes aux pieds.",
  cta: "Réserver une séance d'essai",
  ctaMore: "Voir les tarifs",
  services: [
    ["Cours sur machines", "Reformer fondamentaux", "Les bases, à rythme lent, six personnes, 55 minutes", "32 €"],
    ["Cours sur machines", "Reformer dynamique", "Enchaînements plus soutenus, pour pratiquants réguliers", "32 €"],
    ["Cours sur machines", "Reformer et tour", "Travail aux ressorts hauts et à la barre, 55 minutes", "34 €"],
    ["Cours au sol", "Pilates au tapis", "Petit matériel : cercle, ballon, élastique, dix personnes", "22 €"],
    ["Cours au sol", "Étirements", "Séance lente de mobilité et de respiration, 45 minutes", "20 €"],
    ["Séances privées", "Séance individuelle", "Une heure seul avec un professeur, toutes machines", "85 €"],
    ["Séances privées", "Séance en duo", "À deux sur reformers voisins, tarif par personne", "50 €"],
    ["Séances privées", "Pilates prénatal", "En individuel, exercices adaptés, avec accord médical", "85 €"],
  ],
  hours: [[["08:00", "20:30"]], [["08:00", "20:30"]], [["08:00", "20:30"]], [["08:00", "20:30"]], [["08:00", "19:00"]], [["09:00", "13:30"]], null],
  blocks: [
    { type: "offer", title: "Les cours", kicker: "Machines, tapis, séances privées", text: "Tarifs à l'unité. Chaussettes antidérapantes demandées ; elles sont en vente à l'accueil." },
    {
      type: "feature",
      title: "Le reformer",
      kicker: "La machine du studio",
      text: "Un chariot qui coulisse sur un cadre en hêtre, retenu par cinq ressorts. Selon le réglage, la machine vous aide ou vous résiste : c'est ce qui permet de travailler avec précision, allongé, assis ou debout, quel que soit votre niveau.",
      photo: 2,
      items: [{ title: "Six reformers en hêtre" }, { title: "Ressorts réglés pour chacun" }, { title: "Deux tours pour le travail en hauteur" }],
    },
    {
      type: "steps",
      title: "Votre première séance",
      kicker: "Une heure, sans prérequis",
      items: [
        { title: "L'accueil", text: "Vous arrivez dix minutes avant. Le professeur vous interroge sur votre pratique et sur ce qu'il doit savoir : gêne, blessure, grossesse." },
        { title: "Les réglages", text: "La machine est ajustée à votre taille : barre de pieds, repose-tête, ressorts. On vous montre comment monter et descendre du chariot." },
        { title: "Les fondamentaux", text: "Respiration, placement du bassin, travail des pieds et des bras aux sangles : une dizaine d'exercices, repris un à un." },
        { title: "La suite", text: "En fin de séance, le professeur vous indique le cours qui vous convient pour continuer, sans obligation de vous inscrire." },
      ],
    },
    {
      type: "planning",
      title: "Les cours de la semaine",
      kicker: "Six places sur machines",
      text: "Réservation jusqu'à dix jours à l'avance. Annulation sans frais jusqu'à douze heures avant le cours.",
      items: [
        { title: "Lundi", points: ["08:30 · Fondamentaux", "12:30 · Dynamique", "18:30 · Fondamentaux", "19:30 · Tapis"] },
        { title: "Mardi", points: ["09:00 · Reformer et tour", "12:30 · Fondamentaux", "19:00 · Dynamique"] },
        { title: "Mercredi", points: ["08:30 · Dynamique", "12:30 · Tapis", "18:30 · Reformer et tour", "19:30 · Étirements"] },
        { title: "Jeudi", points: ["09:00 · Fondamentaux", "12:30 · Dynamique", "19:00 · Fondamentaux"] },
        { title: "Vendredi", points: ["08:30 · Fondamentaux", "12:30 · Reformer et tour", "17:30 · Étirements"] },
        { title: "Samedi", points: ["09:30 · Fondamentaux", "10:45 · Dynamique", "12:00 · Tapis"] },
      ],
    },
    {
      type: "plans",
      title: "Les tarifs",
      kicker: "Carnets sans engagement",
      items: [
        { title: "Séance d'essai", value: "20 €", text: "Un premier cours de fondamentaux sur reformer, pour découvrir le studio.", points: ["Cours de 55 minutes", "Réglages individuels", "Une fois par personne"] },
        { title: "Carnet de 10", value: "280 €", text: "Dix cours sur machines à utiliser en quatre mois, soit 28 € le cours.", points: ["Tous les cours sur machines", "Valable quatre mois", "Cours au tapis à 15 €"] },
        { title: "Carnet de 20", value: "500 €", text: "Vingt cours à utiliser en huit mois, soit 25 € le cours.", points: ["Machines et tapis", "Valable huit mois", "Partageable à deux"] },
        { title: "Privé x 5", value: "390 €", text: "Cinq séances individuelles, pour un travail suivi sur toutes les machines.", points: ["Créneau à votre convenance", "Programme noté à chaque séance"] },
      ],
    },
    { type: "gallery", title: "Au studio", items: [{ title: "La salle des machines" }, { title: "Le travail aux sangles" }, { title: "Reformers et tours" }, { title: "Les bras, à genoux" }, { title: "Allongée sur le chariot" }, { title: "Les jambes en table" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Je n'ai jamais fait de Pilates. Par où commencer ?", text: "Par la séance d'essai ou un cours de fondamentaux. Le rythme est lent et le professeur règle la machine pour vous : aucune condition physique particulière n'est attendue." },
        { title: "Quelle tenue prévoir ?", text: "Une tenue près du corps, qui laisse voir le placement, et des chaussettes antidérapantes. Le studio fournit serviettes et eau ; des casiers sont à votre disposition." },
        { title: "Peut-on pratiquer pendant une grossesse ?", text: "Oui, en séance individuelle et avec l'accord de votre médecin ou de votre sage-femme. Les exercices sont choisis et adaptés au fil des mois." },
        { title: "Que se passe-t-il si j'annule ?", text: "Jusqu'à douze heures avant le cours, la séance est recréditée sur votre carnet. Passé ce délai, la place est décomptée." },
      ],
    },
    { type: "booking", mode: "essai", title: "Réserver une séance d'essai", text: "Choisissez un cours de fondamentaux : nous vous confirmons votre place et vous attendons dix minutes avant le début." },
  ],
  photos: [
    { id: 25596676, alt: "Étirement latéral sur un reformer en bois, dans une salle claire", focus: "45% 50%" },
    { id: 25596895, alt: "La salle du studio : reformers, tours et plantes vertes" },
    { id: 25596677, alt: "Travail des bras aux sangles, allongée sur le chariot", focus: "55% 55%" },
    { id: 25599829, alt: "Deux reformers et leurs tours derrière une plante" },
    { id: 25599823, alt: "Exercice à genoux sur le chariot, une sangle en main", focus: "45% 50%" },
    { id: 25596682, alt: "Exercice allongé sur le reformer, vu depuis l'entrée de la salle" },
    { id: 25599825, alt: "Jambes en table et bras tendus dans les sangles", focus: "55% 55%" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 3, title: "Les machines", text: "Six reformers en hêtre et deux tours, espacés pour que le professeur circule entre chacun." },
      { photo: 2, title: "Le travail", text: "Les ressorts guident le geste : lent, précis, repris tant que le placement n'est pas juste." },
      { photo: 4, title: "La progression", text: "D'un cours à l'autre, on change un ressort, une position, et le même exercice devient autre." },
    ],
  },
};

export default trade;
