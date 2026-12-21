/**
 * Conditions générales d'utilisation et de vente de Websolt (version de travail).
 * Les articles marqués « review » doivent être validés par un juriste spécialisé SaaS
 * (droit suisse ; droit français et européen pour les utilisateurs qui y sont soumis ; consommation ;
 * abonnements et paiements récurrents ; données personnelles ; sources de données) avant leur entrée en vigueur.
 * Toute modification du texte demande un nouveau numéro de version : l'acceptation enregistre la version et l'empreinte du texte.
 */

export const TERMS_VERSION = "2026-12-projet";
/** Les conditions ne sont pas encore en vigueur : aucune souscription ne les fait accepter tant que ce drapeau est vrai. */
export const TERMS_DRAFT = true;

export const TERMS_CHECKBOX =
  "J'accepte les Conditions générales de Websolt et reconnais avoir pris connaissance des règles applicables aux crédits et à la disponibilité des prospects.";

export interface TermsArticle {
  id: string;
  title: string;
  paragraphs: string[];
  list?: string[];
  /** À faire valider par un juriste avant l'entrée en vigueur. */
  review?: string;
}

export const TERMS: TermsArticle[] = [
  {
    id: "objet",
    title: "Objet",
    paragraphs: [
      "Les présentes conditions régissent l'utilisation du service Websolt, logiciel en ligne d'aide à la prospection commerciale, de gestion de la relation client et de création de sites de démonstration, ainsi que la souscription de ses offres payantes et l'achat de crédits.",
      "En cas de contradiction, les dispositions légales impératives applicables à l'utilisateur prévalent sur les présentes conditions.",
    ],
  },
  {
    id: "offres",
    title: "Offres et quotas",
    paragraphs: [
      "Chaque offre comprend un quota mensuel de crédits prospects, un quota mensuel de crédits de génération de sites et un ensemble de fonctionnalités, présentés sur la page des offres avant la souscription. L'offre Starter donne accès à un seul modèle de site, choisi par l'utilisateur parmi les trois proposés, pour toute la durée de l'offre. Le prix, la périodicité, les taxes applicables et les fonctionnalités incluses sont indiqués avant tout paiement.",
      "Les quantités annoncées sont des plafonds mensuels : « Jusqu'à X prospects par mois, selon les critères de recherche et la disponibilité des données ».",
    ],
  },
  {
    id: "disponibilite",
    title: "Disponibilité et livraison des prospects",
    paragraphs: [
      "Les abonnements Websolt donnent accès à une capacité mensuelle maximale de recherche et d'enregistrement de prospects, dans la limite du quota prévu par l'offre souscrite.",
      "Les quantités annoncées correspondent à un plafond mensuel et ne constituent pas une garantie de disponibilité d'un nombre déterminé de prospects.",
      "Le nombre de prospects effectivement identifiés et enregistrés dépend notamment des secteurs d'activité sélectionnés, des zones géographiques, des critères de recherche, de la disponibilité des informations auprès des sources consultées et de leur pertinence.",
      "Websolt ne garantit donc pas que l'intégralité du quota mensuel puisse être utilisée au cours d'une période donnée.",
      "Les crédits ne sont débités que pour les nouveaux prospects répondant aux critères de validation et effectivement enregistrés dans l'espace CRM de l'utilisateur. Les doublons et les résultats non exploitables ne donnent pas lieu à une consommation de crédits.",
      "Lorsque les résultats disponibles sont insuffisants, Websolt peut proposer à l'utilisateur d'élargir ses critères de recherche ou ses zones géographiques, sans effectuer de modification sans son accord.",
    ],
    review: "Clause de non-garantie de volume : vérifier sa validité face aux règles de protection des consommateurs et de transparence des prix.",
  },
  {
    id: "credits",
    title: "Fonctionnement des crédits",
    paragraphs: ["Les règles suivantes s'appliquent aux crédits ; elles sont également consultables à tout moment dans l'espace utilisateur, page « Mes crédits »."],
    list: [
      "Les crédits prospects et les crédits de génération sont deux unités distinctes, qui ne sont pas convertibles l'une dans l'autre.",
      "Un crédit prospect est consommé pour chaque nouveau prospect unique, qualifié et enregistré ; un doublon ou la consultation d'un prospect déjà enregistré ne consomme rien. Un crédit de génération correspond à l'utilisation d'un modèle Websolt pour une génération complète réussie d'un site (nouveau site, ou remplacement d'un site par un autre modèle) ; les modifications d'un site déjà créé ne consomment pas de crédit.",
      "Les crédits mensuels sont attribués à chaque renouvellement de l'abonnement. Les crédits prospects mensuels non utilisés sont reportés pendant 3 mois au plus, dans la limite de deux fois le quota mensuel de l'offre ; au-delà, ils expirent. Les crédits de génération mensuels ne sont pas reportés.",
      "Les crédits achetés séparément sont distincts des crédits mensuels et restent valables pendant la durée annoncée avant l'achat (12 mois à compter de l'achat, sauf indication contraire). Ils ne sont pas supprimés en cas de changement d'offre.",
      "Les crédits inclus dans l'abonnement sont consommés en priorité, puis les crédits reportés, puis les crédits achetés ; à rang égal, ceux qui expirent le plus tôt sont utilisés d'abord.",
      "Une génération échouée ou un prospect non qualifié n'est pas facturé en crédits.",
      "Lorsqu'un solde est épuisé, seule l'action qui nécessite ces crédits est bloquée : la consultation du CRM et des sites déjà générés reste possible.",
      "Les crédits n'ont pas de valeur monétaire, ne sont ni remboursables en espèces ni cessibles, sauf disposition légale impérative contraire.",
    ],
    review: "Expiration des crédits, absence de remboursement et sort des crédits en cas de résiliation : à valider (droit de la consommation suisse, français et européen).",
  },
  {
    id: "sources",
    title: "Sources de données",
    paragraphs: [
      "Les informations relatives aux entreprises proviennent de sources externes et de services de données accessibles à Websolt.",
      "Websolt ne garantit pas l'exactitude, l'exhaustivité ou l'actualisation permanente de toutes les informations provenant de ces sources.",
      "Certaines données peuvent être indisponibles, incomplètes ou temporairement inaccessibles en raison de restrictions techniques, de modifications des services tiers ou de limitations indépendantes de Websolt.",
      "Websolt s'engage à mettre en œuvre des moyens raisonnables pour maintenir le fonctionnement du service et informer les utilisateurs des interruptions importantes.",
      "L'utilisateur reste responsable de l'usage qu'il fait des coordonnées des entreprises, notamment au regard des règles applicables à la prospection commerciale et à la protection des données personnelles.",
    ],
    review: "Conditions d'utilisation des sources (licences, bases publiques, services tiers) et règles de prospection B2B (LCD suisse, CNIL, RGPD) : à valider.",
  },
  {
    id: "evolution",
    title: "Évolution des sources et des fonctionnalités",
    paragraphs: [
      "Les sources de données et les fonctionnalités du service peuvent évoluer pour des raisons techniques, contractuelles ou réglementaires.",
      "Toute modification substantielle affectant les droits ou obligations des utilisateurs est communiquée conformément aux règles applicables et aux présentes conditions, avant son entrée en vigueur.",
    ],
    review: "Délai et modalités d'information, droit de résilier en cas de modification substantielle : à préciser.",
  },
  {
    id: "abonnement",
    title: "Abonnement, paiement, renouvellement et résiliation",
    paragraphs: [
      "Les abonnements sont payables d'avance, par période mensuelle, auprès du prestataire de paiement indiqué lors de la souscription. Ils se renouvellent automatiquement à chaque échéance, sauf résiliation.",
      "L'utilisateur peut résilier son abonnement à tout moment ; la résiliation prend effet à la fin de la période en cours, jusqu'à laquelle les fonctionnalités et les crédits restent utilisables.",
      "En cas de changement d'offre, les quotas et plafonds de report de la nouvelle offre s'appliquent à partir du renouvellement suivant, selon les conditions présentées lors du changement.",
    ],
    review: "Droit de rétractation des consommateurs (14 jours dans l'UE) et renonciation pour un service exécuté immédiatement, rappel avant renouvellement, résiliation en ligne : à valider.",
  },
  {
    id: "acceptation",
    title: "Acceptation des conditions",
    paragraphs: [
      `Lors de la souscription, l'utilisateur coche une case non précochée : « ${TERMS_CHECKBOX} »`,
      "Websolt conserve l'identifiant du compte, la date et l'heure de l'acceptation, la version exacte des conditions acceptées et l'empreinte de leur texte, à titre de preuve.",
      "Les présentes conditions restent accessibles en permanence depuis le pied de page du site et depuis l'espace utilisateur.",
    ],
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    paragraphs: [
      "Websolt fournit le service avec diligence, selon une obligation de moyens. Les estimations affichées dans l'outil (chiffre d'affaires, nombre de ventes, taux de conversion) sont des aides à la décision et ne constituent jamais une garantie de résultat.",
      "Aucune disposition des présentes conditions ne limite ni n'exclut la responsabilité de Websolt dans les cas où la loi l'interdit, ni les droits que l'utilisateur tient des dispositions légales impératives.",
    ],
    review: "Étendue des limitations de responsabilité selon que l'utilisateur est professionnel ou consommateur : à valider.",
  },
  {
    id: "donnees",
    title: "Données personnelles",
    paragraphs: [
      "Websolt traite les données personnelles des utilisateurs et les données saisies dans le CRM pour fournir le service. Les finalités, durées de conservation, destinataires et droits des personnes sont décrits dans la politique de confidentialité.",
    ],
    review: "Politique de confidentialité à rédiger et à publier (nLPD suisse, RGPD), y compris le rôle de Websolt (responsable ou sous-traitant) pour les données du CRM.",
  },
  {
    id: "droit",
    title: "Droit applicable et litiges",
    paragraphs: [
      "Les présentes conditions sont soumises au droit suisse, sous réserve des dispositions impératives plus protectrices du pays de résidence habituelle de l'utilisateur consommateur.",
    ],
    review: "Choix du droit et du for, médiation de la consommation pour les utilisateurs français : à valider.",
  },
];

/** Texte brut des conditions : c'est lui dont l'empreinte est conservée à l'acceptation. */
export function termsText(): string {
  return [
    `Conditions générales Websolt — version ${TERMS_VERSION}`,
    ...TERMS.map((a, i) => [`${i + 1}. ${a.title}`, ...a.paragraphs, ...(a.list ?? []).map((x) => `- ${x}`)].join("\n")),
  ].join("\n\n");
}
