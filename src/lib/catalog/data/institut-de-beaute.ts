import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "institut-de-beaute",
  sector: "beaute",
  name: "Institut de beauté",
  synonyms: ["institut", "esthéticienne", "institut de beauté", "soin du visage", "épilation", "esthétique", "beauté", "soins du corps", "rehaussement de cils", "modelage"],
  activity: "Institut de beauté",
  business: { name: "Institut Clarisse", address: "9 rue Crébillon", postalCode: "44000", city: "Nantes", phone: "02 61 91 09 36", email: "bonjour@institut-clarisse.example" },
  look: { accent: "#a2575a", ink: "#1c1514", paper: "#f6efe9", font: "playfair" },
  title: "Soins du visage et du corps à {city}",
  tagline: "Une cabine, une esthéticienne, le temps qu'il faut pour chaque soin.",
  intro:
    "{name} reçoit une seule personne à la fois, dans une cabine calme baignée de lumière naturelle. Le soin commence par un examen de votre peau et quelques questions sur vos habitudes : c'est ce bilan qui oriente le choix des produits, pas un protocole unique.\n\nSoins du visage, épilations à la cire tiède, beauté du regard, gommages et modelages du corps : chaque prestation est réalisée du début à la fin par la même esthéticienne, à {city}, sans attente entre deux rendez-vous.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les soins",
  services: [
    ["Soins du visage", "Soin signature", "Nettoyage, gommage, modelage, masque à l'argile, 1 h 15", "78 €"],
    ["Soins du visage", "Soin éclat", "Nettoyage, gommage doux et masque, 45 minutes", "49 €"],
    ["Soins du visage", "Soin hydratant", "Pour les peaux sèches ou tiraillées, 1 heure", "65 €"],
    ["Épilations", "Sourcils", "Restructuration à la cire et à la pince", "12 €"],
    ["Épilations", "Demi-jambes", "Cire tiède à usage unique", "22 €"],
    ["Épilations", "Maillot classique", "Cire tiède pour peaux sensibles", "16 €"],
    ["Regard", "Rehaussement de cils", "Courbure et teinture des cils naturels", "58 €"],
    ["Regard", "Teinture des sourcils", "Nuance choisie avec vous, pose de quinze minutes", "18 €"],
    ["Corps", "Gommage du corps", "Sucre et huile végétale, 30 minutes", "42 €"],
    ["Corps", "Modelage du dos", "Dos, nuque et épaules à l'huile tiède, 30 minutes", "45 €"],
  ],
  hours: [null, [["10:00", "19:00"]], [["10:00", "19:00"]], [["10:00", "20:00"]], [["10:00", "19:00"]], [["09:30", "17:00"]], null],
  blocks: [
    { type: "offer", title: "La carte des soins", kicker: "Tarifs", text: "Les durées indiquées sont des temps de soin effectifs. Bilan de peau inclus dans tous les soins du visage." },
    {
      type: "feature",
      title: "Le soin signature",
      kicker: "Soin du visage",
      text: "Une heure et quart pour nettoyer, gommer, modeler et laisser poser un masque à l'argile blanche. Le modelage du visage, de la nuque et du cuir chevelu est entièrement manuel.",
      photo: 1,
      items: [{ title: "Bilan de peau en début de soin" }, { title: "Modelage manuel de vingt minutes" }, { title: "Masque posé au pinceau" }],
    },
    {
      type: "steps",
      title: "Le déroulé d'un soin du visage",
      kicker: "En cabine",
      items: [
        { title: "Le bilan", text: "Examen de la peau démaquillée et questions sur votre routine, vos sensibilités et vos allergies connues." },
        { title: "Le nettoyage", text: "Double nettoyage, puis gommage adapté : à grains fins ou enzymatique pour les peaux réactives." },
        { title: "Le modelage", text: "Visage, nuque et épaules, à l'huile végétale tiède, par gestes lents et enveloppants." },
        { title: "Le masque", text: "Posé au pinceau, retiré à l'eau tiède, suivi d'une crème et de conseils pour la maison." },
      ],
    },
    {
      type: "plans",
      title: "Les cures",
      kicker: "Soins réguliers",
      items: [
        { title: "Cure éclat", value: "129 €", text: "Trois soins éclat à répartir sur trois mois.", points: ["Trois séances de 45 minutes", "Bilan de peau à chaque visite"] },
        { title: "Cure signature", value: "295 €", text: "Quatre soins signature, un par mois ou par saison.", points: ["Quatre séances d'1 h 15", "Valable douze mois", "Cessible à un proche"] },
        { title: "Forfait épilation", value: "52 €", text: "Demi-jambes, maillot classique et aisselles le même jour.", points: ["Cire tiède à usage unique", "Environ 45 minutes"] },
      ],
    },
    {
      type: "gallery",
      title: "En cabine",
      items: [{ title: "La pose du masque" }, { title: "Le modelage du visage" }, { title: "Le nettoyage" }, { title: "Le temps de pose" }, { title: "Le cuir chevelu" }, { title: "La cabine" }, { title: "Le geste" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Dois-je venir démaquillée ?", text: "Ce n'est pas nécessaire : le démaquillage fait partie du soin. Évitez simplement un gommage à la maison dans les deux jours qui précèdent." },
        { title: "Quelle longueur de poil pour une épilation ?", text: "Environ cinq millimètres, soit deux à trois semaines de repousse après un rasage. Trop court, le poil n'accroche pas à la cire." },
        { title: "Quels produits utilisez-vous ?", text: "Des soins sans parfum de synthèse, choisis après le bilan. La liste des ingrédients est consultable en cabine sur simple demande." },
        { title: "Puis-je offrir un soin ?", text: "Oui : les cartes cadeaux se retirent à l'institut ou s'envoient par e-mail, pour un soin précis ou un montant libre." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Choisissez votre soin et votre créneau : nous vous rappelons pour confirmer et répondre à vos questions." },
  ],
  photos: [
    { id: 6663366, alt: "Cabine de soin aux tons beiges, l'esthéticienne auprès d'une cliente allongée", focus: "35% 45%" },
    { id: 6663374, alt: "Masque à l'argile appliqué au pinceau sur le visage", focus: "60% 50%" },
    { id: 6663361, alt: "Modelage du visage du bout des doigts", focus: "40% 45%" },
    { id: 6663368, alt: "Nettoyage du visage avec une mousse légère", focus: "60% 50%" },
    { id: 6663369, alt: "Masque blanc posé sur le visage, bandeau dans les cheveux", focus: "60% 45%" },
    { id: 6663371, alt: "Modelage du cuir chevelu et de la nuque" },
    { id: 6663364, alt: "Vue d'ensemble de la cabine, table de soin et tapis clair" },
    { id: 6663373, alt: "L'esthéticienne applique un masque au pinceau" },
  ],
  scene: {
    kind: "plat",
    hero: 1,
    chips: ["Argile blanche", "Double nettoyage", "Gommage doux", "Modelage manuel", "Huile végétale", "Eau florale"],
    chapters: [
      { photo: 3, title: "Nettoyer", text: "Double nettoyage et gommage doux : la peau est prête à recevoir le soin." },
      { photo: 2, title: "Modeler", text: "Vingt minutes de gestes lents sur le visage, la nuque et les épaules." },
      { photo: 4, title: "Laisser poser", text: "Le masque agit pendant que vous vous reposez, les yeux fermés." },
    ],
  },
};

export default trade;
