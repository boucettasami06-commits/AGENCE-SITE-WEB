import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "location-saisonniere",
  sector: "hebergement",
  name: "Location saisonnière",
  synonyms: ["location saisonnière", "location de vacances", "appartement de vacances", "villa de vacances", "meublé de tourisme", "location courte durée", "appart'hôtel", "gîte urbain", "maison de vacances", "location à la semaine"],
  activity: "Location saisonnière",
  business: { name: "L'Escale des Deux Rives", address: "22 quai des Alpes", postalCode: "67000", city: "Strasbourg", phone: "03 53 01 62 22", email: "sejour@escale-deux-rives.example" },
  look: { accent: "#8f6a2f", ink: "#15171b", paper: "#f5f3ee", font: "jakarta" },
  title: "Un trois-chambres lumineux pour vos séjours à {city}",
  tagline: "110 m² pour six voyageurs, à quinze minutes à pied du centre historique.",
  intro:
    "{name} est un appartement de 110 m² au quatrième étage, avec ascenseur, entièrement refait. Trois chambres, deux salles de bain, un grand séjour au parquet en point de Hongrie et une cuisine où il ne manque rien : on pose ses valises, tout est prêt.\n\nIl se loue en entier, de deux nuits à plusieurs semaines, pour une famille ou un groupe d'amis. Le centre historique de {city} est à quinze minutes à pied, le tramway passe au pied de l'immeuble, et nous restons joignables pendant tout votre séjour.",
  cta: "Voir les disponibilités",
  ctaMore: "Voir les tarifs",
  services: [
    ["Le séjour", "Nuit en semaine", "Du dimanche au jeudi, deux nuits minimum", "210 € / nuit"],
    ["Le séjour", "Nuit de week-end", "Vendredi et samedi, deux nuits minimum", "260 € / nuit"],
    ["Le séjour", "Semaine complète", "Sept nuits, arrivée le jour de votre choix", "1 290 €"],
    ["Le séjour", "Période des marchés de Noël", "De fin novembre au 24 décembre, trois nuits minimum", "320 € / nuit"],
    ["Compris", "Linge de lit et de toilette", "Lits faits à l'arrivée, serviettes pour six", "inclus"],
    ["Compris", "Ménage de fin de séjour", "Réalisé par notre équipe après votre départ", "inclus"],
    ["Compris", "Wi-Fi fibre et bureau", "Connexion très haut débit, poste de travail dans la suite", "inclus"],
    ["En option", "Place de parking", "En sous-sol, accès par badge, hauteur 1,90 m", "15 € / nuit"],
    ["En option", "Arrivée dès midi", "Selon le planning, à demander la veille", "40 €"],
    ["En option", "Petit-déjeuner livré", "Viennoiseries, jus et café pour six, livré à 8 h 30", "54 €"],
    ["En option", "Kit bébé", "Lit parapluie, chaise haute et baignoire", "offert"],
  ],
  hours: [[["09:00", "20:00"]], [["09:00", "20:00"]], [["09:00", "20:00"]], [["09:00", "20:00"]], [["09:00", "20:00"]], [["09:00", "20:00"]], [["09:00", "20:00"]]],
  blocks: [
    { type: "facts", items: [{ value: "110 m²", title: "trois chambres, deux bains" }, { value: "6", title: "voyageurs" }, { value: "15 min", title: "à pied du centre historique" }] },
    {
      type: "feature",
      title: "La suite parentale",
      kicker: "Chambre principale",
      text: "Un lit de 180, des voilages qui tamisent le jour, un dressing en chêne sur toute la largeur du mur et une salle de bain attenante : la plus grande des trois chambres est aussi la plus calme.",
      photo: 1,
      items: [{ title: "Lit de 180 cm" }, { title: "Dressing et bureau" }, { title: "Salle de bain attenante" }],
    },
    { type: "offer", title: "Tarifs", kicker: "L'appartement en entier, jusqu'à six voyageurs", text: "Taxe de séjour en sus. Caution de 500 € par empreinte bancaire, non débitée." },
    {
      type: "plans",
      title: "Selon la durée",
      kicker: "Trois formules",
      items: [
        { title: "Escapade", value: "520 €", text: "Deux nuits de week-end pour découvrir la ville.", points: ["Arrivée vendredi dès 16 h", "Départ dimanche à 11 h", "Ménage et linge compris"] },
        { title: "Semaine", value: "1 290 €", text: "Sept nuits au tarif dégressif, arrivée le jour de votre choix.", points: ["Sept nuits", "Ménage et linge compris", "Kit bébé sur demande"] },
        { title: "Long séjour", value: "dès 3 900 €", text: "À partir de vingt-huit nuits, pour une mission ou un entre-deux.", points: ["Ménage chaque semaine", "Linge changé chaque semaine", "Parking compris"] },
      ],
    },
    {
      type: "steps",
      title: "Comment ça se passe",
      kicker: "De la demande à la remise des clés",
      items: [
        { title: "Vous envoyez vos dates", text: "Nous confirmons la disponibilité et le tarif exact dans la journée." },
        { title: "Vous réservez", text: "Un acompte de 30 % bloque les dates ; le solde est réglé sept jours avant l'arrivée." },
        { title: "Vous arrivez", text: "Accueil en personne à partir de 16 h, ou boîte à clés sécurisée si vous arrivez tard." },
        { title: "Vous repartez", text: "Départ à 11 h : laissez les clés sur la table, nous nous occupons du ménage." },
      ],
    },
    {
      type: "gallery",
      title: "Pièce par pièce",
      items: [{ title: "La suite parentale" }, { title: "La table et la cuisine" }, { title: "La chambre à deux lits" }, { title: "Le salon côté baie" }, { title: "La salle à manger" }, { title: "Le dressing de la suite" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Que trouve-t-on dans la cuisine ?", text: "Four, plaque à induction, lave-vaisselle, machine à café, vaisselle pour douze et les produits de base : huile, sel, café, thé." },
        { title: "Peut-on organiser une fête ?", text: "Non. L'immeuble est habité à l'année : l'appartement accueille six voyageurs au maximum, sans soirée ni événement." },
        { title: "Les animaux sont-ils acceptés ?", text: "Les animaux ne sont pas admis, par égard pour les voyageurs allergiques." },
        { title: "Peut-on annuler ?", text: "Sans frais jusqu'à quatorze jours avant l'arrivée. Ensuite, l'acompte est conservé, sauf si les dates sont relouées." },
      ],
    },
    { type: "booking", mode: "sejour", title: "Vérifier vos dates", text: "Indiquez vos dates et le nombre de voyageurs : nous vous répondons dans la journée avec le tarif exact." },
  ],
  photos: [
    { id: 18470961, alt: "Séjour lumineux : canapé d'angle, table basse et salle à manger au fond", focus: "55% 55%" },
    { id: 18470960, alt: "Suite parentale avec grand lit et voilages", focus: "60% 55%" },
    { id: 18470968, alt: "Table dressée pour six devant la cuisine ouverte", focus: "55% 60%" },
    { id: 18470966, alt: "Chambre à deux lits simples" },
    { id: 18470969, alt: "Salon côté baie vitrée, canapé clair et rideaux" },
    { id: 18470962, alt: "Salle à manger vue à travers le claustra de chêne" },
    { id: 18470972, alt: "La suite parentale côté dressing" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 2, title: "La table", text: "Six couverts devant la cuisine ouverte : on cuisine, on discute, on prend son temps." },
      { photo: 1, title: "La suite", text: "Un lit de 180, des voilages et le calme : la plus grande des trois chambres." },
      { photo: 3, title: "La chambre des enfants", text: "Deux lits simples, une commode, et la lumière du matin sur le parquet." },
    ],
  },
};

export default trade;
