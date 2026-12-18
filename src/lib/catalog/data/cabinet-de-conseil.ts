import type { CatalogTrade } from "../types";

const trade: CatalogTrade = {
  id: "cabinet-de-conseil",
  sector: "services",
  name: "Cabinet de conseil",
  synonyms: ["conseil", "cabinet de conseil", "consultant", "consulting", "conseil en stratégie", "conseil en organisation", "conseil en management", "audit", "accompagnement dirigeant", "transformation", "business plan"],
  activity: "Cabinet de conseil en stratégie et organisation",
  business: { name: "Orème Conseil", address: "42 rue de Châteaudun", postalCode: "75009", city: "Paris", phone: "01 99 00 75 42", email: "contact@oreme-conseil.example" },
  look: { accent: "#9a4a2b", ink: "#161310", paper: "#f4f1ea", font: "grotesk" },
  title: "Des décisions claires pour les dirigeants de PME",
  tagline: "Stratégie, organisation, pilotage : un associé présent du diagnostic à la mise en œuvre.",
  intro:
    "{name} accompagne les dirigeants de PME et d'entreprises de taille intermédiaire lorsqu'une décision engage l'avenir : changer d'échelle, réorganiser une équipe, préparer une cession, redresser une activité.\n\nChaque mission est conduite par un associé, qui reste votre interlocuteur du premier entretien à la restitution. Nous partons des faits : chiffres, entretiens, observation du terrain. Vous recevez des recommandations hiérarchisées, un calendrier et, si vous le souhaitez, un appui pour les mettre en œuvre. Le cabinet est installé à {city} et intervient partout en France.",
  cta: "Planifier un échange",
  ctaMore: "Voir nos missions",
  services: [
    ["Diagnostic", "Diagnostic flash", "Cinq jours pour poser les faits et trois priorités", "6 500 € HT"],
    ["Diagnostic", "Audit d'organisation", "Entretiens, analyse des processus, restitution au comité", "dès 12 000 € HT"],
    ["Diagnostic", "Étude de marché", "Taille, concurrents, attentes des clients, en six semaines", "sur devis"],
    ["Stratégie", "Plan stratégique à trois ans", "Ateliers de direction, scénarios chiffrés, feuille de route", "sur devis"],
    ["Stratégie", "Plan d'affaires et financement", "Modèle financier, dossier pour banques et investisseurs", "dès 4 800 € HT"],
    ["Stratégie", "Séminaire de direction", "Préparation et animation, une ou deux journées", "2 900 € HT / jour"],
    ["Mise en œuvre", "Pilotage de projet", "Un consultant à vos côtés, deux à quatre jours par semaine", "1 250 € HT / jour"],
    ["Mise en œuvre", "Direction de transition", "Relais d'un dirigeant ou d'un cadre, de trois à neuf mois", "sur devis"],
    ["Mise en œuvre", "Tableaux de bord", "Quelques indicateurs utiles, mis à jour automatiquement", "dès 3 500 € HT"],
    ["Mise en œuvre", "Accompagnement du dirigeant", "Séances individuelles mensuelles, sur six mois", "350 € HT / séance"],
  ],
  hours: [[["09:00", "18:30"]], [["09:00", "18:30"]], [["09:00", "18:30"]], [["09:00", "18:30"]], [["09:00", "18:00"]], null, null],
  blocks: [
    { type: "offer", title: "Nos missions", kicker: "Du diagnostic à la mise en œuvre", text: "Chaque mission fait l'objet d'une proposition écrite : périmètre, livrables, calendrier et budget ferme. Frais de déplacement en sus hors Île-de-France." },
    {
      type: "feature",
      title: "L'atelier de direction",
      kicker: "Notre format de travail",
      text: "Une demi-journée, votre comité de direction, un paperboard. Nous arrivons avec les chiffres et les verbatims recueillis ; vous repartez avec trois décisions prises, un responsable et une date pour chacune.",
      photo: 2,
      items: [{ title: "Huit participants au plus" }, { title: "Dossier préparatoire envoyé une semaine avant" }, { title: "Relevé de décisions sous 48 heures" }],
    },
    {
      type: "steps",
      title: "Notre méthode",
      kicker: "Quatre temps",
      items: [
        { title: "Cadrer", text: "Un premier échange d'une heure, puis une proposition écrite : la question posée, le périmètre, le calendrier et le budget." },
        { title: "Établir les faits", text: "Analyse des chiffres, entretiens avec les équipes et quelques clients, observation sur le terrain." },
        { title: "Décider", text: "Restitution au dirigeant, puis atelier avec le comité de direction pour arbitrer entre deux ou trois scénarios chiffrés." },
        { title: "Mettre en œuvre", text: "Feuille de route, indicateurs, points d'étape mensuels. Nous restons à vos côtés aussi longtemps que nécessaire." },
      ],
    },
    {
      type: "plans",
      title: "Trois façons de travailler ensemble",
      kicker: "Formats d'intervention",
      items: [
        { title: "Diagnostic flash", value: "6 500 € HT", text: "Cinq jours pour comprendre une situation et fixer les priorités.", points: ["Dix entretiens", "Analyse des chiffres clés", "Restitution écrite et orale"] },
        { title: "Mission", value: "1 250 € HT / jour", text: "Une question précise, un calendrier, un budget ferme.", points: ["Un associé référent", "Livrables définis au départ", "Point d'étape hebdomadaire"] },
        { title: "Conseil au long cours", value: "2 400 € HT / mois", text: "Deux jours par mois auprès du dirigeant, sans durée imposée.", points: ["Préparation des décisions", "Présence aux comités", "Résiliable chaque trimestre"] },
      ],
    },
    {
      type: "team",
      title: "Les associés",
      kicker: "Vos interlocuteurs",
      items: [
        { title: "Catherine Aubrac", value: "Associée, stratégie", text: "Plans stratégiques, croissance externe et préparation de cessions." },
        { title: "Philippe Sarrazin", value: "Associé, organisation", text: "Réorganisations, gouvernance et direction de transition." },
        { title: "Nadia Ferhat", value: "Associée, finance et pilotage", text: "Modèles financiers, tableaux de bord et relations avec les banques." },
      ],
    },
    {
      type: "faq",
      title: "Questions de dirigeants",
      kicker: "Avant de nous consulter",
      items: [
        { title: "Le premier échange est-il facturé ?", text: "Non. Il dure une heure, en visioconférence ou dans vos locaux, et débouche sur une proposition écrite que vous êtes libre de refuser." },
        { title: "Comment la confidentialité est-elle garantie ?", text: "Un accord de confidentialité est signé avant tout partage de documents. Les entretiens avec vos équipes sont restitués de façon anonyme." },
        { title: "Intervenez-vous hors de Paris ?", text: "Oui, partout en France. Les entretiens et ateliers se tiennent chez vous ; les points d'étape peuvent se faire à distance." },
        { title: "Travaillez-vous avec de petites structures ?", text: "Oui, à partir d'une dizaine de salariés. Le diagnostic flash a été conçu pour elles : cinq jours, un budget connu d'avance." },
      ],
    },
    { type: "booking", mode: "contact", title: "Planifier un premier échange", text: "Exposez votre question en quelques lignes : un associé vous rappelle sous deux jours ouvrés. L'échange est confidentiel." },
  ],
  photos: [
    { id: 7433893, alt: "Présentation au paperboard devant l'équipe dirigeante, salle de réunion vitrée", focus: "50% 45%" },
    { id: 7433895, alt: "Réunion de travail à trois autour de la table", focus: "40% 45%" },
    { id: 7433902, alt: "Une consultante trace un schéma au paperboard" },
    { id: 7433899, alt: "Relecture d'un document avec un dirigeant" },
    { id: 7433896, alt: "Prise de notes pendant un atelier, vue de la table" },
    { id: 7433903, alt: "Une associée, ordinateur sous le bras, devant la salle de réunion" },
    { id: 7433908, alt: "Notes prises en marge d'une réunion" },
  ],
  scene: {
    kind: "visite",
    hero: 0,
    chapters: [
      { photo: 1, title: "Écouter", text: "Un premier échange pour comprendre la question, et ce qui se joue derrière elle." },
      { photo: 2, title: "Structurer", text: "Les faits recueillis sont mis à plat, puis ramenés à deux ou trois scénarios chiffrés." },
      { photo: 3, title: "Décider", text: "Chaque décision repart avec un responsable, une échéance et un indicateur de suivi." },
    ],
  },
};

export default trade;
