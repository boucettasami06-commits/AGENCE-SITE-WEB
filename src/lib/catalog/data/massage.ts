import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "massage",
  sector: "beaute",
  name: "Massage",
  synonyms: ["massage", "masseur", "masseuse", "massage bien-être", "praticien en massage", "massage californien", "massage relaxant", "modelage", "réflexologie", "massage duo", "deep tissue"],
  activity: "Massages de bien-être",
  business: { name: "Maison Ondée", address: "27 rue Oberkampf", postalCode: "75011", city: "Paris", phone: "01 99 00 27 11", email: "bonjour@maison-ondee.example" },
  look: { accent: "#8f6426", ink: "#17120c", paper: "#f6f0e6", font: "serif" },
  title: "Massages de bien-être à {city}",
  tagline: "Deux cabines, de l'huile tiède et une heure sans téléphone.",
  intro:
    "{name} propose des massages de bien-être dans deux cabines aux rideaux de lin, à l'écart de la rue. Chaque séance débute par dix minutes d'échange : les zones où vous aimez être massé, celles à éviter, la pression qui vous convient. Le massage est ensuite composé pour vous, à l'huile tiède.\n\nCalifornien, suédois, pressions profondes, réflexologie plantaire ou massage du cuir chevelu : les techniques se combinent au fil de la séance. Ces massages sont des soins de détente, sans visée médicale ni thérapeutique.",
  cta: "Réserver une séance",
  ctaMore: "Voir les massages",
  services: [
    ["Massages du corps", "Massage signature", "Corps entier, gestes longs et enveloppants, 60 minutes", "88 €"],
    ["Massages du corps", "Massage suédois", "Pétrissages toniques, pression moyenne à forte, 60 minutes", "92 €"],
    ["Massages du corps", "Pressions profondes", "Gestes lents et appuyés, 75 minutes", "110 €"],
    ["Massages du corps", "Massage signature long", "Le même, avec le visage et le cuir chevelu, 90 minutes", "125 €"],
    ["Massages ciblés", "Cuir chevelu et visage", "Sans huile dans les cheveux sur demande, 30 minutes", "50 €"],
    ["Massages ciblés", "Dos, nuque et épaules", "Le format court, à l'heure du déjeuner, 30 minutes", "52 €"],
    ["Massages ciblés", "Réflexologie plantaire", "Pressions du pouce sur la voûte plantaire, 45 minutes", "68 €"],
    ["À deux & futures mamans", "Massage prénatal", "Sur le côté, à partir du quatrième mois, 60 minutes", "92 €"],
    ["À deux & futures mamans", "Massage en duo", "Deux praticiennes, deux tables, une même cabine, 60 minutes", "176 €"],
  ],
  hours: [[["11:00", "20:00"]], [["10:00", "20:30"]], [["10:00", "20:30"]], [["10:00", "21:00"]], [["10:00", "21:00"]], [["10:00", "20:00"]], [["11:00", "18:00"]]],
  blocks: [
    { type: "offer", title: "Les massages", kicker: "Durées et tarifs", text: "Les durées sont des temps de massage effectifs. Prévoyez un quart d'heure de plus pour l'échange et le rhabillage." },
    {
      type: "feature",
      title: "Le massage signature",
      kicker: "Soixante minutes",
      text: "De longs mouvements qui partent des épaules et descendent jusqu'aux pieds, à l'huile de sésame tiédie. La pression s'ajuste pendant la séance, sur un simple mot de votre part.",
      photo: 1,
      items: [{ title: "Huile tiédie avant chaque geste" }, { title: "Pression ajustée à la demande" }, { title: "Serviettes chaudes en fin de séance" }],
    },
    {
      type: "team",
      title: "Les praticiennes",
      items: [
        { title: "Solène Marchetti", value: "Praticienne en massage", text: "Elle pratique surtout le californien et le massage prénatal." },
        { title: "Awa Koné", value: "Praticienne en massage", text: "Sa préférence va aux pressions profondes et à la réflexologie plantaire." },
      ],
    },
    {
      type: "plans",
      title: "Cartes et cadeaux",
      kicker: "Pour revenir ou pour offrir",
      items: [
        { title: "Carte cinq séances", value: "395 €", text: "Cinq massages de soixante minutes, soit 79 € la séance.", points: ["Valable douze mois", "Technique au choix", "Utilisable à deux"] },
        { title: "Pause du midi", value: "135 €", text: "Trois massages dos, nuque et épaules de trente minutes.", points: ["Du lundi au vendredi", "Entre 12 h et 14 h"] },
        { title: "Carte cadeau", value: "dès 52 €", text: "Un massage précis ou un montant libre, envoyé par e-mail ou remis sous enveloppe.", points: ["Valable douze mois", "Échangeable contre un autre soin"] },
      ],
    },
    { type: "facts", items: [{ value: "2", title: "cabines individuelles" }, { value: "10 min", title: "d'échange avant la séance" }, { value: "7 j / 7", title: "sur rendez-vous" }] },
    {
      type: "faq",
      title: "Avant votre séance",
      items: [
        { title: "Comment se déroule la séance ?", text: "Après l'échange, la praticienne sort le temps que vous vous installiez sous le drap. Seule la zone massée est découverte ; vous gardez votre sous-vêtement." },
        { title: "Y a-t-il des contre-indications ?", text: "Fièvre, infection cutanée, phlébite ou intervention récente : reportez la séance et demandez l'accord de votre médecin en cas de doute ou de traitement en cours." },
        { title: "Ces massages sont-ils remboursés ?", text: "Non. Ce sont des massages de bien-être, non médicaux, qui ne remplacent pas une prise en charge par un kinésithérapeute ou un médecin." },
        { title: "Peut-on choisir sa praticienne ?", text: "Oui, indiquez-le à la réservation. Pour un massage en duo, les deux praticiennes travaillent en même temps dans la grande cabine." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Réserver une séance", text: "Choisissez le massage, la durée et le créneau : nous vous confirmons le rendez-vous par téléphone." },
  ],
  photos: [
    { id: 19641822, alt: "Cabine de massage aux rideaux de lin, la praticienne masse le dos d'une cliente", focus: "40% 45%" },
    { id: 19641818, alt: "Mains de la praticienne posées sur le dos, en gros plan", focus: "50% 40%" },
    { id: 19641830, alt: "Massage du dos à l'huile, bol posé sur la table", focus: "55% 45%" },
    { id: 19641816, alt: "Huile versée d'un petit bol dans la paume de la main" },
    { id: 19641805, alt: "Massage des épaules, la cliente détendue, les yeux fermés", focus: "55% 50%" },
    { id: 19641828, alt: "Pressions sur l'épaule et la nuque", focus: "60% 45%" },
    { id: 19641820, alt: "Vue de la cabine : table de massage, drap clair et applique murale" },
    { id: 19641806, alt: "La praticienne réchauffe l'huile entre ses mains avant le massage" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Huile tiède", "Sésame", "Amande douce", "Gestes lents", "Pression ajustée", "Serviettes chaudes"],
    chapters: [
      { photo: 0, title: "S'installer", text: "Une cabine close, des rideaux de lin, une lumière basse : la séance peut commencer." },
      { photo: 2, title: "Le dos", text: "De longs mouvements des épaules vers les reins, à l'huile tiédie." },
      { photo: 5, title: "La nuque", text: "Des pressions lentes sur les épaules et la base du crâne, pour finir." },
    ],
  },
};

export default trade;
