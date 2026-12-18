import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "plombier",
  sector: "habitat",
  name: "Plombier",
  synonyms: ["plombier", "plomberie", "plombier chauffagiste", "chauffagiste", "dépannage plomberie", "fuite d'eau", "débouchage", "chauffe-eau", "salle de bain", "sanitaire", "robinetterie"],
  activity: "Plombier chauffagiste",
  business: { name: "Carlier Plomberie", address: "27 rue de Gand", postalCode: "59800", city: "Lille", phone: "03 53 01 27 40", email: "contact@carlier-plomberie.example" },
  look: { accent: "#12707f", ink: "#0b1719", paper: "#eff4f4", font: "grotesk" },
  title: "Plomberie et salles de bain à {city}",
  tagline: "Dépannage, chauffe-eau, salle de bain : le tarif est annoncé avant d'intervenir.",
  intro:
    "Une fuite sous l'évier, un chauffe-eau à remplacer, une salle de bain à refaire : {name} intervient à {city} et dans les communes voisines, avec le même soin pour un joint que pour un chantier complet. Le tarif est annoncé avant d'intervenir, et le matériel posé est celui du devis.\n\nPour une urgence, le plus simple reste le téléphone : nous répondons du lundi au samedi et vous donnons un créneau. Pour un projet, décrivez-le en quelques lignes : nous passons voir les lieux avant de chiffrer.",
  cta: "Demander un devis",
  ctaMore: "Urgence : nous appeler",
  services: [
    ["Dépannage", "Recherche et réparation de fuite", "Localisation, réparation et remise en eau", "dès 120 €"],
    ["Dépannage", "Débouchage de canalisation", "Évier, douche, WC : furet ou haute pression", "dès 110 €"],
    ["Dépannage", "Remplacement de robinetterie", "Dépose, pose et joints, hors fourniture", "dès 95 €"],
    ["Équipements", "Chauffe-eau électrique 200 L", "Fourni, posé, ancien appareil évacué", "dès 890 €"],
    ["Équipements", "WC suspendu", "Bâti-support, cuvette et habillage prêt à carreler", "dès 780 €"],
    ["Salle de bain", "Douche à l'italienne", "Receveur à carreler, étanchéité, paroi et robinetterie", "dès 3 900 €"],
    ["Salle de bain", "Baignoire remplacée par une douche", "Dépose, reprise des évacuations, receveur extra-plat", "dès 2 900 €"],
    ["Salle de bain", "Salle de bain complète", "De la dépose à la mise en eau, carrelage compris", "sur devis"],
    ["Chauffage", "Entretien annuel de chaudière gaz", "Nettoyage, réglages et contrôle de combustion", "129 €"],
    ["Chauffage", "Remplacement de radiateur", "Vidange partielle, pose, purge et équilibrage", "dès 350 €"],
  ],
  hours: [[["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["08:00", "12:00"], ["13:30", "18:00"]], [["09:00", "12:30"]], null],
  blocks: [
    { type: "offer", title: "Prestations et tarifs", kicker: "Prix annoncés avant d'intervenir", text: "Tarifs TTC, déplacement compris à {city}. Hors fourniture lorsque c'est précisé." },
    {
      type: "feature",
      title: "La salle de bain, de la dépose à la mise en eau",
      kicker: "Chantier complet",
      text: "Évacuations reprises, étanchéité sous carrelage, robinetterie réglée : nous menons la salle de bain de bout en bout, avec le carreleur et l'électricien que nous coordonnons. Vous gardez un seul interlocuteur et un seul devis.",
      photo: 2,
      items: [{ title: "Réseaux refaits avant de refermer les murs" }, { title: "Étanchéité contrôlée avant la pose du carrelage" }, { title: "Mise en eau faite en votre présence" }],
    },
    {
      type: "steps",
      title: "Comment se passe une intervention",
      kicker: "Du premier appel à la remise en eau",
      items: [
        { title: "Vous décrivez le problème", text: "Par téléphone pour une urgence, par le formulaire pour un projet. Une photo suffit souvent à préparer le bon matériel." },
        { title: "Le tarif est annoncé", text: "Forfait pour un dépannage courant, devis écrit après visite pour une installation ou une salle de bain." },
        { title: "Nous intervenons", text: "Sols protégés, eau coupée le moins longtemps possible, pièces remplacées laissées à votre disposition." },
        { title: "Contrôle et remise en eau", text: "Essai sous pression, vérification des joints, puis nous vous montrons ce qui a été fait avant de partir." },
      ],
    },
    { type: "facts", items: [{ value: "48 h", title: "pour recevoir votre devis" }, { value: "Lun → Sam", title: "dépannage par téléphone" }, { value: "25 km", title: "rayon d'intervention" }] },
    { type: "gallery", title: "Chantiers récents", items: [{ title: "Robinetterie cuivre" }, { title: "Baignoire îlot" }, { title: "Douche à l'italienne" }, { title: "Raccord de radiateur" }, { title: "Salle d'eau complète" }, { title: "Bain et douche" }] },
    {
      type: "zone",
      title: "Secteur d'intervention",
      text: "Nous nous déplaçons à {city} et dans les communes voisines. Au-delà, appelez-nous : selon le chantier, c'est souvent possible.",
      items: [{ title: "Lambersart" }, { title: "La Madeleine" }, { title: "Marcq-en-Barœul" }, { title: "Villeneuve-d'Ascq" }, { title: "Wasquehal" }, { title: "Loos" }, { title: "Roubaix" }, { title: "Tourcoing" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "J'ai une fuite : que faire ?", text: "Coupez l'eau au robinet d'arrêt général, puis appelez-nous : les urgences se traitent par téléphone, pas par le formulaire. Nous vous indiquons tout de suite le premier créneau disponible." },
        { title: "Le devis est-il payant ?", text: "Non. Pour un dépannage, le tarif est annoncé avant le déplacement. Pour un chantier, nous passons voir les lieux et le devis détaillé vous parvient sous 48 heures." },
        { title: "Fournissez-vous le matériel ?", text: "Oui : robinetterie, sanitaires et chauffe-eau peuvent être fournis. Si vous achetez vos équipements, nous vérifions avant la pose qu'ils conviennent à votre installation." },
        { title: "Combien de temps dure une salle de bain ?", text: "Comptez deux à trois semaines pour une rénovation complète, dépose et carrelage compris. Le calendrier figure au devis et vous êtes prévenu à chaque étape." },
      ],
    },
    { type: "booking", mode: "devis", title: "Demander un devis", text: "Décrivez votre projet ou votre panne : nous vous rappelons pour convenir d'un passage. Pour une fuite en cours, appelez-nous directement." },
  ],
  photos: [
    { id: 6419128, alt: "Mains du plombier serrant un raccord sur une canalisation", focus: "40% 45%" },
    { id: 36650049, alt: "Mitigeur en cuivre fixé sur un mur de pierre sombre", focus: "50% 50%" },
    { id: 16249148, alt: "Baignoire îlot et mitigeur noir sur pied, murs en marbre", focus: "60% 60%" },
    { id: 36777906, alt: "Douche à l'italienne en marbre, robinetterie noire" },
    { id: 29226620, alt: "Raccord de radiateur serré à la main, gants de travail" },
    { id: 6585765, alt: "Salle d'eau avec douche vitrée, vasque et sèche-serviettes" },
    { id: 15369789, alt: "Salle de bain lumineuse avec baignoire et douche vitrée" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 4, title: "Raccorder", text: "Chaque raccord est serré, testé sous pression, puis vérifié une seconde fois avant de refermer." },
      { photo: 3, title: "Étancher", text: "Sous le carrelage, l'étanchéité fait la durée d'une douche : elle est contrôlée avant la pose." },
      { photo: 1, title: "Finir", text: "Robinetterie alignée, joints nets, débit réglé : le chantier se juge aux derniers gestes." },
    ],
  },
};

export default trade;
