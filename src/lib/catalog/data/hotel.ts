import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "hotel",
  sector: "hebergement",
  name: "Hôtel",
  synonyms: ["hôtel", "hotel", "hôtel de charme", "boutique-hôtel", "boutique hotel", "hôtel boutique", "hôtel bord de mer", "hôtel avec piscine", "chambres", "suites", "hébergement", "nuitée", "séjour"],
  activity: "Hôtel de charme",
  business: { name: "Villa Orsane", address: "27 boulevard du Mont-Boron", postalCode: "06300", city: "Nice", phone: "04 65 71 30 27", email: "reception@villa-orsane.example" },
  look: { accent: "#17688c", ink: "#0d1b24", paper: "#f7f2e9", font: "playfair" },
  title: "Un hôtel de charme au-dessus de la baie, à {city}",
  tagline: "Quatorze chambres, des terrasses privées et une piscine face à la mer.",
  intro:
    "{name} s'accroche à la colline, entre les pins et les toits de tuiles. Quatorze chambres seulement, toutes ouvertes sur une terrasse ou un balcon : on se réveille face à la baie, on prend le petit-déjeuner dehors, et la mer ne quitte pas le champ de vision de la journée.\n\nLa piscine à débordement est réservée aux résidents et les transats ne se disputent pas à l'aube. La réception s'occupe du reste : une table en ville, un bateau pour la journée, un transfert depuis l'aéroport de {city}.",
  cta: "Réserver un séjour",
  ctaMore: "Voir les chambres",
  services: [
    ["Sur place", "Petit-déjeuner en terrasse", "Viennoiseries, fruits frais, œufs à la demande, jusqu'à 11 h", "22 €"],
    ["Sur place", "Dîner au bord de la piscine", "Assiettes à partager et poisson grillé, de 19 h à 22 h", "dès 24 €"],
    ["Sur place", "Lit d'appoint", "Installé avant votre arrivée, sur demande", "35 € / nuit"],
    ["Sur place", "Parking privé", "Huit places fermées, à réserver avec la chambre", "18 € / nuit"],
    ["Bien-être", "Bain à remous privatif", "Sur le toit-terrasse, créneau d'une heure au coucher du soleil", "35 €"],
    ["Bien-être", "Massage en chambre", "Soixante minutes, praticienne indépendante, sur rendez-vous", "95 €"],
    ["Bien-être", "Yoga du matin", "Sur la terrasse de la piscine, mardi et samedi à 8 h", "15 €"],
    ["Sur demande", "Transfert aéroport", "Voiture avec chauffeur, vingt-cinq minutes de trajet", "65 €"],
    ["Sur demande", "Sortie en bateau", "Demi-journée le long du cap, skipper et boissons compris", "dès 320 €"],
    ["Sur demande", "Arrivée anticipée", "Chambre prête dès 11 h, selon les disponibilités", "40 €"],
  ],
  hours: [[["07:30", "22:00"]], [["07:30", "22:00"]], [["07:30", "22:00"]], [["07:30", "22:00"]], [["07:30", "22:00"]], [["07:30", "22:00"]], [["07:30", "22:00"]]],
  blocks: [
    {
      type: "feature",
      title: "La chambre Terrasse",
      kicker: "Chambre phare",
      text: "Vingt-six mètres carrés, un grand lit habillé de coton lavé et une baie vitrée qui s'efface : la chambre se prolonge sur une terrasse privée, avec deux fauteuils, une table basse et la baie en contrebas.",
      photo: 1,
      items: [{ title: "Terrasse privée avec vue mer" }, { title: "Lit de 180 cm" }, { title: "Climatisation réversible" }],
    },
    {
      type: "plans",
      title: "Les chambres",
      kicker: "Prix par nuit, selon la saison",
      items: [
        { title: "Chambre Jardin", value: "dès 165 €", text: "Vingt mètres carrés au calme, balcon sur les pins et le jardin.", points: ["Lit de 160 cm", "Balcon côté jardin", "Douche à l'italienne"] },
        { title: "Chambre Terrasse", value: "dès 235 €", text: "Vingt-six mètres carrés et une terrasse privée face à la baie.", points: ["Lit de 180 cm", "Terrasse vue mer", "Deux fauteuils d'extérieur"] },
        { title: "Suite Belvédère", value: "dès 340 €", text: "Quarante mètres carrés au dernier étage, salon et terrasse panoramique.", points: ["Lit de 180 cm et salon", "Terrasse de 20 m²", "Bain à remous privatif", "Petit-déjeuner compris"] },
      ],
    },
    { type: "offer", title: "Services et suppléments", kicker: "Pendant votre séjour", text: "Petit-déjeuner et suppléments réglés sur place. Taxe de séjour en sus." },
    { type: "facts", items: [{ value: "14", title: "chambres et suites" }, { value: "15 h", title: "arrivée, départ à 11 h" }, { value: "12 min", title: "à pied du port" }] },
    {
      type: "gallery",
      title: "Autour de la piscine",
      items: [{ title: "La chambre Terrasse" }, { title: "Les bains de soleil" }, { title: "La terrasse sur les toits" }, { title: "La piscine au couchant" }, { title: "Le bain à remous" }, { title: "Le salon sous la pergola" }],
    },
    {
      type: "faq",
      title: "Avant de réserver",
      items: [
        { title: "À quelle heure peut-on arriver ?", text: "Les chambres sont prêtes à 15 h et se libèrent à 11 h. La réception garde vos bagages si vous arrivez plus tôt ou repartez plus tard." },
        { title: "La piscine est-elle chauffée ?", text: "Oui, de mi-avril à mi-octobre. Elle est réservée aux résidents, de 8 h à 20 h, et les serviettes sont fournies." },
        { title: "Peut-on venir avec des enfants ?", text: "Bien sûr. Un lit bébé est prêté sur demande et la Suite Belvédère accueille une famille de quatre personnes." },
        { title: "Quelles sont les conditions d'annulation ?", text: "Annulation sans frais jusqu'à sept jours avant l'arrivée. Passé ce délai, la première nuit est facturée." },
      ],
    },
    { type: "booking", mode: "sejour", title: "Réserver un séjour", text: "Indiquez vos dates et le nombre de voyageurs : nous vous confirmons la disponibilité et le tarif dans la journée." },
  ],
  photos: [
    { id: 24807135, alt: "Piscine à débordement et transats face à la mer", focus: "50% 55%" },
    { id: 24807130, alt: "Chambre claire ouverte sur sa terrasse et sur la baie", focus: "60% 50%" },
    { id: 24807127, alt: "Bains de soleil sous une pergola, vue sur la colline et la mer" },
    { id: 24807137, alt: "Terrasse privée avec fauteuils, au-dessus des toits de tuiles", focus: "50% 60%" },
    { id: 24807132, alt: "La piscine et les transats au coucher du soleil", focus: "60% 60%" },
    { id: 24807141, alt: "Bain à remous sur le toit-terrasse à la tombée du jour", focus: "60% 65%" },
    { id: 24807134, alt: "Salon d'extérieur sous la pergola, face au couchant" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 1, title: "La chambre", text: "Un grand lit, du linge clair et la baie vitrée déjà ouverte sur la mer." },
      { photo: 3, title: "La terrasse", text: "Deux fauteuils au-dessus des toits de tuiles : le petit-déjeuner se prend ici." },
      { photo: 5, title: "Le bain à remous", text: "Sur le toit-terrasse, à réserver pour une heure quand le soleil descend sur le cap." },
    ],
  },
};

export default trade;
