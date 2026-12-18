import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "coach-sportif",
  sector: "sport",
  name: "Coach sportif",
  synonyms: ["coach sportif", "coach", "coaching", "personal trainer", "coach à domicile", "préparateur physique", "remise en forme", "coaching individuel", "entraîneur personnel", "reprise du sport"],
  activity: "Coach sportif",
  business: { name: "Cadence Coaching", address: "22 cours de Verdun", postalCode: "33000", city: "Bordeaux", phone: "05 36 49 18 22", email: "bonjour@cadence-coaching.example" },
  look: { accent: "#3f6b57", ink: "#111714", paper: "#f1f3ee", font: "bricolage" },
  title: "Votre coach sportif à {city}",
  tagline: "Séances individuelles en studio, au parc ou à domicile, à votre rythme.",
  intro:
    "{name} accompagne celles et ceux qui veulent reprendre le sport, préparer une échéance ou simplement bouger mieux. Tout commence par un bilan : votre emploi du temps, votre passé sportif, ce que vous aimez faire et ce que vous préférez éviter.\n\nLes séances durent une heure, en studio privé, au parc ou chez vous à {city}. Le programme s'ajuste d'une semaine à l'autre, et vous repartez avec de quoi vous entraîner seul entre deux rendez-vous.",
  cta: "Réserver un bilan offert",
  ctaMore: "Voir les formules",
  services: [
    ["Séances individuelles", "Séance en studio", "Une heure en studio privé, matériel fourni", "60 €"],
    ["Séances individuelles", "Séance en extérieur", "Au parc ou sur les quais, une heure", "55 €"],
    ["Séances individuelles", "Séance à domicile", "Le coach vient avec le matériel, déplacement inclus", "70 €"],
    ["À plusieurs", "Séance en duo", "À deux, quel que soit le niveau de chacun, prix par personne", "38 €"],
    ["À plusieurs", "Petit groupe", "Quatre personnes au plus, en extérieur, prix par personne", "20 €"],
    ["Suivi", "Bilan de départ", "Entretien, tests de mobilité et objectifs, 45 minutes", "Offert"],
    ["Suivi", "Programme personnalisé", "Plan de six semaines à suivre en autonomie", "90 €"],
    ["Suivi", "Suivi à distance", "Programme mis à jour et point en visio chaque semaine", "120 € / mois"],
  ],
  hours: [[["07:00", "13:00"], ["16:00", "21:00"]], [["07:00", "13:00"], ["16:00", "21:00"]], [["07:00", "13:00"], ["16:00", "21:00"]], [["07:00", "13:00"], ["16:00", "21:00"]], [["07:00", "13:00"], ["16:00", "20:00"]], [["08:00", "13:00"]], null],
  blocks: [
    { type: "offer", title: "Les séances", kicker: "Seul, à deux ou en petit groupe", text: "Toutes les séances durent une heure, échauffement et retour au calme compris." },
    {
      type: "feature",
      title: "Le studio privé",
      kicker: "Une personne à la fois",
      text: "Soixante mètres carrés réservés à votre séance : une poulie, un rameur, des haltères et des kettlebells. Personne n'attend son tour derrière vous, et le coach reste à vos côtés du premier au dernier mouvement.",
      photo: 1,
      items: [{ title: "Studio réservé à votre créneau" }, { title: "Matériel fourni, serviette comprise" }, { title: "Douche et vestiaire sur place" }],
    },
    {
      type: "steps",
      title: "Comment ça se passe",
      kicker: "Du bilan au programme",
      items: [
        { title: "Le bilan", text: "Quarante-cinq minutes pour parler de vos habitudes, tester votre mobilité et fixer un objectif réaliste. Il est offert et n'engage à rien." },
        { title: "Le programme", text: "Vous recevez sous trois jours un plan de séances : fréquence, lieu, contenu, et ce que vous pouvez faire seul entre deux rendez-vous." },
        { title: "Les séances", text: "Une heure, toujours avec le même coach. Chaque mouvement est montré, corrigé, puis adapté à votre forme du jour." },
        { title: "Le point d'étape", text: "Toutes les six semaines, on refait les tests du bilan et on ajuste le programme pour la suite." },
      ],
    },
    {
      type: "plans",
      title: "Les formules",
      kicker: "Sans engagement",
      items: [
        { title: "À la séance", value: "60 €", text: "Une heure en studio, pour essayer ou venir de temps en temps.", points: ["Bilan de départ offert", "Matériel fourni", "Report sans frais sous 24 h"] },
        { title: "Carnet de dix", value: "540 €", text: "Dix séances à utiliser en trois mois, soit 54 € la séance.", points: ["Studio, parc ou domicile", "Programme personnalisé inclus", "Point d'étape à mi-parcours"] },
        { title: "Suivi mensuel", value: "210 € / mois", text: "Une séance par semaine et un programme pour les autres jours.", points: ["Quatre séances par mois", "Programme mis à jour", "Messages entre les séances"] },
      ],
    },
    { type: "gallery", title: "En séance", items: [{ title: "À la poulie" }, { title: "Étirement guidé" }, { title: "Le placement" }, { title: "Marche de récupération" }, { title: "Fentes sur banc" }, { title: "Tirage assis" }, { title: "Avant de partir" }] },
    {
      type: "zone",
      title: "Où ont lieu les séances",
      text: "Au studio du cours de Verdun, au Jardin public et sur les quais, ou chez vous dans les communes suivantes. Le déplacement est compris dans le tarif à domicile.",
      items: [{ title: "Bordeaux" }, { title: "Le Bouscat" }, { title: "Talence" }, { title: "Bègles" }, { title: "Mérignac" }, { title: "Pessac" }, { title: "Cenon" }],
    },
    {
      type: "faq",
      title: "Questions fréquentes",
      items: [
        { title: "Je n'ai pas fait de sport depuis longtemps. Est-ce un problème ?", text: "Non. Le bilan sert à fixer un point de départ réaliste et les premières séances restent progressives. Selon votre situation, un certificat médical peut vous être demandé." },
        { title: "Faut-il acheter du matériel ?", text: "Non : élastiques, kettlebells et tapis sont fournis, au studio comme à domicile. Prévoyez seulement une tenue confortable, des baskets et une gourde." },
        { title: "Que se passe-t-il s'il pleut ?", text: "Une séance en extérieur est maintenue par temps frais ou humide. En cas de forte pluie, elle est déplacée au studio ou reportée sans frais." },
        { title: "Puis-je déplacer un rendez-vous ?", text: "Oui, sans frais jusqu'à 24 heures avant la séance. Passé ce délai, elle est décomptée du carnet." },
      ],
    },
    { type: "booking", mode: "rdv", title: "Réserver votre bilan", text: "Proposez un créneau : le bilan de départ est offert et dure quarante-cinq minutes, au studio ou par téléphone." },
  ],
  photos: [
    { id: 6551251, alt: "Le coach montre une montée sur banc à sa cliente, dans un parc", focus: "50% 40%" },
    { id: 6551434, alt: "Tirage à la poulie en studio, le coach encourage sa cliente", focus: "40% 45%" },
    { id: 6551249, alt: "Étirement de l'épaule guidé par le coach", focus: "50% 35%" },
    { id: 6551262, alt: "Le coach corrige la position du genou pendant une fente" },
    { id: 6551265, alt: "Le coach et sa cliente marchent côte à côte après la séance" },
    { id: 6551254, alt: "Fentes en appui sur un banc, gros plan sur les jambes" },
    { id: 6551437, alt: "Tirage assis en studio sous le regard du coach", focus: "50% 40%" },
    { id: 6551246, alt: "Lacets refaits avant de repartir" },
  ],
  scene: {
    kind: "vitrine",
    hero: 0,
    chapters: [
      { photo: 4, title: "Le premier échange", text: "On parle de vos journées, de vos envies et de ce qui vous a arrêté jusqu'ici." },
      { photo: 3, title: "Le geste juste", text: "Chaque mouvement est montré puis corrigé : un genou, un dos, une respiration." },
      { photo: 1, title: "La séance", text: "Une heure en studio ou dehors, avec un coach qui ne regarde que vous." },
      { photo: 2, title: "Le retour au calme", text: "Dix minutes d'étirements guidés avant de repartir, et le programme de la semaine." },
    ],
  },
};

export default trade;
