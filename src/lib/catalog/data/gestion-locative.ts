import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "gestion-locative",
  sector: "immobilier",
  name: "Gestion locative",
  synonyms: ["gestion locative", "administrateur de biens", "syndic", "syndic de copropriété", "location appartement", "mise en location", "gestion immobilière", "régie immobilière", "bailleur", "investissement locatif", "location meublée"],
  activity: "Agence de gestion locative",
  business: { name: "Clés & Compagnie Gestion", address: "22 rue Nationale", postalCode: "59800", city: "Lille", phone: "03 53 01 44 26", email: "contact@cles-compagnie.example" },
  look: { accent: "#1f6f78", ink: "#0f1a1c", paper: "#f3f6f4", font: "jakarta" },
  title: "Votre bien loué et géré à {city}",
  tagline: "Location, loyers, travaux : un seul interlocuteur, un compte rendu chaque mois.",
  intro:
    "{name} met en location et gère des appartements et des maisons à {city} et dans sa métropole. Avant toute annonce, le bien est visité, le loyer est fixé d'après les locations réellement conclues dans le quartier et les diagnostics sont vérifiés.\n\nUne fois le locataire entré, nous nous chargeons du quotidien : appel et encaissement des loyers, régularisation des charges, suivi des réparations, état des lieux de sortie. Vous recevez chaque mois un compte rendu clair et le versement de vos loyers.",
  cta: "Confier mon bien",
  ctaMore: "Voir nos honoraires",
  services: [
    ["Mettre en location", "Estimation du loyer", "Visite du bien et étude des locations conclues dans le quartier", "offerte"],
    ["Mettre en location", "Recherche de locataire", "Photos, annonce, visites, étude des dossiers, rédaction du bail", "1 mois de loyer"],
    ["Mettre en location", "États des lieux", "Entrée et sortie, avec photos datées et relevé des compteurs", "inclus"],
    ["Mettre en location", "Dossier de diagnostics", "Coordination des diagnostics obligatoires avant l'annonce", "sur devis"],
    ["Gérer au quotidien", "Gestion locative", "Loyers, charges, quittances, relances, compte rendu mensuel", "6,9 % HT"],
    ["Gérer au quotidien", "Suivi des travaux", "Devis comparés, commande et réception des réparations", "inclus"],
    ["Gérer au quotidien", "Garantie des loyers impayés", "Assurance facultative, en complément de la gestion", "2,6 %"],
    ["Gérer au quotidien", "Aide à la déclaration des revenus fonciers", "Récapitulatif annuel prêt à reporter", "90 € par an"],
    ["Copropriété", "Syndic de copropriété", "Assemblées, budget, entretien des parties communes", "sur devis"],
    ["Copropriété", "Reprise d'un immeuble", "Audit des comptes et des contrats avant la reprise", "sur devis"],
  ],
  hours: [[["09:00", "12:30"], ["14:00", "18:00"]], [["09:00", "12:30"], ["14:00", "18:00"]], [["09:00", "12:30"], ["14:00", "18:00"]], [["09:00", "12:30"], ["14:00", "18:00"]], [["09:00", "12:30"], ["14:00", "17:00"]], null, null],
  blocks: [
    { type: "offer", title: "Nos honoraires", kicker: "Barème affiché", text: "Honoraires de gestion calculés sur les loyers encaissés. Honoraires de location à la charge du locataire encadrés par la loi. Barème complet disponible à l'agence." },
    {
      type: "plans",
      title: "Trois façons de nous confier votre bien",
      kicker: "Formules",
      items: [
        { title: "Location seule", value: "1 mois de loyer", text: "Nous trouvons le locataire, vous gérez ensuite.", points: ["Photos et annonce", "Visites et étude des dossiers", "Bail et état des lieux d'entrée"] },
        { title: "Gestion complète", value: "6,9 % HT", text: "Nous nous occupons de tout, mois après mois.", points: ["Loyers, charges et quittances", "Suivi des réparations", "Compte rendu et versement mensuels"] },
        { title: "Gestion sereine", value: "9,5 % HT", text: "La gestion complète, avec la garantie des loyers.", points: ["Tout le contenu de la gestion complète", "Garantie des loyers impayés", "Protection juridique"] },
      ],
    },
    {
      type: "feature",
      title: "Un logement prêt à être loué",
      kicker: "Avant l'annonce",
      text: "Un logement propre, bien éclairé et bien photographié se loue plus vite et à un locataire plus soigneux. Nous vous indiquons les quelques travaux utiles, faisons réaliser les photos et vérifions que le dossier de diagnostics est complet.",
      photo: 1,
      items: [{ title: "Conseil sur les travaux réellement utiles" }, { title: "Photos soignées de chaque pièce" }, { title: "Diagnostics et pièces du bail vérifiés" }],
    },
    {
      type: "steps",
      title: "De la remise des clés au premier loyer",
      kicker: "La méthode",
      items: [
        { title: "La visite", text: "Nous visitons le bien avec vous, relevons son état et fixons ensemble un loyer cohérent avec le quartier." },
        { title: "L'annonce", text: "Photos, texte, diffusion : les demandes sont triées et les visites regroupées pour ne pas perdre de temps." },
        { title: "Le locataire", text: "Chaque dossier est vérifié : revenus, pièces justificatives, garant. Vous validez le candidat retenu." },
        { title: "La gestion", text: "Bail signé, état des lieux fait : les loyers vous sont versés chaque mois, avec un compte rendu." },
      ],
    },
    { type: "gallery", title: "Logements confiés", items: [{ title: "Cuisine équipée" }, { title: "Chambre claire" }, { title: "Coin repas" }, { title: "Salon" }, { title: "Séjour" }, { title: "Chambre à deux lits" }, { title: "Cuisine ouverte" }] },
    {
      type: "zone",
      title: "Notre secteur",
      kicker: "Lille et sa métropole",
      text: "Nous gérons des logements que nous pouvons rejoindre rapidement : c'est ce qui permet de réagir quand un locataire nous appelle.",
      items: [{ title: "Lille" }, { title: "La Madeleine" }, { title: "Lambersart" }, { title: "Marcq-en-Barœul" }, { title: "Villeneuve-d'Ascq" }, { title: "Roubaix" }, { title: "Tourcoing" }],
    },
    {
      type: "faq",
      title: "Questions de propriétaires",
      kicker: "Avant de louer",
      items: [
        { title: "Quand suis-je payé ?", text: "Les loyers encaissés vous sont versés chaque mois, accompagnés d'un compte rendu qui détaille loyers, charges, honoraires et dépenses éventuelles." },
        { title: "Qui choisit le locataire ?", text: "Nous vérifions les dossiers et vous présentons le candidat retenu, avec ses justificatifs. La décision finale vous revient." },
        { title: "Que se passe-t-il en cas de panne ?", text: "Le locataire nous contacte. Nous faisons établir un devis, vous le soumettons au-delà d'un montant convenu ensemble, puis suivons la réparation." },
        { title: "Puis-je reprendre la gestion de mon bien ?", text: "Oui. Le mandat de gestion peut être résilié dans les conditions prévues au contrat ; nous vous remettons alors l'ensemble du dossier." },
      ],
    },
    { type: "booking", mode: "estimation", title: "Confier mon bien", text: "Indiquez l'adresse et le type de logement : un gestionnaire vous rappelle pour estimer le loyer et vous présenter nos formules, sans engagement." },
  ],
  photos: [
    { id: 18470964, alt: "Séjour clair avec coin repas, parquet et grande plante verte", focus: "50% 55%" },
    { id: 18470954, alt: "Cuisine équipée aux façades bleu-gris, four et lave-linge intégrés" },
    { id: 18470958, alt: "Chambre claire avec grand lit et placards en bois" },
    { id: 18470970, alt: "Coin repas : table sombre et chaises grises sous des suspensions" },
    { id: 18470967, alt: "Salon avec canapé beige face à la baie vitrée" },
    { id: 18470957, alt: "Séjour avec meuble bas, téléviseur et table basse" },
    { id: 18470959, alt: "Chambre à deux lits jumeaux, rideaux gris" },
    { id: 18470956, alt: "Cuisine ouverte avec îlot et réfrigérateur" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 1, title: "Préparer", text: "Un logement propre et bien présenté : c'est la moitié du travail pour trouver le bon locataire." },
      { photo: 4, title: "Louer", text: "Annonce, visites, dossiers vérifiés : le bail est signé avec un candidat que vous avez validé." },
      { photo: 2, title: "Gérer", text: "Loyers, charges, réparations : vous recevez chaque mois un compte rendu et votre versement." },
    ],
  },
};

export default trade;
