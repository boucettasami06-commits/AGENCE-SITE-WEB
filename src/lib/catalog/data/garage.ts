import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "garage",
  sector: "automobile",
  name: "Garage",
  synonyms: ["garage", "garagiste", "mécanicien", "mecanique auto", "entretien voiture", "réparation automobile", "vidange", "révision", "freins", "pneus", "atelier mécanique", "diagnostic auto"],
  activity: "Garage automobile",
  business: { name: "Garage Kervella", address: "38 boulevard Victor-Hugo", postalCode: "44200", city: "Nantes", phone: "02 61 91 44 38", email: "contact@garage-kervella.example" },
  look: { accent: "#1f4fa3", ink: "#0d1420", paper: "#f1f3f0", font: "grotesk" },
  title: "L'atelier mécanique de {city}, sans mauvaise surprise",
  tagline: "Entretien, freinage, diagnostic : un devis écrit avant chaque intervention.",
  intro:
    "Chez {name}, on commence par écouter : le bruit qui vous inquiète, le voyant qui s'allume, la date de la prochaine révision. Le véhicule passe ensuite sur le pont, et vous recevez un devis écrit, ligne par ligne, avant que la moindre pièce soit commandée.\n\nL'atelier entretient et répare toutes les motorisations, essence, diesel et hybrides, à {city}. Les pièces remplacées vous sont montrées à la restitution, et la facture correspond au devis.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les tarifs",
  services: [
    ["Entretien", "Vidange et filtre à huile", "Huile aux normes du constructeur, indicateur remis à zéro", "dès 89 €"],
    ["Entretien", "Révision constructeur", "Selon le plan d'entretien du constructeur, carnet tamponné", "dès 189 €"],
    ["Entretien", "Climatisation", "Contrôle d'étanchéité, recharge en gaz, filtre d'habitacle", "79 €"],
    ["Freinage et pneus", "Plaquettes avant", "Dépose, pose, contrôle des disques et du liquide de frein", "dès 119 €"],
    ["Freinage et pneus", "Disques et plaquettes", "Train avant ou arrière, pièces de qualité d'origine", "dès 249 €"],
    ["Freinage et pneus", "Montage et équilibrage", "Quatre pneus, valves neuves, pressions ajustées", "60 €"],
    ["Mécanique", "Diagnostic électronique", "Lecture des défauts, essai routier, compte rendu écrit", "59 €"],
    ["Mécanique", "Kit de distribution", "Courroie, galets et pompe à eau, selon la motorisation", "dès 490 €"],
    ["Mécanique", "Embrayage", "Kit complet, volant moteur contrôlé", "sur devis"],
    ["Contrôle technique", "Préparation au contrôle", "Vérification des points de contrôle avant le passage", "39 €"],
    ["Contrôle technique", "Remise en conformité", "Réparations après contre-visite, devis avant travaux", "sur devis"],
  ],
  hours: [
    [["08:00", "12:00"], ["13:30", "18:30"]],
    [["08:00", "12:00"], ["13:30", "18:30"]],
    [["08:00", "12:00"], ["13:30", "18:30"]],
    [["08:00", "12:00"], ["13:30", "18:30"]],
    [["08:00", "12:00"], ["13:30", "18:00"]],
    [["09:00", "12:00"]],
    null,
  ],
  blocks: [
    { type: "offer", title: "Prestations et tarifs", kicker: "Atelier toutes marques", text: "Tarifs indicatifs, main-d'œuvre comprise. Le devis définitif dépend du modèle et de la motorisation." },
    {
      type: "feature",
      title: "Le contrôle sur pont",
      kicker: "Avant tout devis",
      text: "Chaque véhicule est levé et inspecté à la lampe : trains roulants, freinage, échappement, fuites éventuelles. Vous savez ce qui est urgent, ce qui peut attendre et ce qui va bien.",
      photo: 1,
      items: [{ title: "Inspection du soubassement" }, { title: "Lecture des codes défauts" }, { title: "Compte rendu remis par écrit" }],
    },
    {
      type: "steps",
      title: "Comment ça se passe",
      kicker: "De l'accueil à la restitution",
      items: [
        { title: "Vous déposez le véhicule", text: "Sur rendez-vous, dès 8 h. Nous notons vos remarques et le kilométrage avec vous." },
        { title: "Nous établissons le diagnostic", text: "Contrôle sur pont et lecture électronique, dans la journée pour un entretien courant." },
        { title: "Vous validez le devis", text: "Pièces, main-d'œuvre et délai détaillés. Rien n'est engagé sans votre accord." },
        { title: "Vous reprenez les clés", text: "Essai routier effectué, pièces remplacées présentées, facture conforme au devis." },
      ],
    },
    {
      type: "plans",
      title: "Les forfaits entretien",
      kicker: "Prix fixes",
      items: [
        { title: "Vidange", value: "89 €", text: "Pour les petits rouleurs, entre deux révisions.", points: ["Huile et filtre à huile", "Niveaux complétés", "Contrôle visuel en 20 points"] },
        { title: "Révision", value: "189 €", text: "L'entretien annuel selon le carnet du constructeur.", points: ["Vidange et filtres", "Freins et pneus contrôlés", "Diagnostic électronique", "Carnet tamponné"] },
        { title: "Avant départ", value: "49 €", text: "Un contrôle complet avant un long trajet.", points: ["Pression et usure des pneus", "Freinage et éclairage", "Niveaux et batterie"] },
      ],
    },
    {
      type: "team",
      title: "L'équipe de l'atelier",
      items: [
        { title: "Yann Kervella", value: "Chef d'atelier", text: "Il établit les diagnostics et vous explique chaque devis." },
        { title: "Inès Morvan", value: "Mécanicienne", text: "Freinage, distribution, embrayage : la mécanique lourde passe par elle." },
        { title: "Mathieu Le Goff", value: "Réception et pneumatiques", text: "Il vous accueille, planifie les rendez-vous et monte vos pneus." },
      ],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Entretenez-vous les véhicules encore sous garantie ?", text: "Oui. L'entretien est réalisé selon le plan du constructeur, avec des pièces de qualité équivalente à l'origine, et le carnet est tamponné." },
        { title: "Puis-je attendre sur place ?", text: "Pour une vidange ou un montage de pneus, comptez une heure environ. Un espace d'attente avec café et wifi est à votre disposition." },
        { title: "Proposez-vous un véhicule de prêt ?", text: "Oui, sur réservation, pour les interventions de plus d'une journée. Il suffit de le demander à la prise de rendez-vous." },
        { title: "Le devis est-il payant ?", text: "Non. Seul le diagnostic électronique est facturé, et son montant est déduit si vous nous confiez la réparation." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous à l'atelier", text: "Indiquez votre véhicule et le créneau souhaité : nous vous rappelons pour confirmer." },
  ],
  photos: [
    { id: 8985662, alt: "L'atelier : un véhicule sur le pont, le mécanicien au travail", focus: "35% 55%" },
    { id: 8986036, alt: "Inspection du soubassement à la lampe", focus: "70% 55%" },
    { id: 8985455, alt: "Contrôle des niveaux sous le capot" },
    { id: 8985510, alt: "Culasse en cours de remontage sur l'établi", focus: "40% 55%" },
    { id: 8985449, alt: "Le mécanicien choisit ses outils près de la verrière", focus: "55% 45%" },
    { id: 8985460, alt: "Contrôle du niveau d'huile à la jauge", focus: "25% 40%" },
    { id: 8985666, alt: "Dépose d'une roue sous le pont élévateur", focus: "65% 60%" },
    { id: 8985665, alt: "Serrage d'un train roulant, véhicule levé", focus: "35% 45%" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 0, title: "L'atelier", text: "Le véhicule monte sur le pont dès son arrivée : on regarde avant de parler de prix." },
      { photo: 1, title: "Le diagnostic", text: "Soubassement inspecté à la lampe, défauts lus à la valise, compte rendu écrit." },
      { photo: 3, title: "La mécanique", text: "Distribution, culasse, embrayage : les interventions lourdes se font sur place." },
      { photo: 5, title: "Le contrôle final", text: "Niveaux vérifiés, essai routier, puis les clés vous sont rendues." },
    ],
  },
};

export default trade;
