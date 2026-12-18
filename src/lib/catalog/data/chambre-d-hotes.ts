import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "chambre-d-hotes",
  sector: "hebergement",
  name: "Chambre d'hôtes",
  synonyms: ["chambre d'hôtes", "chambres d'hôtes", "maison d'hôtes", "b&b", "bed and breakfast", "table d'hôtes", "chambre chez l'habitant", "hébergement de charme", "nuitée", "week-end à la campagne"],
  activity: "Chambres d'hôtes",
  business: { name: "Le Clos Mirande", address: "63 avenue Léonard de Vinci", postalCode: "37400", city: "Amboise", phone: "02 61 91 44 63", email: "bonjour@clos-mirande.example" },
  look: { accent: "#4f6b3a", ink: "#161a12", paper: "#f6f2e6", font: "serif" },
  title: "Chambres d'hôtes sous la glycine, à {city}",
  tagline: "Quatre chambres, un jardin clos et le petit-déjeuner servi dehors aux beaux jours.",
  intro:
    "{name} est une longère de pierre à dix minutes à vélo du centre de {city}. Nous y avons ouvert quatre chambres, chacune avec sa salle d'eau, autour d'un jardin clos où le petit-déjeuner se prend dès que le temps le permet.\n\nIci, on vous reçoit comme des invités : confitures du verger, pain du boulanger du village, conseils pour visiter les châteaux aux heures creuses. Deux soirs par semaine, la table d'hôtes réunit tout le monde autour d'un dîner de saison.",
  cta: "Réserver une chambre",
  ctaMore: "Découvrir les chambres",
  services: [
    ["Compris dans la nuit", "Petit-déjeuner au jardin", "Pain du village, confitures du verger, œufs du poulailler", "inclus"],
    ["Compris dans la nuit", "Linge et produits de toilette", "Draps de coton, serviettes, savon artisanal", "inclus"],
    ["Compris dans la nuit", "Vélos à disposition", "Quatre vélos de ville pour rejoindre les bords de Loire", "inclus"],
    ["Table d'hôtes", "Dîner de saison", "Entrée, plat, fromage et dessert, mercredi et samedi à 19 h 30", "32 €"],
    ["Table d'hôtes", "Accord de vins de Loire", "Trois verres choisis chez des vignerons voisins", "14 €"],
    ["Table d'hôtes", "Planche du soir", "Rillettes, chèvres et légumes du potager, les autres soirs", "18 €"],
    ["En plus", "Panier pique-nique", "Pour deux, à emporter sur les bords de Loire", "24 €"],
    ["En plus", "Lit d'appoint", "Pour un enfant jusqu'à douze ans", "20 € / nuit"],
    ["En plus", "Dégustation chez un vigneron", "Visite de cave et six vins, sur réservation", "15 €"],
  ],
  hours: [
    [["08:00", "11:00"], ["17:00", "20:00"]],
    [["08:00", "11:00"], ["17:00", "20:00"]],
    [["08:00", "11:00"], ["17:00", "20:00"]],
    [["08:00", "11:00"], ["17:00", "20:00"]],
    [["08:00", "11:00"], ["17:00", "20:00"]],
    [["08:00", "11:00"], ["17:00", "20:00"]],
    [["08:00", "11:00"], ["17:00", "20:00"]],
  ],
  blocks: [
    {
      type: "feature",
      title: "La chambre Balcon",
      kicker: "Notre préférée",
      text: "Au premier étage, une chambre claire aux murs de pierre : le lit fait face à la porte-fenêtre, qui s'ouvre sur un petit balcon de bois et sur les arbres du jardin. Le matin, la lumière passe à travers les voilages.",
      photo: 1,
      items: [{ title: "Balcon sur le jardin" }, { title: "Lit de 160 cm, draps de coton" }, { title: "Salle d'eau privative" }],
    },
    {
      type: "plans",
      title: "Les chambres",
      kicker: "Prix par nuit pour deux, petit-déjeuner compris",
      items: [
        { title: "Chambre Verger", value: "96 €", text: "La plus simple, côté verger : idéale pour une étape.", points: ["Lit de 140 cm", "Vue sur le verger", "Salle d'eau"] },
        { title: "Chambre Faïence", value: "104 €", text: "De plain-pied, tête de lit en carreaux anciens, entrée indépendante.", points: ["Lit de 160 cm", "Accès direct au jardin", "Salle d'eau"] },
        { title: "Chambre Balcon", value: "118 €", text: "Au premier étage, porte-fenêtre et balcon sur le jardin.", points: ["Lit de 160 cm", "Balcon privatif", "Salle d'eau"] },
        { title: "Chambre Charpente", value: "132 €", text: "Sous les poutres, la plus grande : un coin salon et une baignoire ronde.", points: ["Lit de 180 cm", "Baignoire et douche", "Jusqu'à trois personnes"] },
      ],
    },
    { type: "offer", title: "Ce qui est compris", kicker: "Et ce que l'on peut ajouter", text: "Table d'hôtes sur réservation la veille. Régime particulier : prévenez-nous à la réservation." },
    {
      type: "team",
      title: "Vos hôtes",
      items: [
        { title: "Claire Aubrun", value: "Maîtresse de maison", text: "Elle prépare les petits-déjeuners et la table d'hôtes avec les légumes du potager." },
        { title: "Mathieu Aubrun", value: "Jardin et conseils de visite", text: "Il entretient le verger et connaît les heures creuses de chaque château." },
      ],
    },
    { type: "facts", items: [{ value: "4", title: "chambres avec salle d'eau" }, { value: "17 h", title: "arrivée, départ à 11 h" }, { value: "10 min", title: "du centre à vélo" }] },
    {
      type: "gallery",
      title: "La maison et le jardin",
      items: [{ title: "La chambre Balcon" }, { title: "Le petit-déjeuner au jardin" }, { title: "La chambre Faïence" }, { title: "Portes anciennes en tête de lit" }, { title: "La chambre Charpente" }, { title: "Le coin bain" }],
    },
    {
      type: "faq",
      title: "Bon à savoir",
      items: [
        { title: "Acceptez-vous les animaux ?", text: "Un chien calme est le bienvenu dans les chambres de plain-pied, après accord au moment de la réservation." },
        { title: "Où se garer ?", text: "Dans la cour de la maison : quatre places gratuites, portail fermé la nuit. Un abri est prévu pour les vélos." },
        { title: "Comment régler ?", text: "Par carte, chèque ou espèces. Un acompte de 30 % confirme la réservation, le solde se règle au départ." },
      ],
    },
    { type: "booking", mode: "sejour", title: "Réserver une chambre", text: "Indiquez vos dates et le nombre de personnes : nous vous répondons le jour même, par téléphone ou par e-mail." },
  ],
  photos: [
    { id: 27575928, alt: "Façade de pierre couverte de glycine, volets blancs et porte verte", focus: "55% 45%" },
    { id: 15692774, alt: "Chambre claire dont la porte-fenêtre s'ouvre sur un balcon", focus: "50% 45%" },
    { id: 7138891, alt: "Café et croissants servis sur la table du jardin", focus: "45% 60%" },
    { id: 15692793, alt: "Lit blanc et tête de lit en carreaux de faïence bleue" },
    { id: 15699341, alt: "Tête de lit faite de portes anciennes sur un mur de pierre" },
    { id: 15692775, alt: "Chambre sous les poutres, mur de pierre et couvre-lit bleu" },
    { id: 15699337, alt: "Baignoire ronde sous la charpente claire" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 1, title: "La chambre", text: "On pousse la porte-fenêtre : le balcon, les arbres et le silence du jardin." },
      { photo: 4, title: "Les détails", text: "Portes anciennes en tête de lit, pierre apparente, appliques chinées une à une." },
      { photo: 2, title: "Le matin", text: "Café, croissants et confitures du verger, servis dehors dès les beaux jours." },
    ],
  },
};

export default trade;
