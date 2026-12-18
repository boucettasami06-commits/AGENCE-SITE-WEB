import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "organisme-de-formation",
  sector: "services",
  name: "Organisme de formation",
  synonyms: ["formation", "organisme de formation", "centre de formation", "formation professionnelle", "formation continue", "formation management", "formation excel", "formation en entreprise", "formateur", "formation intra", "formation inter"],
  activity: "Organisme de formation professionnelle",
  business: { name: "Trame Formation", address: "5 quai Kléber", postalCode: "67000", city: "Strasbourg", phone: "03 53 01 67 05", email: "inscription@trame-formation.example" },
  look: { accent: "#127a55", ink: "#0f1915", paper: "#f3f6f2", font: "archivo" },
  title: "Des formations courtes, à mettre en pratique lundi",
  tagline: "Management, bureautique, vente : dix participants au plus, à {city} ou dans vos locaux.",
  intro:
    "{name} forme les salariés et les indépendants à des compétences directement utiles au travail : encadrer une équipe, conduire une réunion, maîtriser un tableur, vendre et négocier. Les sessions durent un ou deux jours et réunissent dix participants au plus.\n\nChaque journée alterne apports courts et mises en situation sur vos propres cas : vos fichiers, vos réunions, vos clients. Les sessions ont lieu dans nos deux salles du centre de {city}, ou dans votre entreprise avec un programme adapté. Une attestation de fin de formation est remise à chaque participant.",
  cta: "Demander un devis",
  ctaMore: "Voir le catalogue",
  services: [
    ["Management", "Manager une équipe", "Deux jours : déléguer, faire un retour, mener un entretien", "1 290 € HT"],
    ["Management", "Conduire une réunion utile", "Une journée : préparer, animer, décider, suivre", "690 € HT"],
    ["Management", "Gérer les situations tendues", "Deux jours de mises en situation filmées", "1 350 € HT"],
    ["Bureautique et numérique", "Excel : formules et tableaux croisés", "Deux jours de pratique sur vos propres fichiers", "890 € HT"],
    ["Bureautique et numérique", "Prendre en main l'IA générative", "Une journée : usages, limites, cas pratiques par métier", "750 € HT"],
    ["Bureautique et numérique", "Des présentations claires", "Une journée : structurer, alléger, parler devant un groupe", "690 € HT"],
    ["Vente", "Vendre sans forcer", "Deux jours : découverte du besoin, proposition, conclusion", "1 290 € HT"],
    ["Vente", "Négocier ses prix", "Une journée d'exercices et de jeux de rôle", "720 € HT"],
    ["Sur mesure", "Formation dans votre entreprise", "Programme adapté, jusqu'à dix personnes", "dès 1 900 € HT / jour"],
    ["Sur mesure", "Accompagnement individuel", "Séances d'une heure trente avec un formateur", "180 € HT / séance"],
  ],
  hours: [[["08:30", "18:00"]], [["08:30", "18:00"]], [["08:30", "18:00"]], [["08:30", "18:00"]], [["08:30", "17:00"]], null, null],
  blocks: [
    { type: "offer", title: "Le catalogue", kicker: "Sessions d'un ou deux jours", text: "Prix par participant, support de cours et déjeuner compris. Devis, programme détaillé et convention de formation envoyés sous 48 heures." },
    {
      type: "feature",
      title: "On apprend en faisant",
      kicker: "La pédagogie",
      text: "Pas de longue présentation : vingt minutes d'apport, puis un exercice. Chacun travaille sur un cas tiré de son quotidien, le présente au groupe et repart avec un plan d'action écrit pour les semaines suivantes.",
      photo: 2,
      items: [{ title: "Deux tiers du temps en pratique" }, { title: "Vos propres cas comme matière de travail" }, { title: "Un point à distance un mois après" }],
    },
    {
      type: "planning",
      title: "Les sessions de la semaine",
      kicker: "Exemple de calendrier",
      items: [
        { title: "Lundi", points: ["09:00 · Manager une équipe (jour 1)", "09:00 · Excel : formules (jour 1)"] },
        { title: "Mardi", points: ["09:00 · Manager une équipe (jour 2)", "09:00 · Excel : formules (jour 2)"] },
        { title: "Mercredi", points: ["09:00 · Conduire une réunion utile", "14:00 · Accompagnements individuels"] },
        { title: "Jeudi", points: ["09:00 · Vendre sans forcer (jour 1)", "09:00 · IA générative"] },
        { title: "Vendredi", points: ["09:00 · Vendre sans forcer (jour 2)", "09:00 · Des présentations claires"] },
      ],
    },
    {
      type: "steps",
      title: "De l'inscription à l'attestation",
      kicker: "Le parcours",
      items: [
        { title: "Le besoin", text: "Un échange de vingt minutes pour vérifier que la formation correspond à votre poste et à votre niveau." },
        { title: "L'inscription", text: "Vous recevez le devis, le programme et la convention. Un questionnaire recueille vos attentes dix jours avant." },
        { title: "La session", text: "De 9 h à 17 h, en groupe de dix au plus. Chaque participant travaille sur ses propres cas." },
        { title: "La suite", text: "Attestation et supports remis le dernier jour ; un point à distance avec le formateur un mois plus tard." },
      ],
    },
    { type: "facts", items: [{ value: "10", title: "participants au plus" }, { value: "7 h", title: "par journée de formation" }, { value: "Tram B", title: "arrêt Alt Winmärik, 4 min" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      kicker: "Financement, accès, organisation",
      items: [
        { title: "Comment financer une formation ?", text: "Le plus souvent par le plan de développement des compétences de l'employeur. Nous fournissons devis, programme et convention pour votre dossier de prise en charge." },
        { title: "Peut-on former toute une équipe ?", text: "Oui. La formation se tient alors dans vos locaux, à la date de votre choix, avec un programme construit à partir de vos situations de travail." },
        { title: "Les salles sont-elles accessibles ?", text: "Oui, de plain-pied avec ascenseur. Signalez-nous tout besoin d'aménagement à l'inscription : nous adaptons les supports et le rythme." },
        { title: "Que se passe-t-il si je dois annuler ?", text: "Jusqu'à dix jours avant la session, le report est gratuit. Passé ce délai, un collègue peut prendre votre place sans frais." },
      ],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Indiquez la formation, le nombre de participants et la période souhaitée : vous recevez devis et programme sous 48 heures." },
  ],
  photos: [
    { id: 1181396, alt: "Salle de formation : le groupe réuni autour d'une longue table, la formatrice au tableau", focus: "50% 60%" },
    { id: 1181401, alt: "Échanges entre participants autour de la table" },
    { id: 1181405, alt: "Participants pendant un exercice sur ordinateur" },
    { id: 1181605, alt: "Deux participantes travaillent en binôme, carnets ouverts" },
    { id: 1181715, alt: "Entretien individuel avec une formatrice" },
    { id: 1181408, alt: "Le groupe à l'écoute, de part et d'autre de la table" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 5, title: "Comprendre", text: "Vingt minutes d'apport, pas davantage, avant de passer à l'exercice." },
      { photo: 2, title: "Pratiquer", text: "Chacun travaille sur un cas tiré de son quotidien et le présente au groupe." },
      { photo: 3, title: "Ancrer", text: "En binôme, on rédige son plan d'action pour les semaines qui suivent." },
    ],
  },
};

export default trade;
