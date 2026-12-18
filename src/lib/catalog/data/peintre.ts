import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "peintre",
  sector: "habitat",
  name: "Peintre",
  synonyms: ["peintre", "peintre en bâtiment", "peinture intérieure", "peintre décorateur", "décoration", "enduit", "chaux", "papier peint", "ravalement", "conseil couleur", "béton ciré"],
  activity: "Peinture et décoration",
  business: { name: "Atelier Lerouge", address: "9 rue Kervégan", postalCode: "44000", city: "Nantes", phone: "02 61 91 44 17", email: "bonjour@atelier-lerouge.example" },
  look: { accent: "#5f6d33", ink: "#15170f", paper: "#f4f1e8", font: "bodoni" },
  title: "Des murs préparés, des couleurs qui tiennent",
  tagline: "Peinture intérieure, enduits à la chaux et conseil couleur à {city}.",
  intro:
    "Une peinture réussie se joue avant le premier coup de rouleau. Chez {name}, les murs sont ouverts, rebouchés, ratissés et poncés jusqu'à ce que la lumière rasante ne révèle plus rien : c'est ce temps de préparation qui donne des aplats nets et des angles tirés au cordeau.\n\nNous peignons des appartements et des maisons à {city}, pièce par pièce ou en entier. Vous hésitez entre deux teintes ? Nous posons des essais sur vos murs et vous les regardez vivre du matin au soir avant de décider.",
  cta: "Demander un devis",
  ctaMore: "Voir les forfaits",
  services: [
    ["Peinture intérieure", "Murs et plafonds", "Préparation, impression et deux couches, prix au m²", "dès 32 €"],
    ["Peinture intérieure", "Boiseries et portes", "Ponçage, sous-couche et laque tendue, prix par porte", "dès 110 €"],
    ["Peinture intérieure", "Cage d'escalier", "Échafaudage intérieur, murs, plafond et limons", "sur devis"],
    ["Préparation des supports", "Ratissage complet", "Enduit en deux passes et ponçage fin, prix au m²", "dès 22 €"],
    ["Préparation des supports", "Reprise de fissures", "Ouverture, bande armée et enduit, prix au mètre", "dès 18 €"],
    ["Matières et décors", "Enduit à la chaux", "Finition ferrée ou talochée, teintée dans la masse, au m²", "dès 70 €"],
    ["Matières et décors", "Béton ciré mural", "Trois passes et protection, pièces d'eau comprises, au m²", "dès 110 €"],
    ["Matières et décors", "Pose de papier peint", "Préparation du mur, raccords et arasement, au m²", "dès 28 €"],
    ["Conseil", "Conseil couleur à domicile", "Deux heures chez vous, palette et essais sur vos murs", "150 €"],
    ["Extérieur", "Volets et menuiseries", "Décapage, traitement et deux couches, prix par volet", "dès 120 €"],
  ],
  hours: [[["08:00", "12:00"], ["13:00", "17:30"]], [["08:00", "12:00"], ["13:00", "17:30"]], [["08:00", "12:00"], ["13:00", "17:30"]], [["08:00", "12:00"], ["13:00", "17:30"]], [["08:00", "12:00"], ["13:00", "16:30"]], null, null],
  blocks: [
    { type: "offer", title: "Prestations", kicker: "Fourniture et protection comprises", text: "Prix TTC pour des supports en état courant. Le devis précise la préparation nécessaire après visite." },
    {
      type: "feature",
      title: "Les enduits à la chaux",
      kicker: "Matière",
      text: "Teintée dans la masse, la chaux donne un mur qui accroche la lumière sans jamais briller. Elle se pose en couches fines, à la lisseuse, et se nuance selon le geste : ferrée pour un rendu presque poli, talochée pour un grain plus minéral.",
      photo: 1,
      items: [{ title: "Teinte validée sur un panneau d'essai" }, { title: "Matière naturelle, qui laisse respirer le mur" }, { title: "Convient aux pièces de vie comme aux chambres" }],
    },
    {
      type: "plans",
      title: "Forfaits par pièce",
      kicker: "Pour se repérer",
      items: [
        { title: "Chambre", value: "890 €", text: "Jusqu'à 12 m² au sol, murs et plafond, supports en bon état.", points: ["Protection des sols", "Rebouchage et ponçage", "Impression et deux couches"] },
        { title: "Séjour", value: "1 650 €", text: "Jusqu'à 30 m² au sol, murs et plafond, une teinte au choix.", points: ["Mobilier déplacé et bâché", "Fissures courantes reprises", "Finition mate ou velours"] },
        { title: "Logement complet", value: "sur devis", text: "Toutes les pièces, boiseries comprises, planifiées en une seule fois.", points: ["Visite et métré", "Conseil couleur inclus", "Calendrier pièce par pièce"] },
      ],
    },
    {
      type: "steps",
      title: "Un chantier, quatre temps",
      kicker: "Méthode",
      items: [
        { title: "Visite et métré", text: "Nous regardons l'état des murs, mesurons les surfaces et notons vos envies de teintes et de finitions." },
        { title: "Essais de couleur", text: "Deux ou trois teintes sont posées en grand format sur vos murs. Vous choisissez à la lumière de la pièce." },
        { title: "Préparation", text: "Protection, rebouchage, enduit, ponçage, impression : la plus longue étape, celle qui ne se voit plus à la fin." },
        { title: "Peinture et finitions", text: "Deux couches croisées, angles et plinthes rechampis à la main, puis nettoyage et remise en place des meubles." },
      ],
    },
    { type: "gallery", title: "Teintes et matières", items: [{ title: "Enduit à la chaux" }, { title: "Essais de teinte" }, { title: "Rouleau chargé" }, { title: "Salon vert olive" }, { title: "Vert profond" }, { title: "Le nuancier" }, { title: "Première couche" }] },
    {
      type: "zone",
      title: "Où nous peignons",
      text: "À {city} et dans les communes voisines. Les chantiers d'un logement entier peuvent nous emmener plus loin.",
      items: [{ title: "Rezé" }, { title: "Saint-Herblain" }, { title: "Orvault" }, { title: "Vertou" }, { title: "Saint-Sébastien-sur-Loire" }, { title: "Carquefou" }, { title: "La Chapelle-sur-Erdre" }, { title: "Bouguenais" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Faut-il vider la pièce ?", text: "Non. Retirez seulement les objets fragiles et les cadres : nous déplaçons les meubles au centre de la pièce et protégeons tout avant de commencer." },
        { title: "Quelles peintures utilisez-vous ?", text: "Des peintures à l'eau, à faible odeur, en finition mate, velours ou satinée selon la pièce. Les références et les teintes figurent au devis." },
        { title: "Combien de temps pour une pièce ?", text: "Deux à trois jours pour une chambre, quatre à cinq pour un séjour : l'essentiel du temps passe dans la préparation et le séchage entre les couches." },
        { title: "Peut-on rester sur place pendant les travaux ?", text: "Oui. Nous avançons pièce par pièce et la pièce terminée est rendue propre le soir même. Aérez simplement quelques heures après la dernière couche." },
      ],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Indiquez les pièces concernées et leur surface approximative : nous vous rappelons pour fixer une visite et un métré." },
  ],
  photos: [
    { id: 6474471, alt: "Peintre au rouleau sur un mur, pièce en cours de chantier", focus: "70% 45%" },
    { id: 27522843, alt: "Mur enduit à la chaux, fauteuil en bois et vase blanc", focus: "50% 50%" },
    { id: 8481711, alt: "Essais de teinte posés au pinceau sur un mur beige" },
    { id: 6474465, alt: "Rouleau chargé de peinture grise dans son bac" },
    { id: 27460916, alt: "Salon aux murs vert olive, canapé clair et cadre" },
    { id: 13169773, alt: "Mur vert profond derrière un canapé de velours" },
    { id: 6583367, alt: "Nuancier ouvert en éventail" },
    { id: 5691592, alt: "Passage du rouleau sur un mur vert" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 2, title: "Choisir", text: "Les teintes s'essaient sur le mur, en grand, et se regardent à plusieurs heures de la journée." },
      { photo: 3, title: "Appliquer", text: "Rouleau bien chargé, passes croisées, reprises invisibles : le geste compte autant que la peinture." },
      { photo: 4, title: "Habiter", text: "Une couleur juste change la pièce sans la remplir : elle laisse la place aux meubles et à la lumière." },
    ],
  },
};

export default trade;
