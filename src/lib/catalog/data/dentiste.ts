import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "dentiste",
  sector: "sante",
  name: "Cabinet dentaire",
  synonyms: ["dentiste", "cabinet dentaire", "chirurgien-dentiste", "chirurgien dentiste", "dentaire", "orthodontie", "implant dentaire", "implantologie", "détartrage", "soins dentaires", "urgence dentaire", "prothèse dentaire", "parodontie"],
  activity: "Cabinet dentaire",
  business: { name: "Cabinet dentaire Kervégan", address: "12 rue Kervégan", postalCode: "44000", city: "Nantes", phone: "02 61 91 44 12", email: "secretariat@cabinet-kervegan.example" },
  look: { accent: "#1f5c85", ink: "#0d1721", paper: "#f2f5f7", font: "jakarta" },
  title: "Votre cabinet dentaire à {city}",
  tagline: "Soins courants, prothèses et implants, sur rendez-vous du lundi au vendredi.",
  intro:
    "{name} reçoit adultes et enfants pour l'ensemble des soins dentaires : bilan, détartrage, traitement des caries, prothèses, implants et alignement. Trois salles de soins et une radiographie panoramique sont réunies sur place, de plain-pied.\n\nLe cabinet est conventionné. Chaque traitement est expliqué avant d'être commencé, et un devis écrit vous est remis pour tout acte de prothèse ou d'implantologie. Des créneaux sont gardés chaque matin pour les urgences, au centre de {city}.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les soins",
  services: [
    ["Soins courants", "Consultation et bilan", "Examen complet, radiographies si nécessaire, plan de soins", "23 €"],
    ["Soins courants", "Détartrage", "Nettoyage des dents et des gencives, polissage", "28,92 €"],
    ["Soins courants", "Soin d'une carie", "Restauration en composite, teinte ajustée à la dent", "tarif conventionnel"],
    ["Soins courants", "Dévitalisation", "Traitement des canaux de la dent sous anesthésie locale", "tarif conventionnel"],
    ["Prothèses et implants", "Couronne céramique", "Empreinte numérique, pose en deux rendez-vous", "selon devis"],
    ["Prothèses et implants", "Implant dentaire", "Bilan radiographique 3D, pose puis couronne sur implant", "selon devis"],
    ["Prothèses et implants", "Prothèse amovible", "Appareil partiel ou complet, réglages compris", "selon devis"],
    ["Esthétique et alignement", "Éclaircissement dentaire", "Gouttières sur mesure, suivi au cabinet", "dès 350 €"],
    ["Esthétique et alignement", "Gouttières d'alignement", "Aligneurs transparents pour adultes, après bilan", "selon devis"],
    ["Enfants", "Première visite", "Dès 3 ans : découverte du fauteuil et conseils de brossage", "23 €"],
    ["Enfants", "Scellement des sillons", "Protection des molaires définitives, par dent", "tarif conventionnel"],
  ],
  hours: [[["09:00", "12:30"], ["14:00", "19:00"]], [["09:00", "12:30"], ["14:00", "19:00"]], [["09:00", "12:30"], ["14:00", "18:00"]], [["09:00", "12:30"], ["14:00", "19:00"]], [["09:00", "12:30"], ["14:00", "17:00"]], null, null],
  blocks: [
    { type: "offer", title: "Les soins", kicker: "Adultes et enfants", text: "Cabinet conventionné, carte Vitale acceptée. Un devis écrit est remis avant tout acte de prothèse, d'implantologie ou d'alignement." },
    {
      type: "feature",
      title: "Les salles de soins",
      kicker: "Le cabinet",
      text: "Trois salles identiques, équipées d'un fauteuil récent, d'une caméra intra-orale et d'un écran pour suivre les explications du praticien. La radiographie panoramique se fait sur place, sans second rendez-vous.",
      photo: 4,
      items: [{ title: "Radiographie panoramique sur place" }, { title: "Empreintes numériques, sans pâte" }, { title: "Instruments stérilisés et tracés" }],
    },
    {
      type: "team",
      title: "L'équipe",
      kicker: "Praticiens et assistantes",
      items: [
        { title: "Dr Yann Le Goff", value: "Chirurgien-dentiste", text: "Soins courants, prothèses et implantologie." },
        { title: "Dr Camille Rousseau", value: "Chirurgien-dentiste", text: "Soins des enfants, parodontie et gouttières d'alignement." },
        { title: "Nolwenn Briand", value: "Assistante dentaire", text: "Assiste les praticiens au fauteuil et assure la stérilisation." },
        { title: "Sarah Mendy", value: "Secrétaire médicale", text: "Accueil, rendez-vous, devis et dossiers de mutuelle." },
      ],
    },
    {
      type: "steps",
      title: "Votre première consultation",
      kicker: "Comment cela se passe",
      items: [
        { title: "L'accueil", text: "Apportez votre carte Vitale, votre carte de mutuelle et vos radiographies récentes. Un court questionnaire médical est rempli sur place." },
        { title: "Le bilan", text: "Le praticien examine les dents et les gencives, et réalise les radiographies utiles. Comptez trente minutes." },
        { title: "Le plan de soins", text: "Les soins à prévoir vous sont expliqués à l'écran, avec leur ordre, leur durée et un devis écrit lorsqu'il y a lieu." },
        { title: "Les rendez-vous", text: "Le secrétariat fixe avec vous les séances suivantes. Un rappel vous est envoyé la veille par SMS." },
      ],
    },
    { type: "facts", items: [{ value: "Tram 1", title: "arrêt Bouffay, à 2 minutes" }, { value: "Urgences", title: "créneaux gardés le matin" }, { value: "5 j / 7", title: "du lundi au vendredi" }] },
    { type: "gallery", title: "Le cabinet en images", items: [{ title: "Un soin à quatre mains" }, { title: "Le dossier du patient" }, { title: "Les instruments d'examen" }, { title: "Une salle de soins" }, { title: "Modèle d'implant" }, { title: "Le poste du praticien" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      kicker: "Accès, urgences, règlement",
      items: [
        { title: "Que faire en cas d'urgence ?", text: "Appelez le cabinet dès l'ouverture, à 9 h : des créneaux sont gardés chaque matin. En dehors des horaires, composez le 15, qui vous orientera vers le dentiste de garde." },
        { title: "Comment venir au cabinet ?", text: "Tramway ligne 1, arrêt Bouffay, ou parking Feydeau à trois minutes à pied. Le cabinet est au rez-de-chaussée, accessible en fauteuil roulant." },
        { title: "Quels moyens de règlement acceptez-vous ?", text: "Carte bancaire, chèque et espèces. La carte Vitale est lue sur place et le tiers payant s'applique dans les cas prévus par l'Assurance Maladie." },
        { title: "Recevez-vous les enfants ?", text: "Oui, dès 3 ans. La première visite sert surtout à découvrir le fauteuil et les instruments, en présence d'un parent." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Indiquez le motif de votre visite et vos disponibilités : le secrétariat vous rappelle pour fixer le créneau." },
  ],
  photos: [
    { id: 6809642, alt: "Salle de soins du cabinet, fauteuil et plan de travail", focus: "50% 45%" },
    { id: 6812560, alt: "Le praticien et son assistante pendant un soin", focus: "50% 40%" },
    { id: 6812452, alt: "Le dentiste consulte un dossier près du fauteuil", focus: "30% 35%" },
    { id: 7787977, alt: "Instruments d'examen alignés sur un plateau clair" },
    { id: 6812480, alt: "Fauteuil de soins et éclairage opératoire" },
    { id: 6812500, alt: "Modèle transparent montrant un implant dentaire" },
    { id: 6812507, alt: "Tabouret du praticien et instruments rotatifs" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 2, title: "Le bilan", text: "Le praticien reprend votre dossier et vous explique ce qu'il observe avant tout soin." },
      { photo: 1, title: "Le soin", text: "Praticien et assistante travaillent à quatre mains, sous anesthésie locale si nécessaire." },
      { photo: 3, title: "L'hygiène", text: "Chaque instrument est stérilisé, mis sous sachet et tracé avant de revenir en salle." },
    ],
  },
};

export default trade;
