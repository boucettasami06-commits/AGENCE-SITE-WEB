import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "paysagiste",
  sector: "habitat",
  name: "Paysagiste",
  synonyms: ["paysagiste", "jardinier", "jardinier paysagiste", "création de jardin", "entretien de jardin", "aménagement extérieur", "terrasse", "taille de haies", "tonte", "arrosage automatique", "espaces verts"],
  activity: "Paysagiste : création et entretien de jardins",
  business: { name: "Atelier Micocoulier", address: "34 avenue de la Justice de Castelnau", postalCode: "34090", city: "Montpellier", phone: "04 65 71 52 90", email: "bonjour@atelier-micocoulier.example" },
  look: { accent: "#1d6b4c", ink: "#0d1711", paper: "#f1f4ea", font: "bricolage" },
  title: "Des jardins dessinés pour le climat de {city}",
  tagline: "Création, plantation et entretien : un jardin qui vit bien, été comme hiver.",
  intro:
    "{name} conçoit, plante et entretient des jardins à {city} et alentour. Nous partons du terrain tel qu'il est : son exposition, son sol, l'eau disponible. Les végétaux sont choisis pour s'y plaire sans arrosage constant, et les terrasses, murets et allées sont bâtis pour durer.\n\nUn jardin ne se livre pas, il s'installe. Nous suivons les plantations pendant leur première année, puis nous pouvons assurer l'entretien au fil des saisons : taille, tonte, paillage, réglage de l'arrosage.",
  cta: "Demander un devis",
  ctaMore: "Voir nos jardins",
  services: [
    ["Création", "Étude et plan de jardin", "Relevé, plan d'aménagement et liste des végétaux", "dès 650 €"],
    ["Création", "Terrasse en bois ou en pierre", "Fondation, pose et finitions, prix au m²", "dès 140 €"],
    ["Création", "Muret en pierre sèche", "Pierre locale montée sans mortier, prix au m²", "dès 320 €"],
    ["Création", "Massifs et plantations", "Préparation du sol, végétaux et paillage, prix au m²", "dès 45 €"],
    ["Création", "Gazon en plaques", "Nivellement, pose et premier arrosage, prix au m²", "dès 18 €"],
    ["Arrosage et éclairage", "Arrosage goutte-à-goutte", "Programmateur, réseau enterré et réglages par zone", "dès 900 €"],
    ["Arrosage et éclairage", "Éclairage de jardin", "Balisage des allées et mise en valeur des arbres", "sur devis"],
    ["Entretien", "Tonte et bordures", "Tonte, finitions et ramassage, prix par passage", "dès 45 €"],
    ["Entretien", "Taille de haies", "Taille, évacuation des déchets verts, prix au mètre", "dès 9 €"],
    ["Entretien", "Taille d'oliviers et d'arbustes", "Taille de formation ou d'entretien, prix par sujet", "dès 60 €"],
  ],
  hours: [[["07:30", "12:00"], ["13:30", "17:30"]], [["07:30", "12:00"], ["13:30", "17:30"]], [["07:30", "12:00"], ["13:30", "17:30"]], [["07:30", "12:00"], ["13:30", "17:30"]], [["07:30", "12:00"], ["13:30", "16:30"]], null, null],
  blocks: [
    { type: "offer", title: "Création et entretien", kicker: "Prix de départ TTC", text: "Les prix dépendent de l'accès au terrain, du sol et des végétaux retenus : le devis est établi après visite." },
    {
      type: "feature",
      title: "Murets de pierre et massifs secs",
      kicker: "Savoir-faire",
      text: "Sur un terrain en pente, nous montons des murets en pierre sèche qui retiennent la terre, drainent l'eau et abritent la petite faune. Devant, des vivaces et des graminées choisies pour la chaleur : elles demandent peu d'eau une fois installées et fleurissent par vagues du printemps à l'automne.",
      photo: 1,
      items: [{ title: "Pierre locale, montée sans mortier" }, { title: "Végétaux adaptés au soleil et au vent" }, { title: "Paillage minéral pour garder la fraîcheur" }],
    },
    {
      type: "steps",
      title: "De la première visite au jardin planté",
      kicker: "Notre façon de faire",
      items: [
        { title: "Visite du terrain", text: "Nous regardons l'exposition, le sol, les vues à garder ou à cacher, et la façon dont vous vivez dehors." },
        { title: "Plan et devis", text: "Vous recevez un plan d'aménagement, la liste des végétaux et un devis poste par poste, à ajuster ensemble." },
        { title: "Chantier", text: "Terrassement et maçonnerie d'abord, réseaux d'arrosage ensuite, plantations en dernier, à la bonne saison." },
        { title: "Suivi", text: "Nous repassons pendant la première année pour contrôler la reprise, régler l'arrosage et remplacer ce qui doit l'être." },
      ],
    },
    {
      type: "plans",
      title: "Contrats d'entretien",
      kicker: "À l'année",
      items: [
        { title: "Essentiel", value: "110 € / mois", text: "Un passage par mois pour garder le jardin net toute l'année.", points: ["Tonte et bordures", "Désherbage des massifs", "Déchets verts évacués"] },
        { title: "Saisons", value: "190 € / mois", text: "Deux passages par mois et les tailles au bon moment.", points: ["Tonte et bordures", "Taille des haies et arbustes", "Réglage de l'arrosage", "Paillage de printemps"] },
        { title: "Sur mesure", value: "sur devis", text: "Grands jardins, copropriétés, résidences : un calendrier établi ensemble.", points: ["Visite annuelle de bilan", "Fréquence à la carte", "Un jardinier référent"] },
      ],
    },
    { type: "facts", items: [{ value: "Oct → Mars", title: "saison des plantations" }, { value: "1 h", title: "première visite au jardin" }, { value: "12 mois", title: "de suivi après plantation" }] },
    { type: "gallery", title: "Jardins et gestes", items: [{ title: "Murets et massifs" }, { title: "Terrasse dallée" }, { title: "Pas japonais" }, { title: "Arrosage du soir" }, { title: "Allée de dalles" }, { title: "Pavage et graminées" }, { title: "Plantation" }] },
    {
      type: "zone",
      title: "Secteur d'intervention",
      text: "Nous créons et entretenons des jardins à {city} et dans les communes alentour.",
      items: [{ title: "Castelnau-le-Lez" }, { title: "Lattes" }, { title: "Saint-Gély-du-Fesc" }, { title: "Grabels" }, { title: "Juvignac" }, { title: "Clapiers" }, { title: "Le Crès" }, { title: "Pérols" }],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Décrivez votre terrain et votre projet, création ou entretien : nous vous rappelons pour convenir d'une visite sur place." },
  ],
  photos: [
    { id: 38936334, alt: "Taille d'une haie à la cisaille dans la lumière du soir", focus: "55% 60%" },
    { id: 40098551, alt: "Murets en pierre et massifs fleuris sous un ciel bleu", focus: "50% 65%" },
    { id: 38188641, alt: "Terrasse dallée et salon de jardin entourés de haies" },
    { id: 39117267, alt: "Pas japonais traversant une pelouse, rocher et palmiers" },
    { id: 38936345, alt: "Arrosage d'un massif de grandes feuilles au tuyau" },
    { id: 34861784, alt: "Allée de dalles sinueuse bordée de couvre-sols" },
    { id: 39457329, alt: "Pavage clair, bornes de pierre et graminées" },
    { id: 27176773, alt: "Mains gantées installant de jeunes plants en pleine terre" },
  ],
  scene: {
    kind: "visite",
    hero: 1,
    chapters: [
      { photo: 2, title: "S'installer", text: "Une terrasse à l'abri du vent, cernée de feuillages : le salon d'été se pose au cœur du jardin." },
      { photo: 3, title: "Cheminer", text: "Des dalles posées dans l'herbe mènent d'un espace à l'autre sans jamais couper la pelouse." },
      { photo: 4, title: "Entretenir", text: "Un arrosage juste, une taille au bon moment : le jardin garde sa forme saison après saison." },
    ],
  },
};

export default trade;
