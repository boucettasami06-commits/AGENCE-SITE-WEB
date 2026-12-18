import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "kinesitherapeute",
  sector: "sante",
  name: "Kinésithérapeute",
  synonyms: ["kiné", "kine", "kinésithérapeute", "kinésithérapie", "masseur-kinésithérapeute", "rééducation", "kiné du sport", "kiné respiratoire", "rééducation périnéale", "cabinet de kinésithérapie", "physiothérapie"],
  activity: "Cabinet de kinésithérapie",
  business: { name: "Kinésithérapie des Chalets", address: "23 rue de la Concorde", postalCode: "31000", city: "Toulouse", phone: "05 36 49 31 23", email: "accueil@kine-chalets.example" },
  look: { accent: "#0e6f73", ink: "#0c1a1c", paper: "#f1f6f5", font: "bricolage" },
  title: "Rééducation et kinésithérapie à {city}",
  tagline: "Séances individuelles, plateau de rééducation et cours en petit groupe.",
  intro:
    "{name} réunit trois kinésithérapeutes autour d'un plateau de rééducation de 90 m². Les séances sont individuelles : un praticien, un patient, trente minutes, puis un temps d'exercices en autonomie sur le plateau.\n\nLe cabinet reçoit sur prescription médicale pour la rééducation après une blessure ou une opération, les douleurs du dos, la kinésithérapie respiratoire et périnéale. Les bilans du sportif et les cours collectifs sont ouverts sans ordonnance, à {city}.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les prises en charge",
  services: [
    ["Rééducation sur prescription", "Bilan kinésithérapique", "Première séance : examen, tests de mobilité, objectifs", "tarif conventionnel"],
    ["Rééducation sur prescription", "Après une blessure ou une opération", "Entorse, fracture, chirurgie du genou ou de l'épaule", "tarif conventionnel"],
    ["Rééducation sur prescription", "Rééducation du dos", "Lombalgie, cervicalgie : mobilisations et exercices", "tarif conventionnel"],
    ["Rééducation sur prescription", "Kinésithérapie respiratoire", "Adultes et nourrissons", "tarif conventionnel"],
    ["Rééducation sur prescription", "Rééducation périnéale", "Après une naissance, en séance individuelle", "tarif conventionnel"],
    ["Rééducation sur prescription", "Séance à domicile", "Pour les patients qui ne peuvent pas se déplacer", "tarif conventionnel"],
    ["Sport", "Bilan du coureur", "Analyse de la foulée sur tapis, programme d'exercices", "60 €"],
    ["Sport", "Tests de reprise", "Force, équilibre et sauts avant le retour au terrain", "45 €"],
    ["Sport", "Massage de récupération", "Trente minutes, hors prescription", "40 €"],
    ["Cours en petit groupe", "Gym du dos", "Une heure, six personnes au plus", "18 €"],
    ["Cours en petit groupe", "Pilates sur tapis", "Une heure, encadrée par une kinésithérapeute", "20 €"],
  ],
  hours: [[["08:00", "19:30"]], [["08:00", "19:30"]], [["08:00", "19:30"]], [["08:00", "19:30"]], [["08:00", "18:30"]], [["09:00", "12:00"]], null],
  blocks: [
    { type: "offer", title: "Les prises en charge", kicker: "Sur prescription ou en accès libre", text: "Cabinet conventionné : les séances prescrites sont facturées au tarif de l'Assurance Maladie, carte Vitale acceptée. Les bilans du sportif et les cours ne sont pas remboursés." },
    {
      type: "feature",
      title: "Le plateau de rééducation",
      kicker: "90 m² pour bouger",
      text: "Après le travail manuel en cabine, la séance se poursuit sur le plateau : tapis, cage de traction, haltères, élastiques et vélo. Le praticien règle chaque exercice, puis vous laisse le répéter à votre rythme.",
      photo: 2,
      items: [{ title: "Trois cabines individuelles" }, { title: "Tapis de course avec analyse vidéo" }, { title: "Vestiaire et douche sur place" }],
    },
    {
      type: "steps",
      title: "Votre parcours de soins",
      kicker: "De l'ordonnance à l'autonomie",
      items: [
        { title: "L'ordonnance", text: "Votre médecin prescrit la rééducation. Apportez l'ordonnance, vos comptes rendus et vos examens d'imagerie au premier rendez-vous." },
        { title: "Le bilan", text: "Le kinésithérapeute vous examine, mesure mobilité et force, et fixe avec vous des objectifs concrets." },
        { title: "Les séances", text: "Deux à trois séances par semaine en général : travail manuel en cabine, puis exercices guidés sur le plateau." },
        { title: "La suite", text: "Vous repartez avec un programme d'exercices à faire chez vous. Un compte rendu est adressé à votre médecin." },
      ],
    },
    {
      type: "planning",
      title: "Les cours de la semaine",
      kicker: "Six personnes au plus",
      items: [
        { title: "Lundi", points: ["12:30 · Gym du dos", "18:30 · Pilates sur tapis"] },
        { title: "Mardi", points: ["09:00 · Pilates sur tapis", "19:00 · Renforcement du coureur"] },
        { title: "Mercredi", points: ["12:30 · Gym du dos", "17:30 · Mobilité des épaules"] },
        { title: "Jeudi", points: ["09:00 · Gym douce seniors", "18:30 · Pilates sur tapis"] },
        { title: "Vendredi", points: ["12:30 · Étirements", "17:30 · Gym du dos"] },
        { title: "Samedi", points: ["09:30 · Pilates sur tapis", "10:45 · Renforcement du coureur"] },
      ],
    },
    {
      type: "team",
      title: "Les praticiens",
      kicker: "Trois kinésithérapeutes",
      items: [
        { title: "Élodie Castan", value: "Masseur-kinésithérapeute", text: "Rééducation du dos, rééducation périnéale et cours de Pilates." },
        { title: "Thomas Rey", value: "Masseur-kinésithérapeute", text: "Kinésithérapie du sport : genou, épaule, bilans du coureur." },
        { title: "Inès Barrau", value: "Masseur-kinésithérapeute", text: "Kinésithérapie respiratoire, nourrissons et séances à domicile." },
      ],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      kicker: "Avant la première séance",
      items: [
        { title: "Faut-il une ordonnance ?", text: "Oui pour que les séances soient prises en charge par l'Assurance Maladie. Les bilans du sportif, les massages de récupération et les cours collectifs sont accessibles sans prescription." },
        { title: "Comment m'habiller ?", text: "Une tenue souple et une paire de chaussures propres pour le plateau. Un vestiaire et une douche sont à votre disposition." },
        { title: "Combien de temps dure une séance ?", text: "Trente minutes avec le praticien, puis vingt à trente minutes d'exercices en autonomie si votre rééducation le prévoit." },
        { title: "Que faire en cas d'empêchement ?", text: "Prévenez le cabinet au moins 24 heures à l'avance par téléphone : le créneau pourra être proposé à un autre patient." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Indiquez le motif de votre prescription et vos disponibilités : le cabinet vous rappelle pour fixer le bilan." },
  ],
  photos: [
    { id: 20860587, alt: "La kinésithérapeute mobilise la jambe d'un patient allongé", focus: "60% 40%" },
    { id: 20860613, alt: "Exercices d'étirement au sol sur le plateau de rééducation", focus: "50% 65%" },
    { id: 20860619, alt: "Travail au sol guidé par le praticien sur le plateau" },
    { id: 20860611, alt: "Mobilisation de la nuque, gros plan sur les mains" },
    { id: 20860609, alt: "Travail de flexion du genou" },
    { id: 20860577, alt: "Test de mobilité du tronc" },
    { id: 20860599, alt: "Examen des cervicales, patient assis" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 5, title: "Le bilan", text: "Le praticien observe vos mouvements et mesure ce qui est limité ou douloureux." },
      { photo: 0, title: "Le soin manuel", text: "En cabine, trente minutes en tête-à-tête : mobilisations, étirements, massage." },
      { photo: 2, title: "Le plateau", text: "Les exercices se règlent avec le praticien, puis se répètent à votre rythme." },
    ],
  },
};

export default trade;
