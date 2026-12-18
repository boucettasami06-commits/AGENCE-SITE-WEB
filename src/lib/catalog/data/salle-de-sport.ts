import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "salle-de-sport",
  sector: "sport",
  name: "Salle de sport",
  synonyms: ["salle de sport", "fitness", "musculation", "salle de musculation", "club de fitness", "cross training", "gym", "cardio", "cours collectifs", "remise en forme", "haltérophilie"],
  activity: "Salle de sport",
  business: { name: "Halle Seize", address: "16 rue de Wazemmes", postalCode: "59000", city: "Lille", phone: "03 53 01 42 16", email: "bonjour@halle-seize.example" },
  look: { accent: "#1f7a8c", ink: "#0d1418", paper: "#eef1f0", font: "archivo" },
  title: "S'entraîner sérieusement à {city}",
  tagline: "Plateau de force, cardio et cours en petit groupe, sous les verrières d'un atelier.",
  intro:
    "{name} occupe une ancienne halle d'atelier : 900 m² sous de grandes verrières, un plateau de force, un espace cardio et une zone de cours. Les postes sont espacés, les barres sont rangées, et un coach est présent sur le plateau à chaque créneau.\n\nVous venez quand vous voulez, seul ou en cours : douze places par séance, à réserver depuis votre espace. La première séance est offerte, le temps de visiter les lieux à {city} et d'essayer le matériel.",
  cta: "Séance d'essai offerte",
  ctaMore: "Voir le planning",
  services: [
    ["Entraînement libre", "Plateau de force", "Six racks, barres olympiques, haltères de 2 à 50 kg", "Inclus"],
    ["Entraînement libre", "Espace cardio", "Rameurs, vélos à air, tapis de course et skis d'intérieur", "Inclus"],
    ["Entraînement libre", "Entrée à la journée", "Plateau, cardio et vestiaires, sans abonnement", "12 €"],
    ["Cours collectifs", "Cross training", "Circuit complet de 50 minutes, douze places", "Inclus"],
    ["Cours collectifs", "Renforcement", "Haltères, kettlebells et poids du corps, tous niveaux", "Inclus"],
    ["Cours collectifs", "Mobilité", "Étirements guidés et travail articulaire, 45 minutes", "Inclus"],
    ["Cours collectifs", "Cours à l'unité", "Sans abonnement, à réserver la veille", "15 €"],
    ["Accompagnement", "Bilan de départ", "Une heure avec un coach : objectifs, postures, programme", "Offert"],
    ["Accompagnement", "Coaching individuel", "Séance d'une heure sur le plateau", "55 €"],
    ["Accompagnement", "Programme sur mesure", "Plan de huit semaines, revu à mi-parcours", "90 €"],
  ],
  hours: [[["06:30", "22:00"]], [["06:30", "22:00"]], [["06:30", "22:00"]], [["06:30", "22:00"]], [["06:30", "21:00"]], [["08:00", "19:00"]], [["09:00", "14:00"]]],
  blocks: [
    { type: "offer", title: "Les activités", kicker: "Plateau, cardio, cours", text: "Les activités marquées « Inclus » sont comprises dans les abonnements. Prêt de serviette et casiers à code sur place." },
    {
      type: "feature",
      title: "Le plateau de force",
      kicker: "Le cœur de la halle",
      text: "Six racks, des barres olympiques, une ligne d'haltères jusqu'à 50 kg et un mur de médecine-balls. Les postes sont assez espacés pour travailler lourd sans se gêner, et le coach du créneau règle un placement ou assure une barre sur simple demande.",
      photo: 1,
      items: [{ title: "Six racks et plateformes de tirage" }, { title: "Haltères de 2 à 50 kg" }, { title: "Un coach présent à chaque créneau" }],
    },
    {
      type: "planning",
      title: "La semaine de cours",
      kicker: "Douze places par séance",
      text: "Réservation ouverte sept jours à l'avance. Annulation sans frais jusqu'à deux heures avant le cours.",
      items: [
        { title: "Lundi", points: ["07:00 · Cross training", "12:30 · Renforcement", "18:30 · Cross training", "19:30 · Mobilité"] },
        { title: "Mardi", points: ["07:00 · Renforcement", "12:30 · Cross training", "18:30 · Haltérophilie", "19:30 · Cardio"] },
        { title: "Mercredi", points: ["07:00 · Cross training", "12:30 · Mobilité", "18:30 · Renforcement", "19:30 · Cross training"] },
        { title: "Jeudi", points: ["07:00 · Cardio", "12:30 · Cross training", "18:30 · Haltérophilie", "19:30 · Renforcement"] },
        { title: "Vendredi", points: ["07:00 · Cross training", "12:30 · Renforcement", "18:00 · Cross training"] },
        { title: "Samedi", points: ["09:30 · Cross training", "10:45 · Initiation barre", "12:00 · Mobilité"] },
      ],
    },
    {
      type: "plans",
      title: "Les abonnements",
      kicker: "Sans frais d'inscription",
      items: [
        { title: "Plateau", value: "39 € / mois", text: "L'accès libre au plateau et au cardio, tous les jours.", points: ["Plateau de force et cardio", "Vestiaires et casiers", "Bilan de départ offert"] },
        { title: "Complet", value: "55 € / mois", text: "L'accès libre et tous les cours de la semaine.", points: ["Cours collectifs illimités", "Réservation sept jours avant", "Un invité par mois", "Sans engagement"] },
        { title: "Carnet", value: "110 €", text: "Dix entrées ou cours, valables six mois, à utiliser à votre rythme.", points: ["Dix séances au choix", "Valable six mois", "Partageable à deux"] },
      ],
    },
    { type: "facts", items: [{ value: "900 m²", title: "sous verrière" }, { value: "12", title: "places par cours" }, { value: "7 j / 7", title: "dès 6 h 30 en semaine" }] },
    {
      type: "gallery",
      title: "Dans la halle",
      items: [{ title: "Le plateau de force" }, { title: "Les vélos à air" }, { title: "Au rameur" }, { title: "Cours en petit groupe" }, { title: "Les cordes ondulatoires" }, { title: "La ligne d'haltères" }, { title: "L'échauffement" }],
    },
    {
      type: "faq",
      title: "Avant de vous inscrire",
      items: [
        { title: "Peut-on venir sans avoir jamais pratiqué ?", text: "Oui. Le bilan de départ sert à cela : un coach vous montre les mouvements de base et vous remet un premier programme adapté à votre niveau." },
        { title: "Comment se passe la séance d'essai ?", text: "Vous choisissez un créneau, un coach vous fait visiter la halle puis vous vous entraînez librement ou suivez un cours. Prévoyez une tenue, une serviette et une gourde." },
        { title: "Les abonnements sont-ils avec engagement ?", text: "Non. Les formules mensuelles se résilient à tout moment, en prévenant un mois à l'avance. Le carnet de dix séances reste valable six mois." },
        { title: "Y a-t-il des douches et des casiers ?", text: "Oui : deux vestiaires avec douches individuelles et casiers à code. Vous n'avez pas besoin d'apporter de cadenas." },
      ],
    },
    { type: "booking", mode: "essai", title: "Réserver une séance d'essai", text: "Choisissez un créneau : la première séance est offerte, et nous vous confirmons le rendez-vous par téléphone." },
  ],
  photos: [
    { id: 6390238, alt: "Une adhérente, barre en main, devant le mur de médecine-balls et d'haltères", focus: "50% 45%" },
    { id: 6388373, alt: "Le plateau de force : cages, cordes et boxes sous les verrières", focus: "62% 50%" },
    { id: 6389865, alt: "Vélos à air alignés face aux fenêtres" },
    { id: 6389869, alt: "Séance de rameur dans l'espace cardio", focus: "65% 45%" },
    { id: 6388367, alt: "Deux adhérents en pompes inclinées sur des boxes pendant un cours", focus: "55% 65%" },
    { id: 6389510, alt: "Travail aux cordes ondulatoires sur le plateau" },
    { id: 6389886, alt: "Rangée d'haltères hexagonaux" },
    { id: 6390230, alt: "Échauffement à la corde à sauter avant le cours" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 0, title: "Le plateau de force", text: "Racks, barres et haltères jusqu'à 50 kg : de quoi travailler lourd, sans attendre son tour." },
      { photo: 3, title: "L'espace cardio", text: "Rameurs et vélos à air face aux verrières, pour s'échauffer ou finir la séance." },
      { photo: 4, title: "Les cours", text: "Douze places par créneau et un coach qui corrige : tout le planning tient sur une semaine." },
      { photo: 7, title: "La séance d'essai", text: "Une heure offerte pour visiter, essayer le matériel et choisir votre formule." },
    ],
  },
};

export default trade;
