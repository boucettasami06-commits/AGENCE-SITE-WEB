import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "gite",
  sector: "hebergement",
  name: "Gîte",
  synonyms: ["gîte", "gite", "gîte rural", "chalet", "location de chalet", "gîte de groupe", "gîte de montagne", "maison de vacances", "meublé de tourisme", "location à la semaine", "hébergement"],
  activity: "Gîte de montagne",
  business: { name: "La Combe aux Mélèzes", address: "1240 route de la Côte", postalCode: "74450", city: "Le Grand-Bornand", phone: "04 65 71 58 12", email: "sejour@combe-aux-melezes.example" },
  look: { accent: "#9c3b2a", ink: "#1b130d", paper: "#f5eee2", font: "dmserif" },
  title: "Un chalet d'alpage pour huit, au-dessus de {city}",
  tagline: "Quatre chambres, une cheminée et les alpages pour seul vis-à-vis.",
  intro:
    "{name} est un ancien chalet d'alpage tout en bois, posé dans un pré au-dessus de {city}. On y vient à huit, en famille ou entre amis : quatre chambres, une grande table, un salon autour de la cheminée et une véranda qui regarde la vallée.\n\nLe chalet se loue en entier, à la semaine ou pour un long week-end. Le bois est rentré, les lits sont faits à votre arrivée et les sentiers partent de la porte : l'été vers les alpages, l'hiver vers les pistes, à dix minutes en voiture.",
  cta: "Voir les disponibilités",
  ctaMore: "Voir les tarifs",
  services: [
    ["La location", "Semaine d'hiver", "Vacances scolaires, du samedi au samedi", "2 450 €"],
    ["La location", "Semaine d'été", "Juillet et août, du samedi au samedi", "1 950 €"],
    ["La location", "Semaine hors saison", "Juin, septembre, janvier et mars hors vacances", "1 650 €"],
    ["La location", "Long week-end", "Deux nuits hors vacances, du vendredi au dimanche", "620 €"],
    ["Compris", "Linge de lit et de toilette", "Lits faits à l'arrivée, serviettes pour huit", "inclus"],
    ["Compris", "Bois de chauffage", "Deux stères rentrés près de la cheminée, allume-feu fourni", "inclus"],
    ["En option", "Ménage de fin de séjour", "Le chalet se rend rangé, nous faisons le reste", "120 €"],
    ["En option", "Panier d'accueil savoyard", "Reblochon fermier, charcuterie, pain et vin du premier soir", "48 €"],
    ["En option", "Raquettes à neige", "La paire pour la semaine, à retirer au chalet", "25 €"],
    ["En option", "Lit et chaise bébé", "Installés avant votre arrivée, sur demande", "offert"],
  ],
  hours: [[["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["09:00", "19:00"]], [["10:00", "12:00"]]],
  blocks: [
    {
      type: "feature",
      title: "La pièce à vivre",
      kicker: "Le cœur du chalet",
      text: "Murs de bois blond, cheminée centrale et canapés profonds : le soleil traverse la pièce en fin d'après-midi, à l'heure où l'on rentre de balade. La table voisine reçoit huit convives sans se serrer.",
      photo: 1,
      items: [{ title: "Cheminée ouverte, bois fourni" }, { title: "Table pour huit" }, { title: "Cuisine équipée attenante" }],
    },
    { type: "facts", items: [{ value: "8", title: "personnes, quatre chambres" }, { value: "Samedi", title: "arrivée 17 h, départ 10 h" }, { value: "10 min", title: "des pistes en voiture" }] },
    {
      type: "plans",
      title: "Trois façons de venir",
      kicker: "Le chalet en entier",
      items: [
        { title: "Long week-end", value: "620 €", text: "Deux nuits hors vacances scolaires, du vendredi soir au dimanche.", points: ["Arrivée vendredi dès 17 h", "Départ dimanche à 17 h", "Linge compris"] },
        { title: "Semaine d'été", value: "1 950 €", text: "Du samedi au samedi, en juillet et en août.", points: ["Sept nuits", "Sentiers au départ du chalet", "Véranda sur la vallée"] },
        { title: "Semaine d'hiver", value: "2 450 €", text: "Vacances scolaires, du samedi au samedi, pistes à dix minutes.", points: ["Sept nuits", "Local à skis chauffé", "Bois de chauffage compris", "Navette à 400 m"] },
      ],
    },
    { type: "offer", title: "Tarifs de location", kicker: "Selon la saison", text: "Taxe de séjour en sus. Caution de 800 € non encaissée, rendue après l'état des lieux." },
    {
      type: "zone",
      title: "Autour du chalet",
      text: "Le chalet est au calme, mais rien n'est loin : commerces, pistes, marchés et fromageries se rejoignent en quelques minutes de voiture.",
      items: [{ title: "La Clusaz" }, { title: "Saint-Jean-de-Sixt" }, { title: "Thônes" }, { title: "Entremont" }, { title: "Manigod" }, { title: "Les Villards-sur-Thônes" }],
    },
    {
      type: "gallery",
      title: "Dedans, dehors",
      items: [{ title: "Le salon et sa cheminée" }, { title: "La grande table" }, { title: "Une chambre sous le toit" }, { title: "Le lustre en fer forgé" }, { title: "Le coin du feu" }, { title: "La véranda" }, { title: "La vallée en été" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Les draps et les serviettes sont-ils fournis ?", text: "Oui. Les lits sont faits à votre arrivée et chaque voyageur dispose d'un jeu de serviettes. Le ménage de fin de séjour est en option." },
        { title: "Faut-il un équipement d'hiver pour monter ?", text: "De novembre à mars, pneus hiver ou chaînes sont obligatoires. La route est déneigée chaque matin et deux places sont dégagées devant le chalet." },
        { title: "Les animaux sont-ils acceptés ?", text: "Un chien est accepté, sans supplément, à condition de ne pas monter dans les chambres." },
        { title: "Comment se passe la réservation ?", text: "Un acompte de 30 % bloque vos dates, le solde est réglé un mois avant l'arrivée. Annulation sans frais jusqu'à soixante jours avant." },
      ],
    },
    { type: "booking", mode: "sejour", title: "Demander vos dates", text: "Indiquez vos dates et le nombre de voyageurs : nous confirmons la disponibilité et le tarif sous vingt-quatre heures." },
  ],
  photos: [
    { id: 32058696, alt: "Le chalet et son mazot dans un pré d'alpage, au pied des mélèzes", focus: "55% 60%" },
    { id: 9890644, alt: "Salon tout en bois autour de la cheminée, traversé par le soleil", focus: "45% 50%" },
    { id: 9890643, alt: "Grande table de la salle à manger près des fenêtres" },
    { id: 9890650, alt: "Lit sous la pente du toit, couvre-lit en patchwork", focus: "45% 55%" },
    { id: 9890647, alt: "Lustre en fer forgé sur un lambris de bois" },
    { id: 9890649, alt: "La cheminée et la table basse dans la lumière du soir" },
    { id: 9890646, alt: "Fauteuils en rotin dans la véranda, face à la vallée" },
    { id: 37985020, alt: "Chalet isolé au milieu d'un versant d'alpage en été" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 1, title: "Le salon", text: "On pose les sacs, on allume le feu : le soleil de fin de journée fait le reste." },
      { photo: 2, title: "La table", text: "Huit chaises, une nappe brodée et les fenêtres sur le pré : les repas durent." },
      { photo: 3, title: "La chambre", text: "Sous la pente du toit, un lit de bois et un couvre-lit en patchwork." },
    ],
  },
};

export default trade;
