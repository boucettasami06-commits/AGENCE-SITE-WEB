import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "salon-de-coiffure",
  sector: "beaute",
  name: "Salon de coiffure",
  synonyms: ["coiffeur", "coiffeuse", "coiffure", "salon de coiffure", "coupe femme", "coloriste", "balayage", "brushing", "coloration", "lissage", "chignon"],
  activity: "Salon de coiffure",
  business: { name: "Atelier Garance", address: "22 rue Notre-Dame", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 22 17", email: "bonjour@atelier-garance.example" },
  look: { accent: "#a4532a", ink: "#15110f", paper: "#f3eee7", font: "bricolage" },
  title: "Coupe, couleur et soin au cœur de {city}",
  tagline: "Un diagnostic avant chaque coupe, une couleur préparée à la demande.",
  intro:
    "Chez {name}, chaque rendez-vous commence assis face au miroir, par dix minutes d'échange : la nature de votre cheveu, vos habitudes de coiffage, le temps que vous y consacrez le matin. La coupe se décide ensuite, jamais avant.\n\nLes couleurs sont pesées et mélangées à la demande, les soins choisis selon l'état de la fibre. Vous repartez avec une coiffure facile à refaire chez vous et quelques gestes d'entretien simples à reproduire.",
  cta: "Prendre rendez-vous",
  ctaMore: "Voir les tarifs",
  services: [
    ["Coupes", "Coupe enfant", "Jusqu'à 12 ans, sur cheveux secs ou mouillés", "19 €"],
    ["Coupes", "Brushing", "Shampooing et mise en forme, lisse ou ondulée", "dès 28 €"],
    ["Coupes", "Coupe homme", "Shampooing, coupe aux ciseaux ou à la tondeuse, coiffage", "29 €"],
    ["Coupes", "Coupe femme et brushing", "Diagnostic, shampooing, coupe et mise en forme", "54 €"],
    ["Couleur", "Patine brillance", "Ravive les reflets entre deux couleurs", "32 €"],
    ["Couleur", "Couleur racines", "Coloration des repousses, shampooing et séchage", "58 €"],
    ["Couleur", "Balayage", "Éclaircissement à main levée, patine et brushing", "dès 110 €"],
    ["Soins & coiffage", "Soin profond", "Masque posé sous chaleur douce, vingt minutes", "24 €"],
    ["Soins & coiffage", "Chignon ou attache", "Coiffure d'événement, essai possible sur rendez-vous", "dès 65 €"],
    ["Soins & coiffage", "Lissage au tanin", "Discipline la fibre sans la raidir, selon la longueur", "dès 190 €"],
  ],
  hours: [null, [["09:30", "19:00"]], [["09:30", "19:00"]], [["09:30", "20:30"]], [["09:30", "19:00"]], [["09:00", "18:00"]], null],
  blocks: [
    { type: "offer", title: "Les prestations", kicker: "Tarifs", text: "Tarifs pour cheveux courts à mi-longs. Un supplément de 8 à 15 € s'applique aux cheveux longs ou très épais." },
    {
      type: "feature",
      title: "Dix minutes avant les ciseaux",
      kicker: "Le diagnostic",
      text: "On regarde ensemble l'implantation, l'épaisseur, la façon dont le cheveu retombe une fois sec. Vous dites ce que vous aimez, ce que vous ne voulez plus, et la coupe se dessine à partir de là.",
      photo: 1,
      items: [{ title: "Diagnostic inclus dans chaque coupe" }, { title: "Coupe pensée pour votre coiffage" }, { title: "Conseils d'entretien à la fin" }],
    },
    {
      type: "steps",
      title: "Votre rendez-vous",
      kicker: "Pas à pas",
      items: [
        { title: "L'échange", text: "Assise ou assis face au miroir, cheveux secs : on parle de vos envies et de vos contraintes." },
        { title: "Le bac", text: "Shampooing choisi selon votre cuir chevelu, massage, soin si la fibre le demande." },
        { title: "La coupe", text: "Aux ciseaux, mèche à mèche, avec une vérification sur cheveux secs avant de terminer." },
        { title: "Le coiffage", text: "Séchage et mise en forme, en vous montrant les gestes à refaire chez vous." },
      ],
    },
    {
      type: "feature",
      title: "La couleur, pesée au gramme",
      kicker: "Coloration",
      text: "Chaque formule est mélangée au moment de l'application et consignée sur votre fiche, pour retrouver la même nuance la fois suivante. Un essai de mèche est proposé avant tout changement marqué.",
      photo: 5,
      items: [{ title: "Formule conservée sur votre fiche" }, { title: "Test d'allergie 48 h avant" }, { title: "Patine offerte en cas de retouche" }],
    },
    {
      type: "faq",
      title: "Avant de venir",
      items: [
        { title: "Faut-il venir les cheveux lavés ?", text: "Ce n'est pas nécessaire. Pour une couleur, venez plutôt avec des cheveux lavés la veille ou l'avant-veille : le cuir chevelu est mieux protégé." },
        { title: "Combien de temps dure un balayage ?", text: "Comptez entre deux heures trente et trois heures trente selon la longueur et l'éclaircissement souhaité. Le temps exact est annoncé à la prise de rendez-vous." },
        { title: "Puis-je venir avec une photo ?", text: "Oui, c'est même utile. Elle sert de point de départ pour dire ce qui est réalisable sur votre nature de cheveu." },
      ],
    },
    {
      type: "gallery",
      title: "Au salon",
      items: [{ title: "Le diagnostic" }, { title: "La coupe aux ciseaux" }, { title: "L'installation" }, { title: "Au bac" }, { title: "L'application de la couleur" }, { title: "Les outils" }, { title: "La couleur, mélangée à la demande" }],
    },
    { type: "booking", mode: "rdv", title: "Prendre rendez-vous", text: "Choisissez votre prestation et votre créneau : nous vous confirmons le rendez-vous par téléphone." },
  ],
  photos: [
    { id: 3993320, alt: "Coiffeuse au travail dans le salon, miroirs éclairés en arrière-plan", focus: "35% 40%" },
    { id: 3992863, alt: "Échange entre la coiffeuse et sa cliente devant le miroir", focus: "70% 40%" },
    { id: 3993453, alt: "Coupe aux ciseaux sur cheveux mouillés, peigne en main" },
    { id: 3992875, alt: "La coiffeuse installe la cape sur les épaules d'une cliente", focus: "60% 45%" },
    { id: 3993449, alt: "Shampooing au bac, mousse dans les cheveux" },
    { id: 3993312, alt: "Application d'une couleur au pinceau" },
    { id: 3992874, alt: "Ciseaux et brosse posés sur un établi en bois" },
    { id: 3993315, alt: "Mélange d'une couleur dans un bol, sur la balance" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 3, title: "S'installer", text: "Un fauteuil, une cape, un miroir bordé d'ampoules : le rendez-vous commence." },
      { photo: 1, title: "Se parler", text: "Dix minutes d'échange sur cheveux secs, avant de décider de la coupe." },
      { photo: 6, title: "Couper", text: "Aux ciseaux, mèche à mèche, puis une vérification une fois le cheveu sec." },
    ],
  },
};

export default trade;
