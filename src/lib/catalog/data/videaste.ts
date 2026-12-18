import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "videaste",
  sector: "creatifs",
  name: "Vidéaste",
  synonyms: ["vidéaste", "videaste", "vidéo", "film d'entreprise", "film de mariage", "captation", "aftermovie", "montage vidéo", "réalisateur", "production audiovisuelle", "drone", "clip"],
  activity: "Vidéaste",
  business: { name: "Les Films du Beffroi", address: "27 rue de Gand", postalCode: "59800", city: "Lille", phone: "03 53 01 44 27", email: "contact@films-du-beffroi.example" },
  look: { accent: "#c23a2e", ink: "#0c1114", paper: "#eff1f0", font: "syne" },
  title: "Des films qu'on regarde jusqu'au bout",
  tagline: "Films d'entreprise, mariages et captations : écriture, tournage, montage.",
  intro:
    "{name} écrit, tourne et monte des films courts pour les entreprises, les mariés et les organisateurs d'événements de {city}. Une caméra cinéma, une prise de son soignée, une lumière posée : chaque plan est pensé pour servir ce que vous avez à dire.\n\nUn seul interlocuteur suit votre projet du premier rendez-vous à la livraison. Vous validez le scénario avant le tournage, puis le montage en deux allers-retours, et vous recevez des fichiers prêts pour le site, les réseaux sociaux ou l'écran de la salle.",
  cta: "Parler de votre film",
  ctaMore: "Voir les prestations",
  services: [
    ["Entreprises", "Interview filmée", "Deux caméras, lumière et son, demi-journée sur site", "dès 890 €"],
    ["Entreprises", "Film de présentation", "Une journée de tournage, montage de deux minutes", "dès 1 900 €"],
    ["Entreprises", "Capsules pour les réseaux", "Cinq vidéos verticales de trente secondes", "dès 1 200 €"],
    ["Mariages", "Film de mariage", "Journée complète, film de cinq minutes", "dès 1 950 €"],
    ["Mariages", "Film long", "Cérémonie et discours montés en vingt minutes", "+ 600 €"],
    ["Événements", "Captation de conférence", "Plusieurs caméras, son repris en régie", "dès 1 400 €"],
    ["Événements", "Aftermovie", "Votre événement résumé en quatre-vingt-dix secondes", "dès 1 100 €"],
    ["Événements", "Diffusion en direct", "Régie, habillage, envoi sur la plateforme choisie", "sur devis"],
    ["Options", "Prises de vue par drone", "Vues aériennes, demandes d'autorisation comprises", "350 €"],
    ["Options", "Voix off", "Écriture du texte et enregistrement par un comédien", "dès 280 €"],
    ["Options", "Sous-titrage", "Français ou anglais, incrusté ou en fichier séparé", "dès 90 €"],
  ],
  hours: [[["09:00", "18:30"]], [["09:00", "18:30"]], [["09:00", "18:30"]], [["09:00", "18:30"]], [["09:00", "18:30"]], null, null],
  blocks: [
    { type: "offer", title: "Les prestations", kicker: "Du brief à la livraison", text: "Prix TTC. Musique sous licence et deux allers-retours de montage compris dans chaque film." },
    {
      type: "feature",
      title: "L'étalonnage",
      kicker: "En post-production",
      text: "Le montage se termine devant l'écran de référence : couleurs, contrastes et teintes de peau sont ajustés plan par plan, pour que le film garde la même tenue de la première à la dernière image. Vous pouvez assister à la séance.",
      photo: 2,
      items: [{ title: "Écran de référence calibré" }, { title: "Mixage des voix, de la musique et des ambiances" }, { title: "Exports pour le web, les réseaux et la salle" }],
    },
    {
      type: "steps",
      title: "De l'idée au film",
      kicker: "Quatre étapes",
      items: [
        { title: "Le brief", text: "Une heure pour comprendre à qui s'adresse le film, où il sera vu et ce qu'il doit faire retenir." },
        { title: "L'écriture", text: "Vous recevez une note d'intention, un déroulé plan par plan et la liste des personnes à filmer. Rien ne se tourne avant votre accord." },
        { title: "Le tournage", text: "Lumière et son sont installés avant l'arrivée des intervenants. Chacun est guidé, les prises sont refaites sans pression." },
        { title: "Le montage", text: "Une première version sous dix jours, deux allers-retours de corrections, puis l'étalonnage, le mixage et les exports." },
      ],
    },
    {
      type: "plans",
      title: "Trois formats",
      kicker: "Pour les entreprises",
      items: [
        { title: "Essentiel", value: "890 €", text: "Une interview ou un portrait filmé, tourné en une demi-journée.", points: ["Deux caméras", "Film de 90 secondes", "Sous-titres français"] },
        { title: "Signature", value: "1 900 €", text: "Le film de présentation : une journée de tournage sur site.", points: ["Écriture du déroulé", "Film de deux minutes", "Version courte pour les réseaux"] },
        { title: "Série", value: "3 400 €", text: "Deux jours de tournage pour alimenter vos canaux pendant six mois.", points: ["Film de deux minutes", "Cinq capsules verticales", "Vues aériennes par drone", "Banque d'images brutes"] },
      ],
    },
    { type: "facts", items: [{ value: "4K", title: "tournage et livraison" }, { value: "3 sem.", title: "délai moyen de livraison" }, { value: "2", title: "allers-retours de montage" }] },
    {
      type: "gallery",
      title: "En tournage",
      items: [{ title: "Sur le plateau" }, { title: "L'étalonnage" }, { title: "Lumière et son" }, { title: "Vue du ciel" }, { title: "La caméra" }, { title: "Le montage" }, { title: "En extérieur" }],
    },
    {
      type: "zone",
      title: "Zone de tournage",
      text: "Tournages à {city} et dans la métropole sans frais de déplacement. Ailleurs en France et en Belgique, le trajet est chiffré dans le devis.",
      items: [{ title: "Roubaix" }, { title: "Tourcoing" }, { title: "Villeneuve-d'Ascq" }, { title: "Marcq-en-Barœul" }, { title: "Lambersart" }, { title: "La Madeleine" }, { title: "Wasquehal" }],
    },
    { type: "booking", mode: "devis", title: "Parlons de votre film", text: "Décrivez le projet, la date et le lieu de tournage : vous recevez une proposition chiffrée sous 48 heures." },
  ],
  photos: [
    { id: 6621438, alt: "Vidéaste réglant sa caméra dans un halo de lumière rouge", focus: "60% 45%" },
    { id: 2608519, alt: "Cadreur penché sur sa caméra pendant un tournage", focus: "55% 45%" },
    { id: 8102691, alt: "Séance d'étalonnage à deux devant les écrans", focus: "55% 50%" },
    { id: 2510424, alt: "Installation de la lumière et de la perche avant une captation", focus: "55% 45%" },
    { id: 11620150, alt: "Drone en vol au-dessus de la campagne", focus: "50% 40%" },
    { id: 8088396, alt: "Gros plan sur une caméra cinéma et son moniteur" },
    { id: 8100060, alt: "Poste de montage et d'étalonnage à deux écrans" },
    { id: 1239785, alt: "Prise de vue au stabilisateur devant un mur de feuillage", focus: "60% 45%" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 3, title: "La mise en place", text: "Lumière, micro, cadre : tout est réglé avant que la première personne n'entre dans le champ." },
      { photo: 1, title: "Le tournage", text: "Le déroulé est écrit, les prises s'enchaînent, et l'on garde le temps de saisir l'imprévu." },
      { photo: 2, title: "Le montage", text: "Rythme, couleurs, mixage : le film prend sa forme définitive, validée avec vous." },
    ],
  },
};

export default trade;
