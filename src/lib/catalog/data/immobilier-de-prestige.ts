import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "immobilier-de-prestige",
  sector: "immobilier",
  name: "Immobilier de prestige",
  synonyms: ["immobilier de prestige", "immobilier de luxe", "agence de prestige", "propriétés", "villas", "biens d'exception", "maisons de caractère", "demeures", "immobilier haut de gamme", "vente villa", "bastide"],
  activity: "Agence immobilière de prestige",
  business: { name: "Maison Vauclair Propriétés", address: "14 cours Mirabeau", postalCode: "13100", city: "Aix-en-Provence", phone: "04 65 71 57 46", email: "contact@maison-vauclair.example" },
  look: { accent: "#9a7b3f", ink: "#12110f", paper: "#f5f1e8", font: "bodoni" },
  title: "Propriétés de caractère à {city}",
  tagline: "Demeures, villas et appartements d'exception, présentés avec discrétion.",
  intro:
    "{name} se consacre aux biens rares de {city} et de sa campagne : demeures avec parc, villas avec piscine, appartements de réception. Chaque propriété est visitée, mesurée et documentée avant d'être présentée, pour que son prix repose sur des éléments vérifiables.\n\nLa vente se prépare ensuite sur mesure : reportage photo et film, dossier remis en main propre, visites sur rendez-vous après vérification du projet de l'acquéreur. Certaines propriétés ne sont jamais publiées : elles sont proposées de façon confidentielle, à la demande de leurs propriétaires.",
  cta: "Estimation confidentielle",
  ctaMore: "Voir nos prestations",
  services: [
    ["Vendre une propriété", "Avis de valeur confidentiel", "Visite complète, étude des ventes comparables, rapport remis en main propre", "offert"],
    ["Vendre une propriété", "Mandat de vente", "Reportage photo et film, dossier de présentation, visites accompagnées", "5 % TTC"],
    ["Vendre une propriété", "Vente confidentielle", "Sans publication : présentation à des acquéreurs identifiés uniquement", "5 % TTC"],
    ["Vendre une propriété", "Mise en scène de la propriété", "Conseil d'aménagement, mobilier et éclairage avant les prises de vue", "sur devis"],
    ["Acquérir", "Recherche sur mesure", "Cahier des charges, sélection de biens, y compris hors marché", "sans frais"],
    ["Acquérir", "Mandat de recherche", "Visites préparées, négociation et suivi jusqu'à l'acte", "3 % TTC"],
    ["Acquérir", "Accompagnement à distance", "Visites filmées, comptes rendus détaillés, coordination avec votre notaire", "inclus"],
    ["Services au propriétaire", "Location saisonnière haut de gamme", "Sélection des locataires, accueil, intendance sur place", "20 % HT"],
    ["Services au propriétaire", "Gardiennage et entretien", "Visites régulières, jardin, piscine, suivi des artisans", "sur devis"],
    ["Services au propriétaire", "Dossier de diagnostics", "Coordination des diagnostics obligatoires et des relevés de surface", "sur devis"],
  ],
  hours: [[["10:00", "18:30"]], [["10:00", "18:30"]], [["10:00", "18:30"]], [["10:00", "18:30"]], [["10:00", "18:30"]], [["10:00", "13:00"]], null],
  blocks: [
    { type: "offer", title: "Nos prestations", kicker: "Honoraires affichés", text: "Honoraires de vente à la charge du vendeur, calculés sur le prix de vente. Barème complet remis sur simple demande. Visites sur rendez-vous uniquement." },
    {
      type: "feature",
      title: "Une présentation à la mesure du lieu",
      kicker: "Mise en valeur",
      text: "Une propriété se comprend dans son ensemble : la maison, ses dépendances, son parc. Nous la faisons photographier et filmer à la bonne heure, puis réunissons plans, surfaces et diagnostics dans un dossier remis à chaque acquéreur sérieux.",
      photo: 2,
      items: [{ title: "Reportage photo et film, intérieur et extérieur" }, { title: "Plans, surfaces et diagnostics réunis en un dossier" }, { title: "Visites accompagnées, sur rendez-vous" }],
    },
    {
      type: "steps",
      title: "La vente, étape par étape",
      kicker: "Notre méthode",
      items: [
        { title: "La rencontre", text: "Une visite complète de la propriété et un échange sur votre projet : délai, discrétion souhaitée, conditions de la vente." },
        { title: "L'avis de valeur", text: "Un rapport écrit, appuyé sur les ventes comparables du secteur, remis en main propre et commenté avec vous." },
        { title: "La présentation", text: "Reportage, dossier et, selon votre choix, diffusion publique ou présentation confidentielle à des acquéreurs identifiés." },
        { title: "La signature", text: "Vérification du financement, négociation, puis suivi du dossier avec les notaires jusqu'à la remise des clés." },
      ],
    },
    { type: "gallery", title: "Propriétés présentées", items: [{ title: "Façade sur cour" }, { title: "Salon de réception" }, { title: "Salle de bain en marbre" }, { title: "Chambre sur jardin" }, { title: "Salle à manger" }, { title: "Allée et perron" }, { title: "Pavillon de piscine" }] },
    {
      type: "facts",
      title: "Notre façon de travailler",
      kicker: "En pratique",
      items: [
        { value: "Sur rendez-vous", title: "Visites accompagnées uniquement" },
        { value: "1 interlocuteur", title: "Le même conseiller du premier échange à l'acte" },
        { value: "Hors marché", title: "Présentation confidentielle possible" },
      ],
    },
    {
      type: "zone",
      title: "Notre secteur",
      kicker: "Aix-en-Provence et sa campagne",
      text: "Nous travaillons sur un territoire volontairement limité, que nous parcourons toute l'année : c'est la condition d'un avis de valeur juste.",
      items: [{ title: "Aix-en-Provence" }, { title: "Le Tholonet" }, { title: "Puyricard" }, { title: "Éguilles" }, { title: "Ventabren" }, { title: "Saint-Marc-Jaumegarde" }, { title: "Venelles" }],
    },
    {
      type: "faq",
      title: "Questions de propriétaires",
      kicker: "Avant de vendre",
      items: [
        { title: "Qu'est-ce qu'une vente confidentielle ?", text: "Le bien n'est pas publié. Il est présenté uniquement à des acquéreurs dont nous connaissons le projet et le financement, après signature d'un engagement de discrétion." },
        { title: "L'avis de valeur m'engage-t-il ?", text: "Non. Il est offert et vous laisse entièrement libre de la suite. Vous conservez le rapport écrit." },
        { title: "Comment sont choisis les visiteurs ?", text: "Chaque demande fait l'objet d'un premier échange : projet, calendrier, financement. Les visites ont lieu sur rendez-vous, toujours accompagnées par votre conseiller." },
        { title: "Pouvez-vous accompagner un acquéreur à distance ?", text: "Oui. Visites filmées, comptes rendus détaillés et coordination avec le notaire permettent d'avancer avant un déplacement sur place." },
      ],
    },
    { type: "booking", mode: "estimation", title: "Demander une estimation confidentielle", text: "Décrivez votre propriété en quelques lignes : un conseiller vous rappelle pour convenir d'une visite, en toute discrétion et sans engagement." },
  ],
  photos: [
    { id: 8143671, alt: "Grande demeure en brique derrière sa piscine et ses pelouses en terrasses", focus: "50% 45%" },
    { id: 8143698, alt: "Façade d'une demeure en brique, cour pavée et buis taillés" },
    { id: 8143678, alt: "Vaste salon clair, parquet en point de Hongrie et moulures" },
    { id: 8143674, alt: "Salle de bain en marbre blanc veiné avec baignoire encastrée" },
    { id: 8143685, alt: "Chambre lumineuse, hautes fenêtres et parquet" },
    { id: 8143700, alt: "Salle à manger claire, table ronde dressée devant deux fenêtres" },
    { id: 8143677, alt: "Allée de pierre et perron menant à la demeure, pelouses de part et d'autre" },
    { id: 8143681, alt: "Pavillon de piscine en brique au bord du bassin, sous les pins" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 6, title: "Arriver", text: "L'allée, le perron, la façade : la première impression se joue avant d'avoir franchi la porte." },
      { photo: 2, title: "Recevoir", text: "Des volumes, de la lumière, un parquet d'origine : les pièces de réception donnent le ton de la maison." },
      { photo: 7, title: "Profiter du parc", text: "Piscine, pavillon, pelouses : les extérieurs comptent autant que les murs." },
    ],
  },
};

export default trade;
