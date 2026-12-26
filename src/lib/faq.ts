/**
 * Questions fréquentes de Websolt (page /faq).
 * Les réponses décrivent ce que l'outil fait aujourd'hui ; ce qui n'existe pas encore est dit comme tel.
 */

export const FAQ_CATEGORIES = [
  { id: "decouvrir", label: "Découvrir Websolt" },
  { id: "prospection", label: "Prospection" },
  { id: "crm", label: "CRM" },
  { id: "automatisation", label: "Automatisation" },
  { id: "objectifs", label: "Objectifs & revenus" },
  { id: "formation", label: "Formation" },
  { id: "abonnement", label: "Abonnement" },
  { id: "securite", label: "Sécurité & confidentialité" },
] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number]["id"];

export interface FaqItem {
  id: string;
  category: FaqCategory;
  q: string;
  a: string;
}

const list: [FaqCategory, string, string][] = [
  // Découvrir Websolt
  ["decouvrir", "Qu'est-ce que Websolt ?", "Websolt est une plateforme conçue pour les personnes qui souhaitent développer une activité de vente de sites internet. Elle réunit les outils pour trouver des prospects, repérer les opportunités commerciales, organiser sa prospection et suivre ses résultats."],
  ["decouvrir", "À qui s'adresse Websolt ?", "Aux indépendants, commerciaux, apporteurs d'affaires, agences web, freelances et à toutes les personnes qui veulent lancer une activité de vente de sites internet."],
  ["decouvrir", "Faut-il déjà posséder une agence web ?", "Non. Websolt est aussi conçu pour les personnes qui démarrent leur activité commerciale."],
  ["decouvrir", "Faut-il savoir coder ?", "Non. Aucune compétence en programmation n'est nécessaire pour utiliser les outils de prospection et d'organisation commerciale."],
  ["decouvrir", "Websolt permet-il de créer directement des sites internet ?", "Websolt est avant tout un environnement de prospection et de gestion commerciale pour les vendeurs de sites internet. Il prépare aussi, à partir de modèles par métier, un site de démonstration au nom du commerce, à lui montrer avant la vente."],
  ["decouvrir", "Websolt est-il adapté aux débutants ?", "Oui. La plateforme est pensée pour accompagner les débutants comme les vendeurs expérimentés."],
  // Prospection
  ["prospection", "Comment Websolt trouve-t-il des prospects ?", "Websolt cherche les commerces d'une zone dans des sources publiques (le registre officiel des entreprises en France et OpenStreetMap), puis vérifie s'ils ont un site internet et si ce site est à refaire. Chaque fiche indique sa source."],
  ["prospection", "Quels types d'entreprises puis-je prospecter ?", "Restaurants, bars, salons de coiffure, barbiers, instituts de beauté, artisans, agences immobilières, hôtels, commerces indépendants et prestataires de services."],
  ["prospection", "Puis-je rechercher des entreprises dans plusieurs villes simultanément ?", "Oui. Vous pouvez chercher dans plusieurs villes à la fois, par exemple Nîmes, Montpellier et Marseille, ajouter ou retirer des villes, puis filtrer les résultats ville par ville."],
  ["prospection", "Puis-je prospecter dans plusieurs pays ?", "La recherche peut se faire par pays et par ville, selon les territoires couverts par les sources de données. La France est la mieux couverte ; pour les autres pays francophones, les commerces viennent d'OpenStreetMap."],
  ["prospection", "Websolt peut-il identifier les entreprises sans site internet ?", "Oui, c'est l'un des objectifs centraux : les commerces sans site internet sont repérés et mis en avant."],
  ["prospection", "Peut-on trouver des entreprises qui possèdent déjà un site internet ?", "Oui. Un site ancien, lent ou mal adapté au mobile peut représenter une opportunité commerciale : Websolt le signale comme « site à améliorer », avec les défauts relevés."],
  ["prospection", "Puis-je choisir le secteur d'activité des prospects ?", "Oui. Vous pouvez filtrer les recherches par type de commerce (barbier, restaurant, plombier…)."],
  ["prospection", "Les prospects sont-ils automatiquement ajoutés à mon CRM ?", "Oui. Après chaque recherche, les commerces que l'on peut appeler et dont le site est absent ou à refaire sont rangés dans vos prospects, sous la ville cherchée. Vous pouvez aussi en ajouter un à la main."],
  // CRM
  ["crm", "À quoi sert le CRM Websolt ?", "Il centralise vos prospects, garde l'historique de vos échanges, organise vos relances et montre l'avancement de chaque opportunité."],
  ["crm", "Puis-je suivre mes prospects selon leur avancement ?", "Oui. Chaque prospect avance par étapes : nouveau, à contacter, contacté, intéressé, rendez-vous, devis envoyé, puis client signé, refusé ou à relancer. Vous pouvez renommer ces étapes à votre façon."],
  ["crm", "Puis-je ajouter mes propres notes sur un prospect ?", "Oui. Vous gardez sur sa fiche les informations importantes, les échanges précédents et les prochaines actions."],
  ["crm", "Puis-je programmer des relances ?", "Oui. Vous planifiez rappels et rendez-vous, et des relances automatiques peuvent être activées (devis sans réponse, facture en retard, affaire sans prochaine étape)."],
  ["crm", "Puis-je retrouver l'historique de mes échanges ?", "Oui pour ce que vous enregistrez dans Websolt : chaque appel, remarque et rendez-vous reste dans l'historique de la fiche. Les e-mails d'une messagerie connectée n'y apparaissent pas encore."],
  // Automatisation
  ["automatisation", "Puis-je connecter mon compte Gmail ?", "Pas encore : la connexion à Gmail est prévue mais n'est pas disponible aujourd'hui. Elle facilitera la gestion de vos échanges commerciaux."],
  ["automatisation", "Pourquoi connecter ma messagerie ?", "Pour centraliser votre activité commerciale et retrouver plus facilement vos échanges, dès que cette connexion sera disponible."],
  ["automatisation", "Websolt peut-il envoyer automatiquement des emails de prospection ?", "Non. Websolt prépare le message adapté à chaque prospect ; vous le relisez et l'envoyez vous-même. Rien n'est envoyé sans votre validation."],
  ["automatisation", "Puis-je personnaliser mes messages de prospection ?", "Oui. Le message proposé reprend le nom du commerce et le lien de sa démo, et vous pouvez le modifier pour chaque prospect."],
  ["automatisation", "Websolt utilise-t-il l'intelligence artificielle ?", "Non. Websolt ne propose pas d'assistant d'intelligence artificielle. La recherche de commerces, l'analyse des sites, la création de sites à partir de nos modèles et le plan d'action fonctionnent sans IA."],
  ["automatisation", "Dois-je laisser Websolt travailler automatiquement ?", "Non. Vous gardez le contrôle de votre activité, de vos prospects et des automatisations : chacune s'active ou se désactive dans vos réglages."],
  // Objectifs & revenus
  ["objectifs", "Puis-je définir un objectif de revenus mensuels ?", "Oui. Vous indiquez votre objectif mensuel, en euros ou en francs suisses, et suivez votre progression depuis votre tableau de bord."],
  ["objectifs", "Comment Websolt m'aide-t-il à atteindre mon objectif ?", "Websolt traduit votre objectif en efforts concrets : appels à passer, rendez-vous et devis à obtenir, ventes à conclure, avec un plan pour la journée et pour la semaine."],
  ["objectifs", "Websolt peut-il calculer combien de ventes je dois réaliser ?", "Oui. À partir de votre objectif et du prix moyen de vos sites, Websolt estime le nombre de ventes nécessaires, puis les devis, rendez-vous et appels qui y mènent. Les taux s'ajustent à vos vrais résultats."],
  ["objectifs", "Puis-je suivre mes ventes réalisées ?", "Oui. Le tableau de bord suit les factures payées, les montants encaissés et votre progression du mois."],
  ["objectifs", "Websolt garantit-il un revenu mensuel ?", "Non. Websolt fournit des outils pour développer votre activité commerciale. Les résultats dépendent de votre prospection, de votre offre, de votre marché et de votre capacité à convertir vos prospects."],
  // Formation
  ["formation", "Websolt propose-t-il des formations ?", "Pas encore de formation complète. Vous trouvez déjà des scripts d'appel prêts à l'emploi ; des ressources pour apprendre à prospecter, présenter une offre, répondre aux objections et conclure sont prévues."],
  ["formation", "Puis-je apprendre à vendre des sites internet sans expérience ?", "Oui. L'outil vous guide pas à pas (recherche, démo, message, devis) et les ressources pédagogiques à venir accompagneront les personnes qui découvrent la vente de prestations web."],
  ["formation", "Websolt m'apprend-il à trouver mes premiers clients ?", "Websolt fournit les outils pour les trouver et organiser votre prospection, avec un plan d'action quotidien ; des ressources pédagogiques viendront les compléter."],
  ["formation", "Existe-t-il un accompagnement pour les utilisateurs ?", "Les modalités d'assistance et d'accompagnement seront précisées avec les formules. En attendant, notre équipe répond à vos questions."],
  // Abonnement
  ["abonnement", "Combien coûte Websolt ?", "Trois offres mensuelles, prix TTC : Starter à 29 € (1 utilisateur, 20 jetons et 300 crédits CRM par mois), Pro à 59 € (3 utilisateurs, 60 jetons et 1 000 crédits CRM) et Business à 99 € (7 utilisateurs, 150 jetons et 3 000 crédits CRM). Les abonnements ouvrent prochainement ; en attendant, l'espace de démonstration est gratuit."],
  ["abonnement", "À quoi servent les jetons et les crédits CRM ?", "1 jeton sert à générer un site, 1 crédit CRM à importer un nouveau prospect dans votre CRM. Chercher des commerces ne coûte rien : vous choisissez ceux que vous importez et le coût s'affiche avant de confirmer. Chaque mois, les soldes de votre offre reviennent à leur niveau de départ ; les packs achetés s'y ajoutent et restent valables 12 mois."],
  ["abonnement", "Comment fonctionne le parrainage ?", "Chaque compte a un lien personnel, dans la rubrique Parrainage. Une personne qui crée un nouveau compte avec ce lien reçoit un cadeau de bienvenue en jetons et crédits CRM bonus à son premier abonnement payé. Le parrain, s'il est abonné, reçoit une récompense 14 jours après ce paiement : une réduction sur sa facture en offre Starter, des jetons et crédits CRM bonus en offres Pro et Business. Les récompenses ne sont ni remboursables ni convertibles en argent, et démarrent avec l'ouverture des abonnements en ligne."],
  ["abonnement", "Existe-t-il une période d'essai gratuite ?", "L'espace de démonstration est gratuit, sans inscription ni carte bancaire : recherche de commerces, CRM, galerie de modèles. Un site que vous y générez s'affiche flouté ; il s'affiche en entier, sans nouvelle génération, avec un abonnement. Les conditions d'essai des formules seront indiquées avant toute souscription."],
  ["abonnement", "Puis-je changer d'abonnement ?", "Oui. Le changement d'offre s'applique selon les conditions présentées au moment du changement ; vos prospects, vos sites et vos crédits achetés encore valables sont conservés."],
  ["abonnement", "Puis-je résilier mon abonnement ?", "Oui. Les modalités de résiliation seront indiquées dans les conditions générales, publiées avec les formules."],
  ["abonnement", "Y a-t-il des frais supplémentaires ?", "Certains services externes se paient à part, comme le nom de domaine d'un client, acheté chez le registraire de votre choix. Tout coût supplémentaire est indiqué clairement avant utilisation."],
  // Sécurité & confidentialité
  ["securite", "Mes données commerciales sont-elles protégées ?", "Oui. Les échanges avec Websolt sont chiffrés (HTTPS), les données sont hébergées sur une base sécurisée, et chaque compte n'accède qu'à ses propres données."],
  ["securite", "Mes prospects sont-ils visibles par les autres utilisateurs ?", "Non. Vos données commerciales restent privées : seules les personnes de votre équipe, si vous en créez une, y ont accès."],
  ["securite", "Que deviennent mes données si je résilie mon abonnement ?", "Leur conservation après résiliation sera définie dans la politique de confidentialité et les conditions générales. Vous pouvez à tout moment supprimer vos prospects et vos documents depuis l'outil."],
  ["securite", "Est-ce que Websolt peut accéder à mes emails ?", "Non. Websolt n'a aujourd'hui aucun accès à votre messagerie. Si la connexion à une messagerie est proposée, elle ne se fera qu'avec votre autorisation, et les accès demandés seront clairement expliqués."],
];

export const FAQ_ITEMS: FaqItem[] = list.map(([category, q, a], i) => ({ id: `q${i + 1}`, category, q, a }));
