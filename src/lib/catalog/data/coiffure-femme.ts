import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "coiffure-femme",
  sector: "beaute",
  name: "Coiffure femme",
  synonyms: ["coiffure femme", "salon de coiffure femme", "coiffure féminine", "coiffeuse boucles", "coupe boucles", "boucles", "cheveux bouclés", "curly", "coiffure mariage", "coiffure mariée"],
  activity: "Salon de coiffure pour femmes",
  business: { name: "Maison Capucine", address: "14 rue Auguste-Comte", postalCode: "69002", city: "Lyon", phone: "04 65 71 28 14", email: "bonjour@maison-capucine.example" },
  look: { accent: "#c2577e", ink: "#2b1620", paper: "#fbf1f3", font: "playfair" },
  title: "Coupes, boucles et couleurs douces à {city}",
  tagline: "Un salon pensé pour les cheveux longs, bouclés ou à apprivoiser.",
  intro:
    "{name} est un salon de coiffure pour femmes où l'on prend le temps : un fauteuil face à un miroir lumineux, une coiffeuse qui vous écoute, et une coupe qui respecte la nature de vos cheveux, qu'ils soient lisses, ondulés ou très bouclés.\n\nLes boucles sont coupées à sec, mèche par mèche, pour voir tout de suite leur vrai ressort. Les couleurs restent lumineuses et faciles à vivre, et chaque rendez-vous se termine par les gestes à refaire chez vous.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les tarifs",
  services: [
    ["Coupes & coiffage", "Brushing", "Shampooing et mise en forme, lisse ou wavy", "dès 30 €"],
    ["Coupes & coiffage", "Coupe et brushing", "Diagnostic, shampooing, coupe et mise en forme", "58 €"],
    ["Coupes & coiffage", "Coupe boucles à sec", "Coupe mèche par mèche sur cheveux secs, définition des boucles", "68 €"],
    ["Couleur", "Patine gloss", "Ravive les reflets et la brillance entre deux couleurs", "35 €"],
    ["Couleur", "Couleur racines", "Coloration des repousses, shampooing et séchage", "62 €"],
    ["Couleur", "Balayage soleil", "Éclaircissement à main levée, patine et brushing", "dès 120 €"],
    ["Soins & événements", "Rituel soin profond", "Bain hydratant et massage du cuir chevelu, vingt minutes", "26 €"],
    ["Soins & événements", "Chignon ou tresse", "Coiffure d'événement, sur cheveux préparés la veille", "dès 70 €"],
    ["Soins & événements", "Forfait mariée", "Essai, coiffure du jour J et accessoires posés", "dès 190 €"],
  ],
  hours: [null, [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:30", "20:00"]], [["09:30", "19:00"]], [["09:00", "17:00"]], null],
  blocks: [
    { type: "offer", title: "Les prestations", kicker: "Tarifs", text: "Tarifs classés du plus doux au plus complet. Un supplément de 10 à 18 € s'applique aux cheveux très longs ou très épais." },
    {
      type: "feature",
      title: "Vos boucles, coupées à sec",
      kicker: "Cheveux bouclés",
      text: "Une boucle ne retombe jamais comme une mèche mouillée. Nous coupons donc vos boucles sèches, une à une, pour voir tout de suite leur longueur réelle et le volume final, sans mauvaise surprise au séchage.",
      photo: 1,
      items: [{ title: "Coupe boucle par boucle" }, { title: "Produits adaptés aux cheveux bouclés" }, { title: "Routine expliquée en fin de séance" }],
    },
    {
      type: "steps",
      title: "Votre rendez-vous",
      kicker: "Pas à pas",
      items: [
        { title: "Le café et l'échange", text: "Installée face au miroir, vous racontez vos envies, vos habitudes et le temps que vous y consacrez le matin." },
        { title: "Le bac", text: "Shampooing choisi selon votre cuir chevelu, massage et soin si vos longueurs en ont besoin." },
        { title: "La coupe", text: "Aux ciseaux, à sec pour les boucles, avec une vérification avant de terminer." },
        { title: "Le coiffage", text: "Séchage et mise en forme, en vous montrant les gestes faciles à refaire chez vous." },
      ],
    },
    {
      type: "feature",
      title: "Des couleurs lumineuses et douces",
      kicker: "Coloration",
      text: "Balayage, patine ou couleur racines : la nuance est choisie avec vous selon votre teint et l'entretien que vous souhaitez. La formule est notée sur votre fiche pour la retrouver à l'identique la prochaine fois.",
      photo: 4,
      items: [{ title: "Formule conservée sur votre fiche" }, { title: "Test d'allergie 48 h avant" }, { title: "Patine conseillée entre deux couleurs" }],
    },
    {
      type: "faq",
      title: "Avant de venir",
      items: [
        { title: "Faut-il venir les cheveux lavés ?", text: "Pour une coupe de boucles à sec, venez les cheveux lavés et coiffés comme d'habitude, sans attache : nous voyons ainsi votre boucle au naturel." },
        { title: "Combien de temps dure un balayage ?", text: "Comptez entre deux heures trente et trois heures trente selon la longueur et l'éclaircissement souhaité. La durée est annoncée à la prise de rendez-vous." },
        { title: "Proposez-vous un essai pour un mariage ?", text: "Oui, l'essai est compris dans le forfait mariée. Il se fait quelques semaines avant, avec vos accessoires et une photo de votre tenue si vous le souhaitez." },
      ],
    },
    {
      type: "gallery",
      title: "Au salon",
      items: [{ title: "Le sourire après la coupe" }, { title: "La séparation des mèches" }, { title: "Le geste précis" }, { title: "Une coiffure qui vous ressemble" }, { title: "La coupe au peigne et aux ciseaux" }, { title: "Le salon, côté lumière" }, { title: "Le travail des boucles" }],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Choisissez votre prestation et votre créneau : nous vous confirmons le rendez-vous par téléphone." },
  ],
  photos: [
    { id: 7755207, alt: "Coiffeuse au travail dans un salon rose aux miroirs lumineux", focus: "60% 35%" },
    { id: 7755209, alt: "Cliente aux cheveux bouclés souriante pendant sa coupe", focus: "45% 35%" },
    { id: 7755239, alt: "La coiffeuse sépare une mèche au peigne devant le miroir", focus: "65% 35%" },
    { id: 7755213, alt: "Mèche tenue au peigne avant la coupe, gros plan" },
    { id: 7755215, alt: "Cliente souriante, cheveux bouclés tenus par une pince", focus: "45% 35%" },
    { id: 7755222, alt: "Coupe au peigne et aux ciseaux sur cheveux longs" },
    { id: 7755223, alt: "La coiffeuse et sa cliente dans le salon baigné de lumière", focus: "55% 40%" },
    { id: 7755216, alt: "Peigne et ciseaux dans des boucles brunes" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 6, title: "S'installer", text: "Un salon lumineux, un fauteuil face au miroir : le rendez-vous commence." },
      { photo: 1, title: "Se parler", text: "Vos envies, vos habitudes, la nature de vos cheveux, avant de décider de la coupe." },
      { photo: 5, title: "Couper", text: "Mèche par mèche, à sec pour les boucles, puis une dernière vérification." },
    ],
  },
};

export default trade;
