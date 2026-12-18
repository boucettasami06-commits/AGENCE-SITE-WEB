import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "club-de-padel",
  sector: "sport",
  name: "Club de padel",
  synonyms: ["padel", "club de padel", "terrain de padel", "réserver un terrain", "padel indoor", "cours de padel", "location terrain padel", "tournoi de padel", "paddle", "raquette"],
  activity: "Club de padel",
  business: { name: "Les Quatre Vitres", address: "14 avenue de Fronton", postalCode: "31200", city: "Toulouse", phone: "05 36 49 27 14", email: "contact@quatre-vitres.example" },
  look: { accent: "#2148c0", ink: "#0b1020", paper: "#f0f3f8", font: "syne" },
  title: "Quatre terrains de padel couverts à {city}",
  tagline: "On réserve en deux minutes, on joue une heure et demie, par tous les temps.",
  intro:
    "{name} réunit quatre terrains de padel sous une halle couverte, ouverts de 8 h à 23 h. Vous réservez un créneau d'une heure et demie, vous invitez vos partenaires, et chacun règle sa part. Raquettes et balles se louent à l'accueil.\n\nVous venez seul ou vous débutez ? Les parties ouvertes complètent les terrains par niveau, et les cours d'initiation donnent les bases en une heure : le service, la vitre, le placement à deux. Le club-house reste ouvert après le dernier point.",
  cta: "Réserver un terrain",
  ctaMore: "Voir les tarifs",
  services: [
    ["Location de terrain", "Heures creuses", "En semaine avant 17 h, 1 h 30, prix du terrain pour quatre", "28 €"],
    ["Location de terrain", "Heures pleines", "Soirs et week-ends, 1 h 30, prix du terrain pour quatre", "40 €"],
    ["Location de terrain", "Location de raquette", "Raquette de club, par joueur et par partie", "4 €"],
    ["Location de terrain", "Tube de balles", "Trois balles neuves, en vente à l'accueil", "7 €"],
    ["Cours", "Initiation", "Une heure à quatre, raquettes prêtées, prix par joueur", "18 €"],
    ["Cours", "Cours collectif", "Par niveau, quatre joueurs, 1 h 15, prix par joueur", "22 €"],
    ["Cours", "Leçon particulière", "Une heure seul ou à deux avec un enseignant", "45 €"],
    ["Cours", "Stage du week-end", "Trois séances de 1 h 30, quatre joueurs par terrain", "95 €"],
    ["Jouer ensemble", "Partie ouverte", "On complète le terrain selon votre niveau, prix par joueur", "10 €"],
    ["Jouer ensemble", "Tournoi amical", "Le vendredi soir, par paires de niveau, prix par joueur", "15 €"],
  ],
  hours: [[["08:00", "23:00"]], [["08:00", "23:00"]], [["08:00", "23:00"]], [["08:00", "23:00"]], [["08:00", "23:00"]], [["08:00", "22:00"]], [["09:00", "20:00"]]],
  blocks: [
    { type: "offer", title: "Jouer, apprendre, se rencontrer", kicker: "Terrains, cours, parties", text: "Les prix de location s'entendent pour le terrain entier, à partager entre les quatre joueurs." },
    {
      type: "feature",
      title: "La partie ouverte",
      kicker: "Pour jouer sans chercher trois partenaires",
      text: "Vous vous inscrivez seul ou à deux sur un créneau, en indiquant votre niveau. Le club complète le terrain avec des joueurs du même niveau et vous prévient dès que la partie est confirmée. C'est aussi la façon la plus simple de rencontrer de futurs partenaires.",
      photo: 1,
      items: [{ title: "Quatre niveaux, du débutant au confirmé" }, { title: "Des créneaux chaque jour" }, { title: "10 € par joueur, balles fournies" }],
    },
    {
      type: "plans",
      title: "Les tarifs",
      kicker: "Terrains et abonnements",
      items: [
        { title: "Heures creuses", value: "28 €", text: "Le terrain pour 1 h 30, du lundi au vendredi avant 17 h.", points: ["Soit 7 € par joueur", "Réservation 7 jours avant"] },
        { title: "Heures pleines", value: "40 €", text: "Le terrain pour 1 h 30, le soir à partir de 17 h et le week-end.", points: ["Soit 10 € par joueur", "Réservation 7 jours avant"] },
        { title: "Carte 10 parties", value: "85 €", text: "Dix parts de joueur, valables à toute heure pendant un an.", points: ["Soit 8,50 € la partie", "Heures creuses ou pleines", "Utilisable à plusieurs"] },
        { title: "Abonnement", value: "49 € / mois", text: "Heures creuses illimitées et tarif réduit le soir et le week-end.", points: ["Heures creuses incluses", "Heures pleines à 6 € la part", "Réservation 14 jours avant", "Raquette prêtée"] },
      ],
    },
    { type: "facts", items: [{ value: "4", title: "terrains couverts" }, { value: "1 h 30", title: "par créneau" }, { value: "7 j / 7", title: "de 8 h à 23 h en semaine" }] },
    {
      type: "steps",
      title: "Réserver un terrain",
      kicker: "En quatre étapes",
      items: [
        { title: "Choisissez un créneau", text: "Le planning affiche les terrains libres sur sept jours, quatorze pour les abonnés." },
        { title: "Invitez vos partenaires", text: "Chacun reçoit un lien et règle sa part. S'il manque un joueur, ouvrez la partie : le club propose la place." },
        { title: "Passez à l'accueil", text: "Dix minutes avant, pour récupérer raquettes et balles si besoin. Les vestiaires sont à côté des terrains." },
        { title: "Jouez", text: "Une heure et demie, lumière comprise. Le terrain suivant commence à l'heure : pensez à libérer la piste." },
      ],
    },
    {
      type: "planning",
      title: "Cours et animations de la semaine",
      kicker: "En plus des locations",
      text: "Les terrains restent réservables à toute heure en dehors de ces créneaux.",
      items: [
        { title: "Lundi", points: ["12:30 · Partie ouverte", "18:30 · Cours niveau 1", "20:00 · Cours niveau 2"] },
        { title: "Mardi", points: ["10:00 · Initiation", "19:00 · Partie ouverte", "20:30 · Cours niveau 3"] },
        { title: "Mercredi", points: ["14:00 · École de padel 8-14 ans", "18:30 · Initiation", "20:00 · Partie ouverte"] },
        { title: "Jeudi", points: ["12:30 · Partie ouverte", "18:30 · Cours niveau 2", "20:00 · Cours niveau 1"] },
        { title: "Vendredi", points: ["12:30 · Initiation", "19:30 · Tournoi amical"] },
        { title: "Samedi", points: ["10:00 · École de padel 8-14 ans", "11:30 · Initiation", "15:00 · Partie ouverte"] },
        { title: "Dimanche", points: ["10:30 · Partie ouverte", "16:00 · Stage du week-end"] },
      ],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Je n'ai jamais joué. Par où commencer ?", text: "Par une initiation : une heure à quatre avec un enseignant, raquettes prêtées. Vous y apprenez le service, le jeu avec la vitre et le placement à deux, assez pour jouer une première partie." },
        { title: "Peut-on jouer à deux ?", text: "Le padel se joue à quatre. À deux, vous pouvez ouvrir votre partie pour que le club la complète, ou réserver un terrain en heures creuses pour vous entraîner." },
        { title: "Comment annuler une réservation ?", text: "Sans frais jusqu'à 24 heures avant le créneau : chaque joueur est remboursé de sa part. Passé ce délai, le terrain reste dû, sauf s'il est reloué." },
        { title: "Quelles chaussures prévoir ?", text: "Des chaussures de padel ou de tennis à semelle claire et crantée. Les semelles noires et les chaussures de course ne sont pas adaptées au gazon sablé." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Réserver un terrain", text: "Indiquez le jour, l'heure et le nombre de joueurs : nous vous confirmons le terrain et vous envoyons le lien à partager." },
  ],
  photos: [
    { id: 32474981, alt: "Terrain de padel au gazon bleu sous une halle couverte", focus: "50% 60%" },
    { id: 39558863, alt: "Deux joueurs se saluent raquette contre raquette au-dessus du filet" },
    { id: 35646550, alt: "Une raquette et une balle posées sur le gazon bleu, aux pieds d'une joueuse", focus: "45% 55%" },
    { id: 40383671, alt: "Une balle de padel posée sur le gazon sablé" },
    { id: 32897040, alt: "Raquette et balles au pied du filet, sous les projecteurs", focus: "50% 75%" },
    { id: 33641987, alt: "Une joueuse, raquette et tube de balles en main, au bord du terrain", focus: "50% 30%" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 2, title: "S'équiper", text: "Raquettes et balles à l'accueil, vestiaires à côté des terrains : on arrive les mains vides." },
      { photo: 1, title: "Se retrouver", text: "Quatre joueurs, un filet, un salut : à plusieurs ou en partie ouverte, le terrain se remplit." },
      { photo: 3, title: "Jouer", text: "Une heure et demie d'échanges, vitres comprises, à l'abri de la pluie comme du soleil." },
    ],
  },
};

export default trade;
