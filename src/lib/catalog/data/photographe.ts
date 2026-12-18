import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "photographe",
  sector: "creatifs",
  name: "Photographe",
  synonyms: ["photographe", "photographe de mariage", "photographe portrait", "photo d'entreprise", "portrait corporate", "séance photo", "shooting photo", "studio photo", "photographe famille", "reportage photo"],
  activity: "Photographe : portraits, mariages, entreprises",
  business: { name: "Atelier Kerven", address: "8 rue Saint-Melaine", postalCode: "35000", city: "Rennes", phone: "02 61 91 27 08", email: "bonjour@atelier-kerven.example" },
  look: { accent: "#a5532b", ink: "#17110d", paper: "#f6f0e7", font: "bodoni" },
  title: "Des images qui vous ressemblent, à {city}",
  tagline: "Portraits, mariages et reportages d'entreprise, en lumière naturelle.",
  intro:
    "{name} photographie les gens tels qu'ils sont : un regard, un fou rire, une main qui se pose. Portraits au studio ou chez vous, mariages suivis des préparatifs à la soirée, reportages pour les entreprises de {city} et des environs.\n\nChaque commande commence par un échange : ce que vous attendez, l'usage des images, le lieu, la lumière. Vous recevez ensuite une galerie privée en ligne, des fichiers retouchés un à un et, si vous le souhaitez, des tirages sur papier d'art.",
  cta: "Demander un devis",
  ctaMore: "Voir les formules",
  services: [
    ["Portraits", "Portrait individuel", "Une heure au studio, dix images retouchées", "180 €"],
    ["Portraits", "Séance famille", "À domicile ou en extérieur, vingt images retouchées", "260 €"],
    ["Portraits", "Grossesse ou naissance", "Chez vous, à votre rythme, quinze images retouchées", "240 €"],
    ["Mariages", "Séance d'engagement", "Une heure à deux, quelques mois avant le mariage", "220 €"],
    ["Mariages", "Reportage cérémonie", "De la mairie au vin d'honneur, quatre heures de présence", "dès 950 €"],
    ["Mariages", "Reportage journée complète", "Des préparatifs à l'ouverture du bal", "dès 1 850 €"],
    ["Entreprises", "Portraits d'équipe", "Sur site, fond studio ou décor de vos locaux", "dès 390 €"],
    ["Entreprises", "Reportage d'entreprise", "Demi-journée : locaux, gestes du métier, événement", "dès 650 €"],
    ["Entreprises", "Photos de produits", "Fond uni ou mise en scène, par série de dix", "dès 290 €"],
    ["Tirages et albums", "Tirage d'art encadré", "Papier baryté, cadre en chêne, 40 × 50 cm", "dès 140 €"],
    ["Tirages et albums", "Album photo", "Trente pages, couverture en lin, papier mat", "dès 320 €"],
  ],
  hours: [null, [["09:30", "18:30"]], [["09:30", "18:30"]], [["09:30", "18:30"]], [["09:30", "18:30"]], [["10:00", "17:00"]], null],
  blocks: [
    { type: "offer", title: "Les prestations", kicker: "Tarifs 2026", text: "Prix TTC, retouches et galerie privée comprises. Déplacement inclus dans un rayon de 30 km." },
    {
      type: "feature",
      title: "Le reportage de mariage",
      kicker: "Sur le vif",
      text: "Pas de mise en scène, pas de liste de poses imposées : la journée est suivie comme elle se déroule, des préparatifs dans la chambre aux dernières danses. Les portraits de couple se font en vingt minutes, à l'heure où la lumière est la plus douce.",
      photo: 2,
      items: [{ title: "Un repérage du lieu avant le jour J" }, { title: "Deux boîtiers, aucun flash pendant la cérémonie" }, { title: "Vingt images livrées dans la semaine" }],
    },
    {
      type: "plans",
      title: "Les formules mariage",
      kicker: "Trois façons de raconter la journée",
      items: [
        { title: "Cérémonie", value: "950 €", text: "Quatre heures de présence, de la mairie au vin d'honneur.", points: ["300 images retouchées", "Galerie privée en ligne", "Fichiers haute définition"] },
        { title: "Journée", value: "1 850 €", text: "Dix heures, des préparatifs à l'ouverture du bal.", points: ["500 images retouchées", "Séance couple en fin de journée", "Galerie privée en ligne", "Coffret de 30 tirages"] },
        { title: "Week-end", value: "2 600 €", text: "Le dîner de la veille, le jour J et le brunch du lendemain.", points: ["600 images retouchées", "Séance d'engagement comprise", "Album en lin de 30 pages"] },
      ],
    },
    {
      type: "steps",
      title: "Comment se passe une séance",
      kicker: "En quatre temps",
      items: [
        { title: "Le premier échange", text: "Par téléphone ou au studio : vos envies, le lieu, l'usage des images. Le devis détaillé suit sous 48 heures." },
        { title: "La préparation", text: "Repérage, choix de l'heure pour la lumière, conseils sur les tenues. Pour un mariage, le planning photo est établi avec vous." },
        { title: "La prise de vue", text: "Peu de poses, beaucoup de mouvement : on marche, on parle, et les images se font presque sans y penser." },
        { title: "La livraison", text: "Les images sont triées, retouchées une à une puis déposées dans une galerie privée, à télécharger et à partager." },
      ],
    },
    {
      type: "gallery",
      title: "Portfolio",
      items: [{ title: "Sur le vif" }, { title: "Les préparatifs" }, { title: "La cérémonie" }, { title: "Portrait en lumière naturelle" }, { title: "Portrait d'entreprise" }, { title: "L'heure dorée" }, { title: "Le boîtier" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Combien de photos recevons-nous ?", text: "Dix à vingt images pour un portrait, 300 à 600 pour un mariage selon la formule. Toutes sont triées et retouchées une à une." },
        { title: "Sous quel délai sont livrées les images ?", text: "Dix jours pour un portrait, six semaines pour un mariage. Une première sélection de vingt images vous parvient dans la semaine qui suit." },
        { title: "Vous déplacez-vous hors de {city} ?", text: "Oui, partout en France. Le déplacement est compris dans un rayon de 30 km ; au-delà, il figure au kilomètre sur le devis." },
        { title: "Une entreprise peut-elle utiliser les photos librement ?", text: "Le devis précise les supports et la durée d'utilisation prévus : site, réseaux sociaux, presse, affichage. Il s'adapte si vos besoins évoluent." },
      ],
    },
    { type: "booking", mode: "devis", title: "Parlons de votre projet", text: "Date, lieu, nombre de personnes, usage des images : quelques lignes suffisent pour recevoir un devis détaillé sous 48 heures." },
  ],
  photos: [
    { id: 3361200, alt: "Mariés enlacés dans un champ au coucher du soleil", focus: "45% 40%" },
    { id: 33072063, alt: "Le photographe vérifie une image au dos de son boîtier", focus: "62% 45%" },
    { id: 38921394, alt: "Mariée devant une fenêtre pendant les préparatifs", focus: "78% 55%" },
    { id: 3637863, alt: "Cérémonie de mariage sous une charpente en bois", focus: "50% 65%" },
    { id: 33867528, alt: "Portrait d'une femme assise, en lumière naturelle", focus: "50% 30%" },
    { id: 8111827, alt: "Portrait professionnel d'une femme dans son bureau", focus: "50% 30%" },
    { id: 13305418, alt: "Mariés main dans la main dans la lumière du soir", focus: "50% 75%" },
    { id: 17119392, alt: "Appareil photo argentique posé sur une table en bois" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 2, title: "Les préparatifs", text: "Une chambre, une fenêtre, quelques minutes de calme avant que tout commence." },
      { photo: 3, title: "La cérémonie", text: "Sans flash et sans bruit : le photographe se fait oublier pour ne rien manquer." },
      { photo: 1, title: "Le regard", text: "Chaque image est vérifiée sur le moment, puis triée et retouchée une à une." },
    ],
  },
};

export default trade;
