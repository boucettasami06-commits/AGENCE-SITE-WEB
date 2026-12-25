import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "carrosserie",
  sector: "automobile",
  name: "Carrosserie",
  synonyms: ["carrosserie", "carrossier", "peinture auto", "tôlerie", "débosselage", "réparation carrosserie", "rayure", "pare-chocs", "peintre automobile", "sinistre", "grêle", "atelier de carrosserie", "atelier de carrosserie automobile", "carrosserie automobile"],
  activity: "Carrosserie et peinture automobile",
  business: { name: "Carrosserie Sarramon", address: "12 chemin de Gabardie", postalCode: "31200", city: "Toulouse", phone: "05 36 49 27 12", email: "atelier@carrosserie-sarramon.example" },
  look: { accent: "#d6401a", ink: "#15171a", paper: "#f1f0ee", font: "unbounded" },
  title: "À {city}, la carrosserie reprend sa ligne",
  tagline: "Redressage, peinture en cabine et finitions, sur devis détaillé.",
  intro:
    "Un accrochage sur un parking, une aile froissée, un vernis terni par le soleil : {name} reprend la carrosserie élément par élément. La tôle est redressée ou remplacée, puis préparée, apprêtée et peinte en cabine, à la teinte du véhicule.\n\nAvant de commencer, nous chiffrons les travaux avec vous, photos à l'appui, et nous échangeons directement avec votre assureur si le sinistre est déclaré. À {city}, un véhicule de courtoisie peut vous être réservé pendant l'immobilisation.",
  cta: "Demander un devis",
  ctaMore: "Voir les prestations",
  services: [
    ["Tôlerie", "Débosselage sans peinture", "Bosses de grêle ou de portière, peinture d'origine conservée", "dès 90 €"],
    ["Tôlerie", "Redressage d'un élément", "Aile, portière ou capot remis en ligne, mastic et apprêt", "dès 280 €"],
    ["Tôlerie", "Remplacement d'un pare-chocs", "Dépose, pose, peinture à la teinte, capteurs recalibrés", "sur devis"],
    ["Tôlerie", "Passage au marbre", "Contrôle et remise en géométrie du châssis après un choc", "sur devis"],
    ["Peinture", "Retouche localisée", "Rayure ou éclat repris en raccord sur un élément", "dès 150 €"],
    ["Peinture", "Peinture d'un élément", "Teinte contretypée au spectromètre, vernis en cabine", "dès 320 €"],
    ["Peinture", "Peinture complète", "Mise à nu, apprêt, laque et vernis, remontage soigné", "dès 2 900 €"],
    ["Finitions", "Rénovation des optiques", "Ponçage, polissage et vernis protecteur, la paire", "80 €"],
    ["Finitions", "Lustrage de fin de travaux", "Polissage à la machine et protection de la carrosserie", "dès 180 €"],
    ["Finitions", "Réparation de jante", "Rayure de trottoir reprise et repeinte, par jante", "dès 95 €"],
  ],
  hours: [
    [["08:00", "12:00"], ["14:00", "18:00"]],
    [["08:00", "12:00"], ["14:00", "18:00"]],
    [["08:00", "12:00"], ["14:00", "18:00"]],
    [["08:00", "12:00"], ["14:00", "18:00"]],
    [["08:00", "12:00"], ["14:00", "17:00"]],
    null,
    null,
  ],
  blocks: [
    { type: "offer", title: "Prestations", kicker: "Tôlerie, peinture, finitions", text: "Prix indicatifs pour une citadine. Le devis est établi après examen du véhicule." },
    {
      type: "feature",
      title: "La peinture en cabine",
      kicker: "Le cœur de l'atelier",
      text: "La teinte est relevée au spectromètre, puis ajustée à l'œil sur une plaquette d'essai. L'application se fait en cabine pressurisée, à l'abri des poussières, avant un séchage à température contrôlée.",
      photo: 1,
      items: [{ title: "Teinte contretypée sur le véhicule" }, { title: "Apprêt, base et vernis en cabine" }, { title: "Raccords fondus entre éléments" }],
    },
    {
      type: "steps",
      title: "Le déroulé d'une réparation",
      kicker: "Quatre étapes",
      items: [
        { title: "L'expertise", text: "Nous examinons les dégâts, prenons des photos et vous remettons un devis détaillé." },
        { title: "La tôlerie", text: "Démontage, redressage ou remplacement des éléments, puis contrôle des jeux et des alignements." },
        { title: "La peinture", text: "Ponçage, apprêt, mise en teinte et vernis en cabine, élément par élément." },
        { title: "La restitution", text: "Remontage, lustrage et contrôle à la lumière rasante avant de vous rendre les clés." },
      ],
    },
    { type: "facts", items: [{ value: "48 h", title: "pour recevoir votre devis" }, { value: "3 à 5 j", title: "pour un élément à repeindre" }, { value: "5 j / 7", title: "du lundi au vendredi" }] },
    {
      type: "gallery",
      title: "Dans l'atelier",
      items: [{ title: "La mise en peinture" }, { title: "Détail d'une face avant" }, { title: "Les pistolets" }, { title: "Le lustrage" }, { title: "Avant restitution" }],
    },
    {
      type: "zone",
      title: "Enlèvement et livraison",
      text: "Si vous ne pouvez pas vous déplacer, nous venons chercher le véhicule et le ramenons une fois les travaux terminés, à {city} et dans les communes voisines.",
      items: [{ title: "Blagnac" }, { title: "Colomiers" }, { title: "Balma" }, { title: "Tournefeuille" }, { title: "L'Union" }, { title: "Aucamville" }, { title: "Ramonville-Saint-Agne" }],
    },
    {
      type: "faq",
      title: "Avant de nous confier votre véhicule",
      items: [
        { title: "Travaillez-vous avec mon assurance ?", text: "Vous êtes libre de choisir votre carrossier, quel que soit votre assureur. Nous transmettons le devis et les photos à l'expert et suivons le dossier avec lui." },
        { title: "Combien de temps le véhicule est-il immobilisé ?", text: "Trois à cinq jours ouvrés pour un élément à redresser et à repeindre. Un choc structurel ou une pièce en commande allonge le délai, annoncé au devis." },
        { title: "La nouvelle peinture se verra-t-elle ?", text: "La teinte est contretypée sur votre véhicule et appliquée en raccord sur les éléments voisins, pour suivre le vieillissement de la peinture d'origine." },
        { title: "Faut-il toujours repeindre ?", text: "Non. Une bosse sans éclat de peinture se reprend souvent par débosselage sans peinture, plus rapide et moins coûteux." },
      ],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Décrivez les dégâts et joignez si possible quelques photos : nous revenons vers vous sous 48 heures." },
  ],
  photos: [
    { id: 17992462, alt: "Caisse fraîchement laquée dans la cabine de peinture", focus: "55% 50%" },
    { id: 14615263, alt: "Pistolet à peinture au-dessus d'éléments apprêtés", focus: "60% 40%" },
    { id: 17992466, alt: "Détail d'une face avant sortie de cabine", focus: "45% 55%" },
    { id: 17992467, alt: "Pistolets à peinture suspendus à leur support", focus: "60% 45%" },
    { id: 14615257, alt: "Lustrage d'un pavillon à la polisseuse", focus: "65% 45%" },
    { id: 14615264, alt: "Aile arrière d'une berline après finition", focus: "50% 55%" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 3, title: "La préparation", text: "Tôle redressée, apprêt poncé, pistolets réglés : tout se joue avant la première couche." },
      { photo: 1, title: "La peinture", text: "Base et vernis appliqués en cabine, à l'abri des poussières, élément par élément." },
      { photo: 4, title: "Le lustrage", text: "Le vernis est poli à la machine jusqu'à retrouver un reflet tendu." },
      { photo: 5, title: "La restitution", text: "Contrôle des alignements et des raccords à la lumière rasante, puis remise des clés." },
    ],
  },
};

export default trade;
