import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "electricien",
  sector: "habitat",
  name: "Électricien",
  synonyms: ["électricien", "electricien", "électricité", "dépannage électrique", "panne de courant", "tableau électrique", "mise en sécurité", "rénovation électrique", "éclairage", "borne de recharge", "interphone"],
  activity: "Électricien",
  business: { name: "Soulié Électricité", address: "8 rue des Filatiers", postalCode: "31000", city: "Toulouse", phone: "05 36 49 18 62", email: "contact@soulie-electricite.example" },
  look: { accent: "#2449c7", ink: "#0c1122", paper: "#f3f4f8", font: "archivo" },
  title: "L'électricité de votre logement, remise au net",
  tagline: "Dépannage, tableau, éclairage, rénovation complète : à {city} et alentour.",
  intro:
    "{name} dépanne, rénove et installe à {city}. Une prise qui chauffe, un tableau d'un autre âge, un appartement à refaire avant d'emménager : nous commençons par regarder l'installation, puis nous vous disons clairement ce qui presse et ce qui peut attendre.\n\nLes circuits sont repérés, le tableau étiqueté, et un schéma vous est remis en fin de chantier. En cas de panne, appelez : nous faisons les premières vérifications avec vous au téléphone avant de nous déplacer.",
  cta: "Demander un devis",
  ctaMore: "Panne : nous appeler",
  services: [
    ["Dépannage", "Recherche de panne", "Diagnostic sur place et remise en service si possible", "dès 95 €"],
    ["Dépannage", "Remplacement de disjoncteur", "Disjoncteur ou interrupteur différentiel, fourni et posé", "dès 140 €"],
    ["Dépannage", "Prise ou interrupteur", "Remplacement d'un appareillage défectueux", "dès 75 €"],
    ["Rénovation", "Tableau électrique neuf", "Dépose, protections par circuit, repérage complet", "dès 1 200 €"],
    ["Rénovation", "Mise en sécurité", "Terre, différentiels, pièces d'eau, prises vétustes", "dès 1 800 €"],
    ["Rénovation", "Rénovation complète", "Réseau refait du tableau aux prises, selon vos plans", "sur devis"],
    ["Éclairage", "Création d'un point lumineux", "Alimentation, commande et raccordement du luminaire", "dès 180 €"],
    ["Éclairage", "Spots encastrés LED", "Perçage, câblage et pose, prix par spot", "dès 65 €"],
    ["Éclairage", "Éclairage extérieur", "Terrasse, allée, jardin : câblage enterré et commande", "sur devis"],
    ["Équipements", "Borne de recharge 7,4 kW", "Ligne dédiée, protection et mise en service", "dès 1 400 €"],
    ["Équipements", "Visiophone", "Platine de rue, écran intérieur et gâche électrique", "dès 650 €"],
  ],
  hours: [[["08:00", "12:30"], ["13:30", "18:30"]], [["08:00", "12:30"], ["13:30", "18:30"]], [["08:00", "12:30"], ["13:30", "18:30"]], [["08:00", "12:30"], ["13:30", "18:30"]], [["08:00", "12:30"], ["13:30", "17:30"]], null, null],
  blocks: [
    { type: "offer", title: "Prestations", kicker: "Tarifs TTC, fourniture comprise", text: "Déplacement compris à {city}. Tout travail supplémentaire fait l'objet d'un accord avant d'être engagé." },
    {
      type: "feature",
      title: "Refaire l'électricité d'un logement ancien",
      kicker: "Rénovation",
      text: "Dans l'ancien, nous reprenons le réseau pièce par pièce : terre, protections, sections de câble, emplacement des prises selon votre façon de vivre. Les passages se font par les gaines, plinthes et faux plafonds existants chaque fois que c'est possible.",
      photo: 1,
      items: [{ title: "Chaque circuit repéré et étiqueté au tableau" }, { title: "Prises et commandes placées avec vous, sur plan" }, { title: "Saignées rebouchées, prêtes à peindre" }],
    },
    {
      type: "plans",
      title: "Trois forfaits pour commencer",
      kicker: "Prix fixés à l'avance",
      items: [
        { title: "Diagnostic", value: "120 €", text: "Visite complète de l'installation et compte rendu écrit.", points: ["Tableau et protections", "Prises et mise à la terre", "Liste des travaux utiles"] },
        { title: "Tableau neuf", value: "dès 1 200 €", text: "Remplacement du tableau, pose des différentiels, repérage des circuits.", points: ["Dépose de l'ancien tableau", "Une protection par circuit", "Schéma remis en fin de pose"] },
        { title: "Mise en sécurité", value: "dès 1 800 €", text: "Les points indispensables d'un logement ancien, traités en priorité.", points: ["Mise à la terre", "Pièces d'eau", "Prises vétustes remplacées"] },
      ],
    },
    {
      type: "steps",
      title: "Le déroulé d'un chantier",
      kicker: "Quatre étapes",
      items: [
        { title: "Visite et relevé", text: "Nous ouvrons le tableau, testons les circuits et notons vos besoins pièce par pièce." },
        { title: "Devis détaillé", text: "Chaque ligne correspond à un ouvrage : vous voyez ce qui est prévu, avec quel matériel et à quel prix." },
        { title: "Travaux", text: "Le courant est coupé par zones pour que le logement reste habitable. Le chantier est nettoyé chaque soir." },
        { title: "Essais et remise", text: "Tous les circuits sont testés devant vous, puis nous vous remettons le schéma de l'installation." },
      ],
    },
    {
      type: "zone",
      title: "Secteur d'intervention",
      text: "Nous intervenons à {city} et dans les communes de l'agglomération. Pour un chantier plus éloigné, parlons-en au téléphone.",
      items: [{ title: "Blagnac" }, { title: "Colomiers" }, { title: "Tournefeuille" }, { title: "Balma" }, { title: "L'Union" }, { title: "Ramonville-Saint-Agne" }, { title: "Saint-Orens-de-Gameville" }, { title: "Muret" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Plus de courant : qui appeler ?", text: "Appelez-nous directement : une panne ne passe pas par le formulaire. Au téléphone, nous vérifions avec vous le disjoncteur général, puis nous fixons un passage si le courant ne revient pas." },
        { title: "Faut-il refaire toute l'installation ?", text: "Pas toujours. Le diagnostic distingue ce qui présente un risque de ce qui peut attendre : vous décidez ensuite, devis en main, de tout traiter ou seulement les priorités." },
        { title: "Les travaux abîment-ils les murs ?", text: "Le moins possible : nous passons d'abord par les gaines, les plinthes et les faux plafonds. Les saignées indispensables sont rebouchées et laissées prêtes à peindre." },
        { title: "Posez-vous des bornes de recharge ?", text: "Oui, en maison comme en copropriété. Nous vérifions d'abord la puissance de votre abonnement et la distance au tableau ; le devis précise ensuite la borne et le passage du câble." },
      ],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Décrivez votre logement et vos besoins : nous vous rappelons pour fixer une visite. Pour une panne en cours, appelez-nous directement." },
  ],
  photos: [
    { id: 5691583, alt: "Deux mécanismes de prise en cours de pose sur un mur blanc", focus: "50% 50%" },
    { id: 5691590, alt: "Raccordement d'une rangée de prises à la pince, mur anthracite", focus: "50% 45%" },
    { id: 33326580, alt: "Cuisine éclairée par des suspensions et des spots encastrés" },
    { id: 5691494, alt: "Commande en attente de finition dans une pièce en rénovation", focus: "70% 50%" },
    { id: 40493741, alt: "Suspension allumée diffusant une lumière chaude" },
    { id: 6412540, alt: "Pince coupante sur un fil électrique bleu" },
    { id: 5691599, alt: "Prises alignées au niveau laser sur un mur clair" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 3, title: "Tirer les lignes", text: "Les circuits sont tracés avant le premier percement : chaque prise a sa place et sa protection." },
      { photo: 5, title: "Raccorder", text: "Câbles à la bonne section, connexions serrées, conducteurs repérés un à un jusqu'au tableau." },
      { photo: 2, title: "Éclairer", text: "Spots, suspensions, commandes : la lumière se règle pièce par pièce, selon vos usages." },
    ],
  },
};

export default trade;
