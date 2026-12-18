import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "osteopathe",
  sector: "sante",
  name: "Ostéopathe",
  synonyms: ["ostéo", "osteo", "ostéopathe", "ostéopathie", "cabinet d'ostéopathie", "ostéopathe nourrisson", "ostéopathe du sport", "ostéopathe femme enceinte", "mal de dos", "thérapie manuelle"],
  activity: "Cabinet d'ostéopathie",
  business: { name: "Ostéopathie du Thiou", address: "6 rue Sommeiller", postalCode: "74000", city: "Annecy", phone: "04 65 71 74 06", email: "cabinet@osteo-thiou.example" },
  look: { accent: "#3d6b5a", ink: "#121a17", paper: "#f4f3ee", font: "serif" },
  title: "Ostéopathie à {city}, du nourrisson à l'adulte",
  tagline: "Consultations de 45 minutes, sur rendez-vous du lundi au samedi.",
  intro:
    "{name} reçoit nourrissons, enfants, adultes, sportifs et femmes enceintes. Chaque consultation dure quarante-cinq minutes et commence par un entretien : motif de la visite, antécédents, examens déjà réalisés.\n\nViennent ensuite les tests de mobilité, puis un traitement exclusivement manuel, adapté à l'âge et à la situation de chacun. Si un avis médical paraît nécessaire, vous êtes orienté vers votre médecin. Le cabinet se trouve au centre de {city}, à cinq minutes de la gare.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les consultations",
  services: [
    ["Consultations", "Consultation adulte", "45 minutes : entretien, tests de mobilité, traitement manuel", "65 €"],
    ["Consultations", "Consultation enfant", "De 3 à 15 ans, en présence d'un parent", "55 €"],
    ["Consultations", "Consultation nourrisson", "Jusqu'à 2 ans, 30 à 40 minutes, carnet de santé demandé", "55 €"],
    ["Consultations", "Femme enceinte", "Pendant la grossesse et après la naissance", "65 €"],
    ["Sportifs", "Bilan du sportif", "Avant la saison ou une épreuve : tests de mobilité", "65 €"],
    ["Sportifs", "Suivi après une blessure", "En lien avec votre médecin ou votre kinésithérapeute", "65 €"],
    ["Sur demande", "Consultation à domicile", "Annecy et communes voisines", "90 €"],
    ["Sur demande", "Créneau du jour", "Selon les disponibilités, samedi matin compris", "75 €"],
  ],
  hours: [[["08:30", "19:30"]], [["08:30", "19:30"]], [["08:30", "19:30"]], [["08:30", "19:30"]], [["08:30", "19:00"]], [["09:00", "13:00"]], null],
  blocks: [
    { type: "offer", title: "Les consultations", kicker: "Tarifs", text: "L'ostéopathie n'est pas remboursée par l'Assurance Maladie. Une facture vous est remise pour votre mutuelle, qui peut prendre en charge une partie des séances." },
    {
      type: "feature",
      title: "Une consultation, pas à pas",
      kicker: "45 minutes",
      text: "Le praticien prend le temps de comprendre le motif de votre visite avant de poser les mains. Les tests se font debout, assis puis allongé ; les gestes sont expliqués au fur et à mesure et ajustés à votre confort.",
      photo: 1,
      items: [{ title: "Entretien détaillé en début de séance" }, { title: "Traitement exclusivement manuel" }, { title: "Conseils remis en fin de consultation" }],
    },
    {
      type: "steps",
      title: "Le déroulé de la séance",
      kicker: "Ce qui vous attend",
      items: [
        { title: "L'entretien", text: "Motif de la consultation, antécédents, traitements en cours. Apportez vos radiographies et comptes rendus récents." },
        { title: "Les tests", text: "Le praticien observe votre posture et teste la mobilité des articulations et des tissus, zone par zone." },
        { title: "Le traitement", text: "Des techniques manuelles choisies selon votre âge et votre situation, toujours expliquées avant d'être réalisées." },
        { title: "Les conseils", text: "Posture, exercices simples, délai avant de reprendre le sport. Le praticien vous indique s'il est utile de revenir." },
      ],
    },
    {
      type: "plans",
      title: "Trois consultations",
      kicker: "Selon l'âge et le motif",
      items: [
        { title: "Adulte", value: "65 €", text: "Dos, nuque, épaules, bassin, mâchoire : la consultation la plus demandée.", points: ["45 minutes", "Tests debout et allongé", "Facture pour la mutuelle"] },
        { title: "Nourrisson", value: "55 €", text: "Une séance courte, sur les genoux du parent ou sur la table.", points: ["30 à 40 minutes", "Gestes très doux", "Carnet de santé demandé"] },
        { title: "Sportif", value: "65 €", text: "Un bilan de mobilité avant la saison ou après une blessure.", points: ["45 minutes", "Tests en mouvement", "Conseils de reprise"] },
      ],
    },
    { type: "facts", items: [{ value: "45 min", title: "par consultation" }, { value: "Lun → Sam", title: "sur rendez-vous" }, { value: "5 min", title: "à pied de la gare" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      kicker: "Avant de venir",
      items: [
        { title: "Faut-il une ordonnance ?", text: "Non, l'ostéopathe se consulte directement. Pour un nourrisson de moins de six mois, un certificat médical de non contre-indication peut être demandé selon les gestes envisagés." },
        { title: "La séance est-elle remboursée ?", text: "Pas par l'Assurance Maladie. De nombreuses mutuelles prévoient un forfait annuel : une facture vous est remise en fin de consultation." },
        { title: "Comment s'habiller ?", text: "Une tenue souple suffit. Selon la zone examinée, le praticien peut vous demander de retirer un vêtement ; un drap est à votre disposition." },
        { title: "Que faire après la séance ?", text: "Évitez le sport intense pendant 48 heures et buvez de l'eau. Une fatigue ou des courbatures passagères sont possibles ; appelez le cabinet si elles durent." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Précisez l'âge du patient et le motif de la consultation : nous vous proposons un créneau adapté." },
  ],
  photos: [
    { id: 4506216, alt: "L'ostéopathe pose les mains sur le front et la nuque d'une patiente", focus: "40% 40%" },
    { id: 4506109, alt: "Mains de l'ostéopathe sur le bas du dos d'une patiente", focus: "45% 50%" },
    { id: 4506110, alt: "Test de mobilité de l'omoplate" },
    { id: 4506162, alt: "Travail manuel sur les cervicales" },
    { id: 4506105, alt: "La patiente montre la zone douloureuse, entre nuque et épaule" },
    { id: 4506107, alt: "Examen du dos, patiente assise sur la table" },
    { id: 4506167, alt: "Mobilisation de la nuque, vue d'ensemble" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Dos et lombaires", "Nuque", "Épaules", "Bassin", "Mâchoire", "Posture"],
    chapters: [
      { photo: 4, title: "L'écoute", text: "Vous montrez où cela gêne, depuis quand, et dans quels gestes du quotidien." },
      { photo: 2, title: "Les tests", text: "Le praticien compare la mobilité des deux côtés, articulation après articulation." },
      { photo: 3, title: "Le geste", text: "Des techniques manuelles précises, expliquées avant d'être réalisées." },
    ],
  },
};

export default trade;
