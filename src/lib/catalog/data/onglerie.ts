import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "onglerie",
  sector: "beaute",
  name: "Onglerie",
  synonyms: ["onglerie", "manucure", "prothésiste ongulaire", "ongles", "vernis semi-permanent", "pose gel", "nail art", "bar à ongles", "pédicure", "faux ongles", "nails"],
  activity: "Onglerie et manucure",
  business: { name: "Studio Opaline", address: "31 rue de l'Aiguillerie", postalCode: "34000", city: "Montpellier", phone: "04 65 71 31 08", email: "hello@studio-opaline.example" },
  look: { accent: "#7a5799", ink: "#17131c", paper: "#f7f2f5", font: "jakarta" },
  title: "Manucure, gel et semi-permanent à {city}",
  tagline: "Des poses fines et régulières, sur ongles naturels ou en extension.",
  intro:
    "{name} est un petit studio de quatre postes, dans l'Écusson. On y prend le temps de préparer l'ongle avant de le couvrir : cuticules repoussées, surface matifiée, forme limée à la main. C'est cette préparation qui fait une pose nette au bord et régulière sur toute la main.\n\nSemi-permanent, gel sur ongle naturel, extensions au chablon ou simple manucure : la teinte se choisit sur nuancier, à la lumière du jour, et les décors se dessinent à main levée. Le matériel est stérilisé entre chaque cliente, les limes sont à usage unique.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les tarifs",
  services: [
    ["Mains", "Manucure classique", "Limage, cuticules, modelage des mains, vernis classique", "28 €"],
    ["Mains", "Semi-permanent", "Préparation de l'ongle, base, deux couches, finition", "35 €"],
    ["Mains", "Dépose et repose", "Dépose douce à la ponceuse, soin, nouvelle pose", "44 €"],
    ["Gel & extensions", "Remplissage", "Toutes les trois à quatre semaines", "46 €"],
    ["Gel & extensions", "Gel sur ongle naturel", "Renfort en gel, couleur ou nude, forme au choix", "49 €"],
    ["Gel & extensions", "Extensions au chablon", "Allongement en gel, longueur courte à moyenne", "68 €"],
    ["Décors", "Nail art simple", "Trait fin, point, french colorée, par ongle", "2 €"],
    ["Décors", "Nail art travaillé", "Dégradé, marbré, dessin à main levée, par ongle", "dès 4 €"],
    ["Pieds", "Semi-permanent pieds", "Préparation de l'ongle et pose couleur", "34 €"],
    ["Pieds", "Beauté des pieds", "Bain, limage, cuticules, gommage et modelage", "42 €"],
  ],
  hours: [[["13:00", "19:00"]], [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:30", "20:00"]], [["09:30", "18:00"]], null],
  blocks: [
    { type: "offer", title: "Les tarifs", kicker: "Mains et pieds", text: "Dépose d'une pose réalisée ailleurs : 12 €. Ongle cassé réparé gratuitement dans les sept jours suivant la pose." },
    {
      type: "feature",
      title: "La pose gel sur ongle naturel",
      kicker: "La pose phare",
      text: "Une fine couche de gel vient renforcer l'ongle sans l'allonger. La forme se décide ensemble, amande, carré doux ou ovale, puis la couleur est posée en couches minces, catalysées une à une.",
      photo: 1,
      items: [{ title: "Préparation manuelle de l'ongle" }, { title: "Nuancier de plus de cent teintes" }, { title: "Huile pour cuticules en fin de pose" }],
    },
    {
      type: "steps",
      title: "Le déroulé d'une pose",
      kicker: "Une heure et quart",
      items: [
        { title: "La préparation", text: "Mains désinfectées, cuticules repoussées, ongle limé à la forme choisie puis matifié." },
        { title: "La base", text: "Une couche fine qui protège l'ongle naturel et égalise sa surface." },
        { title: "La couleur", text: "Deux couches minces, posées au pinceau au plus près des cuticules, sans déborder." },
        { title: "La finition", text: "Brillante ou mate, puis une goutte d'huile massée sur le contour de l'ongle." },
      ],
    },
    { type: "facts", items: [{ value: "1 h 15", title: "pour une pose gel complète" }, { value: "4", title: "postes de manucure" }, { value: "24 h", title: "pour déplacer un rendez-vous" }] },
    {
      type: "gallery",
      title: "Sur la table",
      items: [{ title: "La pose au pinceau" }, { title: "Les teintes du moment" }, { title: "La couleur" }, { title: "La couche de finition" }, { title: "Le dépoussiérage" }, { title: "La préparation" }, { title: "Nude et décor fin" }],
    },
    {
      type: "faq",
      title: "Avant votre rendez-vous",
      items: [
        { title: "Gel ou semi-permanent : que choisir ?", text: "Le semi-permanent convient aux ongles solides qui veulent de la couleur. Le gel apporte en plus un renfort, utile sur des ongles fins ou qui se dédoublent." },
        { title: "Faut-il retirer mon ancienne pose ?", text: "Non, la dépose se fait au studio. Précisez-le à la réservation : le créneau est allongé de vingt minutes." },
        { title: "Puis-je venir avec un modèle ?", text: "Oui, une photo suffit. Pour un décor travaillé sur toute la main, signalez-le à la réservation afin de prévoir le temps nécessaire." },
        { title: "Comment entretenir mes ongles ?", text: "Une huile pour cuticules chaque soir et des gants pour les travaux ménagers. Ne limez pas et n'arrachez pas la matière entre deux rendez-vous." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Indiquez la prestation souhaitée et s'il y a une dépose : nous vous confirmons le créneau par téléphone." },
  ],
  photos: [
    { id: 5238012, alt: "Pose d'un vernis au pinceau sur une table en bois clair", focus: "45% 60%" },
    { id: 16041437, alt: "Gros plan sur le pinceau qui dépose la couleur sur l'ongle", focus: "50% 55%" },
    { id: 7256116, alt: "Trois flacons de vernis pastel renversés sur un fond gris clair" },
    { id: 5238015, alt: "Application d'un vernis lilas, flacon posé sur la table", focus: "60% 55%" },
    { id: 16041438, alt: "Couche de finition posée au pinceau sur un ongle rosé" },
    { id: 16041440, alt: "Dépoussiérage des ongles avec un large pinceau" },
    { id: 16041434, alt: "Préparation de l'ongle à la ponceuse, mains gantées" },
    { id: 16363470, alt: "Mains aux ongles en amande, teinte nude et décor fin" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Base protectrice", "Gel couleur", "Finition brillante", "Finition mate", "Nude rosé", "Huile cuticules"],
    chapters: [
      { photo: 2, title: "Choisir la teinte", text: "Sur nuancier et à la lumière du jour : pastel, nude ou couleur franche." },
      { photo: 0, title: "Poser la couleur", text: "Deux couches minces au pinceau, au plus près des cuticules." },
      { photo: 3, title: "Finir", text: "Une finition brillante ou mate, puis une goutte d'huile sur le contour de l'ongle." },
    ],
  },
};

export default trade;
