import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "cabinet-medical",
  sector: "sante",
  name: "Cabinet médical",
  synonyms: ["médecin", "medecin", "médecin généraliste", "généraliste", "cabinet médical", "docteur", "médecin traitant", "médecine générale", "maison de santé", "consultation médicale", "téléconsultation"],
  activity: "Cabinet de médecine générale",
  business: { name: "Cabinet médical du Quai du Wault", address: "17 quai du Wault", postalCode: "59800", city: "Lille", phone: "03 53 01 59 17", email: "secretariat@cabinet-wault.example" },
  look: { accent: "#3a4a8c", ink: "#12141f", paper: "#f5f3ee", font: "inter" },
  title: "Médecine générale à {city}",
  tagline: "Trois médecins généralistes, sur rendez-vous du lundi au samedi matin.",
  intro:
    "{name} réunit trois médecins généralistes conventionnés en secteur 1. Le cabinet assure le suivi des adultes, des enfants et des personnes âgées : consultations, vaccination, suivi des maladies chroniques, gynécologie courante et petits gestes techniques.\n\nLes consultations ont lieu sur rendez-vous, au cabinet ou en téléconsultation pour les patients déjà suivis. Des créneaux sont ouverts chaque matin pour les demandes du jour, et des visites à domicile sont assurées à {city} et dans les communes voisines.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les consultations",
  services: [
    ["Consultations", "Consultation de médecine générale", "Adultes et adolescents, sur rendez-vous", "30 €"],
    ["Consultations", "Consultation de l'enfant de moins de 6 ans", "Suivi de croissance, examens obligatoires", "35 €"],
    ["Consultations", "Téléconsultation", "Pour les patients déjà suivis au cabinet", "25 €"],
    ["Consultations", "Visite à domicile", "Pour les patients qui ne peuvent pas se déplacer", "40 €"],
    ["Suivi et prévention", "Suivi de maladie chronique", "Diabète, hypertension, asthme : consultation dédiée", "30 €"],
    ["Suivi et prévention", "Vaccination", "Calendrier vaccinal, rappels, conseils aux voyageurs", "30 €"],
    ["Suivi et prévention", "Suivi gynécologique", "Frottis, contraception, suivi de grossesse simple", "tarif conventionnel"],
    ["Actes et certificats", "Électrocardiogramme", "Réalisé au cabinet pendant la consultation", "tarif conventionnel"],
    ["Actes et certificats", "Petite chirurgie", "Sutures, retrait de points, soins de plaies", "tarif conventionnel"],
    ["Actes et certificats", "Certificat médical", "Pratique sportive ou aptitude : examen non remboursé", "30 €"],
  ],
  hours: [[["08:00", "12:30"], ["14:00", "19:00"]], [["08:00", "12:30"], ["14:00", "19:00"]], [["08:00", "12:30"], ["14:00", "19:00"]], [["08:00", "12:30"], ["14:00", "19:00"]], [["08:00", "12:30"], ["14:00", "18:00"]], [["08:30", "12:00"]], null],
  blocks: [
    { type: "offer", title: "Consultations et actes", kicker: "Secteur 1", text: "Médecins conventionnés en secteur 1, sans dépassement d'honoraires. Carte Vitale et tiers payant dans les cas prévus par l'Assurance Maladie." },
    {
      type: "team",
      title: "L'équipe médicale",
      kicker: "Trois médecins, un secrétariat",
      items: [
        { title: "Dr Hélène Vasseur", value: "Médecin généraliste", text: "Suivi des adultes, maladies chroniques, gynécologie courante." },
        { title: "Dr Karim Benali", value: "Médecin généraliste", text: "Médecine de l'enfant et de l'adolescent, vaccination, médecine du sport." },
        { title: "Dr Louise Delattre", value: "Médecin généraliste", text: "Suivi des personnes âgées et visites à domicile." },
        { title: "Margaux Lefebvre", value: "Secrétaire médicale", text: "Accueil, rendez-vous, renouvellements et transmission des résultats." },
      ],
    },
    {
      type: "feature",
      title: "Le temps de la consultation",
      kicker: "Vingt minutes par rendez-vous",
      text: "Chaque rendez-vous dure vingt minutes, davantage pour une première venue ou un suivi complexe. Le médecin vous écoute, vous examine, puis reprend avec vous le traitement et les examens à prévoir.",
      photo: 1,
      items: [{ title: "Dossier médical partagé entre les trois médecins" }, { title: "Électrocardiogramme et petits soins sur place" }, { title: "Ordonnances envoyées à votre pharmacie sur demande" }],
    },
    {
      type: "steps",
      title: "Première consultation",
      kicker: "Nouveaux patients",
      items: [
        { title: "Le rendez-vous", text: "Par téléphone ou par le formulaire. Précisez le motif : la durée du créneau en dépend." },
        { title: "Les documents", text: "Carte Vitale, carte de mutuelle, carnet de santé ou de vaccination, ordonnances et examens récents." },
        { title: "La consultation", text: "Le médecin reprend vos antécédents, vous examine et ouvre votre dossier au cabinet." },
        { title: "Le suivi", text: "Vous pouvez déclarer l'un des trois médecins comme médecin traitant ; en son absence, ses confrères ont accès à votre dossier." },
      ],
    },
    {
      type: "zone",
      title: "Visites à domicile",
      kicker: "Secteur couvert",
      text: "Les visites sont réservées aux patients suivis au cabinet qui ne peuvent pas se déplacer. Elles ont lieu en début d'après-midi, sur demande faite avant 10 h.",
      items: [{ title: "Lille" }, { title: "Lambersart" }, { title: "La Madeleine" }, { title: "Saint-André-lez-Lille" }, { title: "Marquette-lez-Lille" }, { title: "Loos" }],
    },
    {
      type: "faq",
      title: "Informations pratiques",
      kicker: "Urgences, accès, renouvellements",
      items: [
        { title: "Que faire en cas d'urgence ?", text: "En cas d'urgence vitale, appelez le 15. Le soir, la nuit et le week-end, le 15 vous oriente vers le médecin de garde ou la maison médicale de garde." },
        { title: "Recevez-vous sans rendez-vous ?", text: "Non. Des créneaux sont ouverts chaque matin pour les demandes du jour : appelez le secrétariat dès 8 h." },
        { title: "Comment renouveler une ordonnance ?", text: "Le renouvellement d'un traitement se fait en consultation, au cabinet ou en téléconsultation, afin de vérifier que le traitement reste adapté." },
        { title: "Comment venir au cabinet ?", text: "Métro ligne 1, station Rihour, puis huit minutes à pied. Le cabinet est au rez-de-chaussée, accessible en fauteuil roulant ; stationnement payant sur le quai." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Indiquez le médecin souhaité et le motif de la consultation : le secrétariat vous confirme le créneau par téléphone." },
  ],
  photos: [
    { id: 7579831, alt: "Une médecin échange avec son patient à son bureau", focus: "35% 40%" },
    { id: 7578803, alt: "Bureau de consultation : la médecin commente des résultats", focus: "50% 45%" },
    { id: 7579827, alt: "La médecin rédige une ordonnance" },
    { id: 7578800, alt: "Blouse blanche et stéthoscope, mains posées sur le bureau" },
    { id: 7579830, alt: "Examen de la gorge d'un patient" },
    { id: 7579828, alt: "Lecture d'une radiographie pulmonaire" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 0, title: "L'écoute", text: "La consultation commence par vos mots : ce qui vous amène, depuis quand, et ce qui a changé." },
      { photo: 3, title: "L'examen", text: "Tension, auscultation, examen clinique : le médecin vous explique ce qu'il recherche." },
      { photo: 2, title: "L'ordonnance", text: "Traitement, examens, prochain rendez-vous : tout est repris avec vous avant de partir." },
    ],
  },
};

export default trade;
