import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "agence-immobiliere",
  sector: "immobilier",
  name: "Agence immobilière",
  synonyms: ["agence immobilière", "immobilier", "agent immobilier", "vente appartement", "vente maison", "estimation immobilière", "gestion locative", "location", "transaction immobilière", "chasseur immobilier", "mandataire immobilier"],
  activity: "Agence immobilière",
  business: { name: "Pierre & Garonne Immobilier", address: "28 cours de Verdun", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 33 28", email: "contact@pierre-garonne.example" },
  look: { accent: "#7a2e3a", ink: "#17120f", paper: "#f6f2ec", font: "playfair" },
  title: "Vendre, acheter, louer à {city}",
  tagline: "Estimation sur place, mise en valeur soignée, un seul interlocuteur jusqu'à l'acte.",
  intro:
    "{name} accompagne les propriétaires et les acquéreurs de {city} et de ses communes voisines : appartements anciens, échoppes, maisons avec jardin. Chaque estimation se fait sur place, à partir des ventes réellement conclues dans le quartier.\n\nUne fois le mandat signé, le bien est photographié, mesuré et présenté avec un plan. Les visites sont préparées, les dossiers des acquéreurs vérifiés, et vous recevez un compte rendu chaque semaine. Le même conseiller vous suit jusqu'à la signature chez le notaire.",
  cta: "Faire estimer mon bien",
  ctaMore: "Voir nos honoraires",
  services: [
    ["Vendre", "Estimation de votre bien", "Visite, étude des ventes du quartier, rapport écrit", "offerte"],
    ["Vendre", "Mandat de vente", "Photos, diffusion, visites, suivi jusqu'à l'acte", "4,5 % TTC"],
    ["Vendre", "Mandat exclusif", "Reportage photo, plan, visite virtuelle, point hebdomadaire", "3,9 % TTC"],
    ["Vendre", "Préparation du bien", "Désencombrement et mise en scène avant les photos", "dès 390 €"],
    ["Acheter", "Recherche accompagnée", "Biens présentés selon vos critères, avant diffusion", "sans frais"],
    ["Acheter", "Mandat de recherche", "Sélection, visites et négociation menées pour vous", "2,5 % TTC"],
    ["Louer et gérer", "Mise en location", "Annonce, visites, étude des dossiers, bail, état des lieux", "1 mois de loyer"],
    ["Louer et gérer", "Gestion locative", "Loyers, charges, travaux, relation avec le locataire", "6,5 % HT"],
    ["Louer et gérer", "Garantie des loyers impayés", "Assurance facultative, en complément de la gestion", "2,5 %"],
    ["Louer et gérer", "Dossier de diagnostics", "Coordination des diagnostics obligatoires", "sur devis"],
  ],
  hours: [[["14:00", "19:00"]], [["09:30", "12:30"], ["14:00", "19:00"]], [["09:30", "12:30"], ["14:00", "19:00"]], [["09:30", "12:30"], ["14:00", "19:00"]], [["09:30", "12:30"], ["14:00", "19:00"]], [["10:00", "17:00"]], null],
  blocks: [
    { type: "offer", title: "Nos honoraires", kicker: "Barème affiché", text: "Honoraires de vente à la charge du vendeur, calculés sur le prix de vente. Honoraires de location encadrés par la loi. Barème complet disponible en agence." },
    {
      type: "feature",
      title: "Une présentation à la hauteur du bien",
      kicker: "Mise en valeur",
      text: "Avant toute diffusion, le bien est rangé, éclairé et photographié par un professionnel. L'annonce est accompagnée d'un plan coté et d'une visite virtuelle : les acquéreurs qui se déplacent savent déjà ce qu'ils viennent voir.",
      photo: 1,
      items: [{ title: "Reportage photo en lumière naturelle" }, { title: "Plan coté et surfaces vérifiées" }, { title: "Visite virtuelle pour le premier tri" }],
    },
    {
      type: "steps",
      title: "Vendre en quatre étapes",
      kicker: "La méthode",
      items: [
        { title: "L'estimation", text: "Une heure sur place, puis un rapport écrit sous 48 heures, appuyé sur les ventes récentes de votre rue et de votre quartier." },
        { title: "La mise en valeur", text: "Diagnostics, photos, plan, rédaction de l'annonce : le dossier est complet avant la première visite." },
        { title: "Les visites", text: "Les acquéreurs sont reçus sur rendez-vous, leur financement est vérifié. Vous recevez un compte rendu chaque semaine." },
        { title: "La signature", text: "Nous préparons le compromis avec votre notaire et suivons le dossier jusqu'à l'acte définitif et la remise des clés." },
      ],
    },
    { type: "gallery", title: "Biens du moment", items: [{ title: "Salon traversant" }, { title: "Maison avec jardin" }, { title: "Cuisine ouverte" }, { title: "Entrée d'époque" }, { title: "Chambre sur cour" }, { title: "Enfilade de pièces" }] },
    {
      type: "zone",
      title: "Notre secteur",
      kicker: "Bordeaux et alentours",
      text: "Nous connaissons ces rues pour y vendre et y louer toute l'année : c'est ce qui rend une estimation fiable.",
      items: [{ title: "Bordeaux" }, { title: "Le Bouscat" }, { title: "Talence" }, { title: "Bègles" }, { title: "Mérignac" }, { title: "Pessac" }, { title: "Cenon" }],
    },
    {
      type: "faq",
      title: "Questions de propriétaires",
      kicker: "Avant de vendre",
      items: [
        { title: "L'estimation m'engage-t-elle ?", text: "Non. Elle est offerte et ne vous oblige à rien : vous recevez un rapport écrit, libre à vous de nous confier ou non la vente." },
        { title: "Quels diagnostics faut-il prévoir ?", text: "Performance énergétique, électricité, gaz, amiante, plomb, termites, selon l'âge du bien. Nous coordonnons le diagnostiqueur et vérifions le dossier." },
        { title: "Mandat simple ou exclusif ?", text: "Le mandat simple vous laisse libre de vendre par d'autres voies. L'exclusif, signé pour trois mois, comprend le reportage complet et un point hebdomadaire." },
        { title: "Combien de temps dure une vente ?", text: "Entre le compromis et l'acte définitif, comptez environ trois mois : délai de rétractation, obtention du prêt, puis rendez-vous chez le notaire." },
      ],
    },
    { type: "booking", mode: "estimation", title: "Faire estimer mon bien", text: "Décrivez votre bien en quelques lignes : un conseiller vous rappelle pour convenir d'une visite, sans engagement." },
  ],
  photos: [
    { id: 8143672, alt: "Grand séjour lumineux, moulures et parquet en point de Hongrie", focus: "50% 55%" },
    { id: 18470953, alt: "Salon contemporain, parquet et baies vitrées" },
    { id: 8143684, alt: "Maison avec jardin paysager et piscine, bordée de pins" },
    { id: 18470965, alt: "Cuisine ouverte et table de salle à manger dressée" },
    { id: 8143680, alt: "Entrée aux carreaux de ciment, porte-fenêtre cintrée" },
    { id: 18470955, alt: "Chambre lumineuse aux tons clairs" },
    { id: 8143670, alt: "Enfilade de pièces, doubles portes ouvertes" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 4, title: "Estimer", text: "Une visite pièce par pièce, puis un prix appuyé sur les ventes conclues à deux pas." },
      { photo: 1, title: "Mettre en valeur", text: "Photos, plan et visite virtuelle : le bien se présente sous son meilleur jour." },
      { photo: 2, title: "Faire visiter", text: "Des acquéreurs reçus sur rendez-vous, dont le financement a été vérifié." },
    ],
  },
};

export default trade;
