import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "boutique-de-mode",
  sector: "boutiques",
  name: "Boutique de mode",
  synonyms: ["boutique de mode", "prêt-à-porter", "pret a porter", "vêtements", "boutique de vêtements", "concept store", "mode femme", "créateurs", "magasin de vêtements", "dressing", "boutique indépendante"],
  activity: "Boutique de prêt-à-porter",
  business: { name: "Lisière", address: "42 rue Sainte", postalCode: "13001", city: "Marseille", phone: "04 65 71 42 13", email: "bonjour@lisiere-boutique.example" },
  look: { accent: "#3f5873", ink: "#13171b", paper: "#f3f0ea", font: "grotesk" },
  title: "Le vestiaire indépendant de {city}",
  tagline: "Des pièces bien coupées, produites en petites séries.",
  intro:
    "{name} défend un vestiaire qui dure : trenchs en gabardine de coton, chemises en popeline, mailles en laine mérinos, tous produits en petites séries par des ateliers que nous connaissons. Peu de pièces sur les portants, mais chacune a sa raison d'être.\n\nPassez essayer à {city} : on prend le temps de trouver la bonne taille et la bonne longueur, et la retouche fait le reste. Une pièce vous plaît en ligne ? Réservez-la, elle vous attend 48 heures en boutique.",
  cta: "Réserver une pièce",
  ctaMore: "Voir la collection",
  services: [
    ["Manteaux & vestes", "Trench en gabardine de coton", "Coupe ample, ceinture à nouer, doublure rayée", "285 €"],
    ["Manteaux & vestes", "Veste de travail en toile", "Trois poches plaquées, coton épais lavé", "165 €"],
    ["Manteaux & vestes", "Manteau en laine recyclée", "Épaule tombante, se porte ouvert ou croisé", "320 €"],
    ["Chemises & mailles", "Chemise en popeline", "Col classique ou officier, boutons en nacre", "110 €"],
    ["Chemises & mailles", "Pull en laine mérinos", "Maille fine, col rond, quatre coloris", "135 €"],
    ["Chemises & mailles", "Tee-shirt en coton épais", "Jersey 220 g, col bord-côte", "45 €"],
    ["Pantalons & robes", "Pantalon à pinces", "Taille haute, jambe droite, laine froide", "150 €"],
    ["Pantalons & robes", "Robe chemise en lin", "Ceinturée, longueur mi-mollet", "175 €"],
    ["Pantalons & robes", "Jean brut droit", "Toile de 13 oz, ourlet offert", "140 €"],
    ["Accessoires", "Bottines en cuir", "Cuir pleine fleur, semelle cousue", "210 €"],
    ["Accessoires", "Foulard en coton imprimé", "Motif dessiné pour la saison, bords roulottés", "55 €"],
    ["Accessoires", "Ceinture en cuir", "Tannage végétal, boucle en laiton", "70 €"],
  ],
  hours: [[["14:00", "19:00"]], [["10:30", "19:00"]], [["10:30", "19:00"]], [["10:30", "19:00"]], [["10:30", "19:00"]], [["10:30", "19:00"]], null],
  blocks: [
    { type: "offer", title: "La collection", kicker: "Automne-hiver", text: "Petites séries : certaines tailles partent vite. Ourlets et retouches simples offerts sur les pièces achetées en boutique." },
    {
      type: "feature",
      title: "Le trench en gabardine",
      kicker: "La pièce de la saison",
      text: "Une gabardine de coton serrée, des épaules souples, une ceinture à nouer plutôt qu'à boucler. Il se porte sur une maille en hiver, sur une chemise au printemps, et se patine avec les années.",
      photo: 2,
      items: [{ title: "Gabardine de coton déperlante" }, { title: "Confection en petite série" }, { title: "Du 34 au 46, longueur ajustée sur place" }],
    },
    { type: "gallery", title: "En boutique", items: [{ title: "Les portants" }, { title: "Le trench" }, { title: "Le conseil" }, { title: "Le tombé d'une manche" }, { title: "La ceinture à nouer" }, { title: "Les bottines" }, { title: "Prêt à emporter" }] },
    {
      type: "steps",
      title: "Réserver, essayer, repartir",
      kicker: "Sans engagement",
      items: [
        { title: "Choisissez en ligne", text: "Repérez une pièce, indiquez votre taille habituelle et le jour de votre passage." },
        { title: "Nous la mettons de côté", text: "Elle vous attend 48 heures en cabine, avec la taille au-dessus et celle en dessous." },
        { title: "Essayez sur place", text: "Vous prenez le temps de comparer ; vous ne réglez que ce que vous gardez." },
        { title: "Retouche si besoin", text: "Ourlet, manche, taille : la pièce est ajustée et prête sous cinq jours." },
      ],
    },
    { type: "facts", items: [{ value: "48 h", title: "de mise de côté gratuite" }, { value: "34 → 46", title: "tailles en rayon" }, { value: "14 jours", title: "pour échanger une pièce" }] },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Puis-je échanger ou retourner une pièce ?", text: "Oui, sous 14 jours, pour une pièce non portée et accompagnée de son ticket : échange ou bon d'achat, au choix." },
        { title: "Faites-vous les retouches ?", text: "Les ourlets et les retouches simples sont offerts. Les reprises plus importantes sont confiées à notre retoucheuse, sur devis." },
        { title: "Les pièces sont-elles réassorties ?", text: "Rarement : chaque modèle est produit en petite série. Si votre taille manque, nous vous prévenons en cas de retour en rayon." },
        { title: "Proposez-vous des cartes cadeaux ?", text: "Oui, du montant de votre choix, valables un an en boutique." },
      ],
    },
    { type: "booking", mode: "commande", title: "Réserver une pièce", text: "Indiquez la pièce et votre taille : nous la mettons de côté 48 heures et vous confirmons sa disponibilité par téléphone." },
  ],
  photos: [
    { id: 5418897, alt: "La boutique : portants, table de présentation et cheminée ancienne", focus: "50% 50%" },
    { id: 5418890, alt: "Chemises et trenchs alignés sur un portant" },
    { id: 5424909, alt: "Trench beige en gabardine suspendu à un cintre", focus: "50% 45%" },
    { id: 5418899, alt: "Conseil en boutique autour d'une chemise claire" },
    { id: 5424908, alt: "Détail d'une manche froncée sur un portant" },
    { id: 5424926, alt: "Ceinture nouée à la taille d'une robe en coton" },
    { id: 5424911, alt: "Bottines en cuir noir posées au pied d'un portant" },
    { id: 5424936, alt: "Sacs en papier kraft prêts à emporter" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 1, title: "Les portants", text: "Peu de pièces, classées par matière et par couleur, pour tout voir d'un regard." },
      { photo: 3, title: "Le conseil", text: "On essaie, on compare deux tailles, on ajuste une longueur : rien ne presse." },
      { photo: 2, title: "La pièce", text: "Un trench en gabardine, coupé pour durer et se patiner avec les saisons." },
      { photo: 7, title: "Le départ", text: "Pliée dans du papier de soie, votre pièce repart dans un sac en kraft." },
    ],
  },
};

export default trade;
