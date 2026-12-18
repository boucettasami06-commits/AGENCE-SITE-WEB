import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "bijouterie",
  sector: "boutiques",
  name: "Bijouterie",
  synonyms: ["bijouterie", "bijoutier", "joaillerie", "joaillier", "bijoux", "créateur de bijoux", "alliances", "bague de fiançailles", "bijou sur mesure", "atelier de bijouterie", "réparation de bijoux"],
  activity: "Bijouterie-joaillerie, création sur mesure",
  business: { name: "Maison Ombeline", address: "9 rue des Orfèvres", postalCode: "67000", city: "Strasbourg", phone: "03 53 01 67 09", email: "atelier@maison-ombeline.example" },
  look: { accent: "#2c5a5c", ink: "#0f1617", paper: "#f3f1ed", font: "bodoni" },
  title: "Bijoux façonnés à la main, à {city}",
  tagline: "Alliances, bagues de fiançailles et créations sur mesure en or 18 carats.",
  intro:
    "Chez {name}, chaque bijou naît à l'établi, à quelques pas de la vitrine. L'or est fondu, laminé, limé puis poli à la main ; les pierres sont choisies une à une, pour leur éclat et leur provenance.\n\nVenez avec une idée, une pierre de famille ou un bijou à transformer : nous dessinons le projet avec vous, sur rendez-vous, à {city}. Comptez six à huit semaines entre le premier croquis et la remise de votre bijou.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les créations",
  services: [
    ["Alliances", "Alliance demi-jonc", "Or jaune, rose ou gris 18 carats, largeur 3 mm", "dès 520 €"],
    ["Alliances", "Alliance martelée", "Surface travaillée au marteau, finition satinée", "dès 590 €"],
    ["Alliances", "Alliance sertie", "Rail de diamants, demi-tour ou tour complet", "dès 1 450 €"],
    ["Bagues & créations", "Solitaire sur mesure", "Diamant ou saphir, serti griffes ou serti clos", "dès 1 900 €"],
    ["Bagues & créations", "Chevalière", "Or 18 carats, gravure à la main", "dès 890 €"],
    ["Bagues & créations", "Pendentif pierre fine", "Tourmaline, aigue-marine ou péridot, chaîne incluse", "dès 340 €"],
    ["Bagues & créations", "Puces d'oreilles", "Or 18 carats, la paire", "dès 180 €"],
    ["Atelier", "Transformation de bijou", "Refonte de votre or, réemploi de vos pierres", "sur devis"],
    ["Atelier", "Mise à taille", "Agrandissement ou réduction d'une bague", "dès 45 €"],
    ["Atelier", "Gravure intérieure", "Date, prénom ou message, à la main ou au laser", "35 €"],
    ["Atelier", "Nettoyage et polissage", "Remise à neuf, vérification du serti", "30 €"],
  ],
  hours: [null, [["10:00", "12:30"], ["14:00", "18:30"]], [["10:00", "12:30"], ["14:00", "18:30"]], [["10:00", "12:30"], ["14:00", "18:30"]], [["10:00", "12:30"], ["14:00", "18:30"]], [["10:00", "18:00"]], null],
  blocks: [
    { type: "offer", title: "Créations & atelier", kicker: "Or 18 carats", text: "Prix indicatifs, variables selon le cours de l'or et la pierre choisie. Le devis est gratuit et vous est remis avant toute fabrication." },
    {
      type: "feature",
      title: "La bague sur mesure",
      kicker: "Pièce unique",
      text: "Un anneau en or rose, limé puis poli jusqu'à accrocher la lumière, serti des pierres que vous avez choisies. Vous suivez chaque étape, du croquis à la maquette en cire, avant la fonte.",
      photo: 1,
      items: [{ title: "Dessin validé avant fabrication" }, { title: "Pierres choisies ensemble, à la loupe" }, { title: "Fabrication entièrement à l'établi" }],
    },
    {
      type: "steps",
      title: "Du croquis à l'écrin",
      kicker: "Une création en quatre temps",
      items: [
        { title: "Premier rendez-vous", text: "Une heure pour parler de votre projet, essayer des formes et fixer un budget." },
        { title: "Dessin et devis", text: "Vous recevez deux à trois croquis à l'échelle, avec le prix détaillé de chacun." },
        { title: "Fabrication", text: "Maquette en cire, fonte, sertissage puis polissage : quatre à six semaines d'établi." },
        { title: "Remise du bijou", text: "Dernier essai, ajustement de la taille si besoin, et conseils pour l'entretenir." },
      ],
    },
    {
      type: "plans",
      title: "Trois façons de créer",
      kicker: "Selon votre projet",
      items: [
        { title: "Alliances", value: "dès 520 €", text: "Deux anneaux assortis, essayés et ajustés ensemble.", points: ["Essai des largeurs", "Gravure offerte", "Mise à taille incluse"] },
        { title: "Sur mesure", value: "dès 900 €", text: "Un bijou dessiné pour vous, du croquis à l'écrin.", points: ["Deux rendez-vous de création", "Maquette en cire", "6 à 8 semaines"] },
        { title: "Transformation", value: "sur devis", text: "Un bijou de famille refondu ou remonté pour être porté à nouveau.", points: ["Réemploi de votre or", "Pierres desserties et remontées", "Devis avant tout travail"] },
      ],
    },
    {
      type: "team",
      title: "À l'établi",
      items: [
        { title: "Clara Wendling", value: "Joaillière", text: "Elle dessine les pièces, choisit les pierres et réalise le sertissage." },
        { title: "Antoine Riehl", value: "Bijoutier", text: "Il fond, lamine et polit le métal, et assure les réparations." },
      ],
    },
    { type: "gallery", title: "Dans l'atelier", items: [{ title: "La bague en or rose" }, { title: "Le polissage" }, { title: "Le geste" }, { title: "Les outils" }, { title: "L'atelier" }, { title: "L'établi" }, { title: "Le limage" }] },
    {
      type: "faq",
      title: "Avant le rendez-vous",
      items: [
        { title: "Combien de temps faut-il pour une création ?", text: "Six à huit semaines en moyenne après validation du dessin. Pour des alliances, prenez rendez-vous trois mois avant la cérémonie." },
        { title: "Puis-je apporter mes propres pierres ?", text: "Oui. Nous les examinons à la loupe, vérifions qu'elles supportent un nouveau serti et les intégrons au dessin." },
        { title: "Comment connaître ma taille de doigt ?", text: "Elle se mesure à l'atelier avec un baguier, en quelques minutes. Pour une surprise, apportez une bague déjà portée par la personne." },
        { title: "Comment entretenir mon bijou ?", text: "Un nettoyage à l'eau tiède savonneuse suffit au quotidien. Nous conseillons de faire vérifier le serti une fois par an." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous à l'atelier", text: "Décrivez votre projet en quelques mots et proposez un créneau : nous vous rappelons pour confirmer le rendez-vous." },
  ],
  photos: [
    { id: 6263068, alt: "La joaillière au travail à son établi", focus: "65% 40%" },
    { id: 6262835, alt: "Bague en or rose tenue contre la cheville de l'établi", focus: "55% 50%" },
    { id: 6263058, alt: "Polissage d'une bague à la pièce à main" },
    { id: 6262846, alt: "Vue de dessus : les mains de la joaillière sur l'établi" },
    { id: 6262830, alt: "Pinces et outils alignés au-dessus de l'établi" },
    { id: 6263059, alt: "L'atelier et ses postes de travail, vus de l'entrée" },
    { id: 6263070, alt: "Chaîne en argent, limes et brosses posées sur l'établi" },
    { id: 6262841, alt: "Limage d'une pièce contre la cheville en bois" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Or rose 18 carats", "Diamants", "Serti grain", "Poli miroir", "Fait à l'établi"],
    chapters: [
      { photo: 5, title: "L'atelier", text: "Derrière la vitrine, les établis où chaque bijou est fabriqué du début à la fin." },
      { photo: 3, title: "Le geste", text: "Scier, limer, ajuster : le métal prend forme à la main, au dixième de millimètre." },
      { photo: 2, title: "La finition", text: "Le polissage révèle l'éclat de l'or avant le dernier contrôle à la loupe." },
    ],
  },
};

export default trade;
