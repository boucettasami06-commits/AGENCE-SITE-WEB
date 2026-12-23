/**
 * Checklist de validation de l'environnement bêta : chaque test porte un identifiant stable, un intitulé et ce qu'on
 * doit observer. Son statut (réussi, échoué, à vérifier) et son commentaire sont gardés en base (beta_checks).
 */
export interface BetaCheckItem {
  id: string;
  label: string;
  expect: string;
}
export interface BetaCheckGroup {
  title: string;
  items: BetaCheckItem[];
}

const PLANS = [
  ["starter", "Starter", "100 prospects et 20 générations"],
  ["pro", "Pro", "500 prospects et 100 générations"],
  ["business", "Business", "1 500 prospects et 300 générations"],
] as const;

export const BETA_CHECKS: BetaCheckGroup[] = [
  {
    title: "Abonnements et paiements",
    items: [
      ...PLANS.map(([id, name, quota]) => ({ id: `abo:${id}`, label: `Souscription à l'offre ${name}`, expect: `Paiement accepté : abonnement actif, ${quota} crédités.` })),
      { id: "pay:refuse", label: "Paiement refusé", expect: "Rien ne change sur le compte : ni offre, ni crédits." },
      { id: "pay:attente", label: "Paiement en attente", expect: "Rien n'est accordé tant que le paiement n'est pas confirmé." },
      { id: "abo:starter-pro", label: "Passage de Starter à Pro", expect: "Offre Pro active, droits Pro ouverts aussitôt, crédits Pro crédités." },
      { id: "abo:pro-business", label: "Passage de Pro à Business", expect: "Offre Business active, droits Business ouverts aussitôt." },
      { id: "abo:retour", label: "Retour à une offre inférieure", expect: "Droits de l'offre inférieure appliqués aussitôt ; les données restent." },
      { id: "abo:renouvellement", label: "Renouvellement mensuel", expect: "Nouvelle période, crédits du mois crédités, prospects restants reportés, générations remises à zéro." },
      { id: "abo:echec", label: "Échec du renouvellement", expect: "Abonnement en impayé : les droits payants se ferment, les données restent." },
      { id: "abo:resiliation", label: "Résiliation", expect: "L'offre reste active jusqu'à la fin de la période, puis s'arrête sans nouveau débit." },
      { id: "abo:expiration", label: "Expiration", expect: "Compte sans abonnement : accès découverte, données conservées." },
      { id: "abo:reactivation", label: "Réactivation", expect: "Nouvel abonnement actif après une expiration, crédits crédités." },
    ],
  },
  {
    title: "Droits, flous et verrous",
    items: [
      ...PLANS.flatMap(([id, name]) => [
        { id: `droits:${id}:pages`, label: `${name} : pages ouvertes et pages verrouillées`, expect: "Conformes à la matrice des droits : rien d'accessible n'est flouté, rien de verrouillé n'est ouvert." },
        { id: `droits:${id}:url`, label: `${name} : accès direct par l'adresse`, expect: "Une page verrouillée ouverte par son adresse affiche le verrou, pas le contenu." },
        { id: `droits:${id}:serveur`, label: `${name} : actions refusées par le serveur`, expect: "Une action hors de l'offre est refusée côté serveur, même sans passer par le bouton." },
        { id: `droits:${id}:message`, label: `${name} : message de montée en gamme`, expect: "Le verrou nomme l'offre réellement requise." },
      ]),
      { id: "droits:modeles", label: "Modèles de sites par offre", expect: "Starter : un seul modèle parmi trois ; Pro : les trois ; Business : tous les modèles et tous les métiers." },
      { id: "droits:immediat", label: "Mise à jour immédiate après un changement d'offre", expect: "Les droits suivent l'offre dès la page suivante, sans reconnexion." },
    ],
  },
  {
    title: "Crédits",
    items: [
      { id: "credits:prospect", label: "Débit d'un crédit par prospect enregistré", expect: "Un nouveau prospect exploitable enregistré = un crédit prospect." },
      { id: "credits:doublon", label: "Aucun débit pour un doublon ou une fiche inexploitable", expect: "Commerce déjà présent ou sans téléphone : aucun crédit débité." },
      { id: "credits:double", label: "Aucun double débit", expect: "Rejouer la même arrivée ne débite rien." },
      { id: "credits:generation", label: "Débit d'une génération après un site créé", expect: "Un site créé à partir d'un modèle = un crédit de génération." },
      { id: "credits:modification", label: "Aucun débit pour modifier un site existant", expect: "Modifier ou republier un site ne consomme rien." },
      { id: "credits:echec", label: "Aucun débit après une génération échouée", expect: "Une génération refusée ou en erreur ne consomme rien." },
      { id: "credits:pack-prospects", label: "Pack de crédits prospects", expect: "Paiement accepté : le pack crédite le portefeuille prospects, pas l'autre." },
      { id: "credits:pack-generations", label: "Pack de générations", expect: "Paiement accepté : le pack crédite le portefeuille générations, pas l'autre." },
      { id: "credits:historique", label: "Solde et historique", expect: "Chaque mouvement apparaît dans « Mes crédits » avec le bon solde." },
      { id: "credits:epuises", label: "Crédits épuisés", expect: "L'ajout de prospects s'arrête au solde, avec un message clair ; les données restent accessibles." },
    ],
  },
  {
    title: "Arrivée des prospects",
    items: [
      { id: "arrivee:10", label: "Arrivée de 10 prospects", expect: "10 trouvés, 10 enregistrés, 10 crédits." },
      { id: "arrivee:50", label: "Arrivée de 50 prospects", expect: "50 trouvés, 50 enregistrés, 50 crédits." },
      { id: "arrivee:100", label: "Arrivée de 100 prospects", expect: "100 enregistrés si le solde le permet, sinon arrêt au solde." },
      { id: "arrivee:500", label: "Arrivée de 500 prospects", expect: "500 enregistrés si le solde le permet, sinon arrêt au solde." },
      { id: "arrivee:limite", label: "Arrivée supérieure à la limite", expect: "Enregistrement jusqu'au solde, le reste laissé de côté, message de limite." },
      { id: "arrivee:villes", label: "Plusieurs villes et plusieurs métiers", expect: "Les prospects sont répartis par ville et par métier, et rangés sous leur ville." },
      { id: "arrivee:familles", label: "Sans site, avec site, réseaux sociaux seuls, plateforme de réservation", expect: "Chaque prospect est rangé dans la bonne famille ; une page Instagram, Facebook ou une plateforme ne compte pas comme un site." },
      { id: "arrivee:incomplets", label: "Fiches incomplètes", expect: "Écartées avant l'enregistrement, sans débit." },
      { id: "arrivee:doublons", label: "Doublons et prospects déjà présents", expect: "Non enregistrés une seconde fois, sans débit." },
    ],
  },
  {
    title: "Sécurité",
    items: [
      { id: "secu:admin", label: "Commandes réservées à l'administrateur", expect: "Un compte client ou un visiteur ne peut ni lire ni lancer une commande bêta." },
      { id: "secu:vrais-comptes", label: "Aucune commande sur un vrai compte", expect: "Une commande bêta qui vise un vrai compte est refusée par la base." },
      { id: "secu:paiement", label: "Aucun paiement réel", expect: "Depuis un compte de test, aucun lien de paiement Whop n'est créé." },
      { id: "secu:email", label: "Aucun e-mail réel", expect: "L'envoi d'un devis ou d'une facture par e-mail est refusé depuis un compte de test." },
      { id: "secu:stats", label: "Statistiques de production", expect: "Les comptes de test ne comptent ni dans les abonnés, ni dans le revenu, ni dans la consommation." },
      { id: "secu:journal", label: "Journal des actions", expect: "Chaque commande et chaque simulation y figure, avec son auteur et son résultat." },
      { id: "secu:remise-a-zero", label: "Remise à zéro", expect: "Le compte de test est vidé (prospects, sites, crédits, abonnement) ; aucun autre compte n'est touché." },
    ],
  },
];

export const CHECK_IDS = BETA_CHECKS.flatMap((g) => g.items.map((i) => i.id));
