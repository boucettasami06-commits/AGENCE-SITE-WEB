/**
 * Page « Scripts et méthodes » : tout ce qui vaut pour n'importe quel métier. Les scripts par domaine sont dans crm-scripts.ts.
 * Textes à copier : variables {contact} {nom} {ville} {appelant} {prix} {lien} remplacées quand elles sont connues.
 */
export interface Sayable { title: string; when: string; text: string }

export const SITUATIONS: { id: string; label: string; items: Sayable[] }[] = [
  { id: "telephone", label: "Au téléphone", items: [
    { title: "Quelqu'un d'autre décroche", when: "Un employé ou l'accueil répond", text: "Bonjour, c'est {appelant}. J'ai préparé une page internet au nom de {nom} et j'aimerais la montrer à la personne qui s'en occupe. À quel moment puis-je la joindre ?" },
    { title: "Message sur répondeur", when: "Quinze secondes, pas plus", text: "Bonjour {contact}, c'est {appelant}. J'ai préparé une page internet pour {nom} et j'aimerais votre avis. Je vous rappelle demain matin. Bonne journée." },
    { title: "Il est occupé", when: "Il décroche en plein service", text: "Je vois que ce n'est pas le moment. Je vous rappelle à 15 h ou plutôt demain à 10 h ?" },
    { title: "« Où avez-vous eu mon numéro ? »", when: "Répondre franchement", text: "Il est affiché publiquement pour votre commerce. Si vous préférez que je ne vous rappelle pas, je le note tout de suite." },
    { title: "Obtenir le rendez-vous", when: "Dès qu'il montre un intérêt", text: "Le plus simple est de vous la montrer : dix minutes, sur votre téléphone. Jeudi à 10 h ou vendredi à 14 h ?" },
  ] },
  { id: "ecrit", label: "Par écrit", items: [
    { title: "Après un appel : envoi de la démo", when: "Dans l'heure qui suit", text: "Bonjour {contact},\n\nComme convenu, voici à quoi pourrait ressembler la page de {nom} : {lien}\n\nLes tarifs et certains textes sont des exemples, on les remplacera par les vôtres. Je vous appelle à l'heure prévue pour avoir votre avis.\n\n{appelant}" },
    { title: "SMS court", when: "Avec son accord, après un échange", text: "Bonjour {contact}, c'est {appelant}. Voici la page dont on a parlé : {lien}. Je vous appelle demain à 10 h ?" },
    { title: "Message Instagram", when: "À une personne, après avoir vraiment regardé sa page", text: "Bonjour, j'ai regardé vos dernières réalisations, elles méritent une page à votre nom. J'en ai préparé une pour {nom}. Je peux vous l'envoyer ?" },
    { title: "Confirmation de rendez-vous", when: "Juste après l'avoir fixé", text: "Bonjour {contact}, je vous confirme notre rendez-vous. Il me faudra dix minutes et votre téléphone. À bientôt, {appelant}" },
  ] },
  { id: "place", label: "Sur place", items: [
    { title: "Entrer dans le commerce", when: "Jamais pendant le coup de feu", text: "Bonjour, je ne vais pas vous retenir. Je crée des sites pour les commerces de {ville} et j'en ai préparé un pour vous. Je vous le montre en une minute, ou je repasse à un moment plus calme ?" },
    { title: "Montrer la démo", when: "Lui donner le téléphone", text: "Regardez, c'est votre nom en haut. Faites défiler. Qu'est-ce que vous changeriez ?" },
    { title: "Le gérant est absent", when: "Laisser une trace utile", text: "Je peux vous laisser un mot avec l'adresse de la page ? À quelle heure est-il là en général ?" },
  ] },
  { id: "relance", label: "Relancer", items: [
    { title: "Deux jours après la démo", when: "Première relance", text: "Bonjour {contact}, vous avez pu regarder la page ? Y a-t-il quelque chose que vous aimeriez voir autrement ?" },
    { title: "Une semaine après", when: "Apporter du neuf", text: "Bonjour {contact}, j'ai modifié la page depuis notre échange : {lien}. Dites-moi si c'est plus fidèle à {nom}." },
    { title: "Devis sans réponse", when: "Trois à quatre jours après l'envoi", text: "Bonjour {contact}, une question sur le devis ? Si c'est le montant ou le contenu, on peut l'ajuster ensemble." },
    { title: "Dernier message", when: "Après trois relances", text: "Bonjour {contact}, je ne veux pas vous importuner. Je mets votre dossier de côté. Si le sujet revient, il vous suffit de me répondre." },
  ] },
  { id: "conclure", label: "Conclure", items: [
    { title: "Vérifier l'accord", when: "Avant de parler du prix", text: "Si on corrige les points que vous venez de citer, est-ce que cette page vous conviendrait ?" },
    { title: "Annoncer le prix", when: "Une phrase, puis silence", text: "Le site complet est à {prix}, avec la mise en ligne et les corrections de départ." },
    { title: "Passer à l'action", when: "Il est d'accord", text: "Parfait. Je vous envoie le devis aujourd'hui, vous le validez depuis le lien, et on fixe un moment pour les photos." },
    { title: "Demander une recommandation", when: "Après un compliment", text: "Merci, ça me fait plaisir. Vous connaissez un commerçant à qui ça rendrait service ? Je peux dire que je viens de votre part ?" },
  ] },
];

export const OBJECTIONS: { objection: string; hidden: string; ask: string; answer: string; avoid: string }[] = [
  { objection: "C'est trop cher.", hidden: "Il ne voit pas encore ce qu'il y gagne, ou son budget est limité.", ask: "Trop cher par rapport à quoi ?", answer: "Reprenez ce qui est compris, puis proposez une version plus simple ou un paiement en deux fois.", avoid: "Baisser le prix tout de suite." },
  { objection: "J'ai déjà Instagram ou Facebook.", hidden: "Il pense que vous voulez remplacer ce qui marche.", ask: "Les gens qui ne vous suivent pas encore, comment vous trouvent-ils ?", answer: "Le réseau parle à ceux qui vous connaissent. Le site répond à ceux qui vous cherchent. L'un renvoie vers l'autre.", avoid: "Dire que les réseaux ne servent à rien." },
  { objection: "J'ai déjà un site.", hidden: "Il ne sait pas s'il est encore bon.", ask: "Il vous apporte des demandes ? Vous arrivez à le modifier vous-même ?", answer: "Regardons-le ensemble sur votre téléphone. S'il fait le travail, je vous le dirai.", avoid: "Critiquer son site d'emblée." },
  { objection: "Je n'ai pas le temps.", hidden: "Il craint une corvée de plus.", ask: "Si je m'occupe de tout, vingt minutes pour valider, ce serait possible ?", answer: "Je prépare les textes, vous me donnez les photos et vous validez.", avoid: "« Ça prend cinq minutes », si ce n'est pas vrai." },
  { objection: "Envoyez-moi un e-mail.", hidden: "Une façon polie de raccrocher, ou un vrai manque de temps.", ask: "Avec plaisir. Je vous envoie directement la page. Je vous rappelle jeudi pour votre avis ?", answer: "Envoyez le lien, pas une plaquette, et gardez la date.", avoid: "Envoyer sans fixer de suite." },
  { objection: "Je vais réfléchir.", hidden: "Un point le gêne et il ne le dit pas.", ask: "Bien sûr. Sur quel point précisément ?", answer: "Répondez à ce point seulement, puis proposez une date.", avoid: "Inventer une urgence." },
  { objection: "Je dois en parler à mon associé.", hidden: "Il ne décide pas seul.", ask: "Qu'est-ce qui comptera le plus pour lui ?", answer: "Proposez de montrer la page aux deux en même temps, dix minutes.", avoid: "Le laisser expliquer à votre place." },
  { objection: "Un ami ou un neveu peut le faire.", hidden: "Il veut économiser, ou rendre service.", ask: "Il s'occupera aussi du domaine et des mises à jour ?", answer: "S'il s'en charge, tant mieux. Gardez mon numéro si le projet s'arrête en route.", avoid: "Dénigrer la personne." },
  { objection: "J'ai déjà assez de clients.", hidden: "Il ne cherche pas à grandir.", ask: "Vous choisissez vos clients, ou vous prenez ce qui vient ?", answer: "Le site peut aussi réduire les appels inutiles et attirer les demandes que vous préférez.", avoid: "Lui expliquer qu'il devrait en vouloir plus." },
  { objection: "Je me suis déjà fait avoir.", hidden: "Il a besoin de garanties, pas d'arguments.", ask: "Qu'est-ce qui s'était mal passé ?", answer: "Domaine à son nom, page visible avant de payer, conditions écrites.", avoid: "« Faites-moi confiance. »" },
  { objection: "Vous me garantissez la première place sur Google ?", hidden: "On lui a déjà fait cette promesse.", ask: "Sur quelles recherches aimeriez-vous apparaître ?", answer: "Personne ne peut le garantir. Je prépare la page correctement et je vous aide à compléter votre fiche d'établissement.", avoid: "Promettre une position." },
  { objection: "Et si j'arrête, je perds tout ?", hidden: "Il craint d'être prisonnier.", ask: "Qu'est-ce que vous voudriez garder ?", answer: "Le nom de domaine, les textes et les photos sont à vous. Le site lui-même est hébergé par notre outil : c'est écrit dans le devis.", avoid: "Cacher cette limite." },
  { objection: "C'est mort en ce moment, on verra plus tard.", hidden: "Une trésorerie tendue ou une saison creuse.", ask: "À partir de quand ce sera plus calme pour vous ?", answer: "Planifiez la date exacte et rappelez ce jour-là.", avoid: "Insister le jour même." },
  { objection: "Pas intéressé.", hidden: "Un réflexe, parfois un vrai non.", ask: "Je comprends. C'est le site, ou simplement pas le moment ?", answer: "S'il répète non, remerciez et notez « Refusé ».", avoid: "Continuer après un second refus." },
];

export const METHODS: { title: string; about: string; steps: string[] }[] = [
  { title: "Écouter, accueillir, questionner, répondre", about: "Pour chaque objection", steps: ["Laissez finir la phrase.", "« Je comprends. »", "Une question pour trouver la vraie raison.", "Une réponse courte, puis retour à la suite."] },
  { title: "Constat, conséquence, solution", about: "Pour parler du site sans jargon", steps: ["Constat : « Vos horaires ne sont écrits nulle part. »", "Conséquence : « On vous appelle pour les demander. »", "Solution : « Ici, ils sont en haut de la page. »"] },
  { title: "Le choix entre deux", about: "Pour obtenir une date", steps: ["Proposez deux créneaux précis.", "Attendez la réponse.", "Reformulez : jour, heure, lieu."] },
  { title: "Donner la main", about: "Pour montrer la démo", steps: ["Ouvrez-la sur son téléphone.", "Laissez-le faire défiler en silence.", "« Qu'est-ce que vous changeriez ? »"] },
  { title: "Échanger, jamais céder", about: "Pour négocier", steps: ["Une remise se donne contre une contrepartie.", "Retirez du contenu plutôt que de la valeur.", "Écrivez l'accord le jour même."] },
];

/** Meilleur moment pour joindre chaque domaine : repères d'organisation, à adapter au commerce. */
export const TIMING: Record<string, string> = {
  "Beauté et bien-être": "En début de matinée ou en milieu d'après-midi, plutôt en début de semaine. Évitez le vendredi et le samedi.",
  "Restauration et alimentaire": "Entre 9 h 30 et 11 h, ou entre 15 h et 17 h. Jamais pendant le service.",
  "Vignerons": "Hors vendanges, en fin de matinée. Une visite à la cave marche mieux qu'un appel.",
  "Artisans et services": "Tôt le matin, à la pause de midi ou en fin de journée. Beaucoup sont sur un chantier.",
  "Commerces et boutiques": "Peu après l'ouverture ou en début d'après-midi, en semaine.",
  "Sport, photo et événementiel": "En journée, en semaine. Les soirs et week-ends sont souvent travaillés.",
  "Santé et soins": "En fin de matinée ou en début d'après-midi. L'accueil filtre : demandez la bonne personne.",
  "Immobilier": "En milieu de matinée ou d'après-midi, entre les visites.",
  "Hébergement et tourisme": "Entre les départs et les arrivées, vers 11 h ou 14 h. Privilégiez la saison creuse.",
  "Général": "En dehors des heures d'affluence du commerce.",
};
