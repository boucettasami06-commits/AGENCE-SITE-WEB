import { inCategory } from "./types";

export const CONSEILS = inCategory("conseils", [
  ["premier-client", "faire", "Comment trouver mon premier client ?", `
1. Choisissez **une ville et un métier** que vous connaissez : votre discours sera plus précis.
2. Repérez une vingtaine de commerces sans site.
3. Préparez une démo pour les plus prometteurs seulement, afin d'économiser vos jetons.
4. Appelez ou passez les voir en dehors de leurs heures d'affluence, puis envoyez le lien.
5. Notez chaque réponse et relancez à la date prévue.
Regardez vos résultats après une série d'appels, puis changez une chose à la fois : horaire, accroche ou métier.`, "debuter premier vente client conseil methode"],
  ["fixer-prix", "comprendre", "À quel prix vendre un site ?", `
C'est vous qui décidez. Pour fixer votre prix, additionnez votre temps (rendez-vous, textes, photos, corrections), vos frais et votre marge, puis comparez avec les offres de votre région. Précisez toujours ce qui est compris :
- le site et le nombre de modifications ;
- le nom de domaine et sa durée ;
- la maintenance, au forfait ou par mois.
Le « prix de vente estimé » de l'explorateur n'est qu'un repère.`, "tarif combien vendre prix site facturer maintenance"],
  ["objection-instagram", "faire", "Le commerçant dit « J'ai déjà Facebook / Instagram »", `
Ne critiquez pas ce qu'il fait. Montrez ce qu'un site ajoute : une adresse à son nom, ses horaires et ses prix au même endroit, accessible sans compte, trouvable sur Google. Proposez de regarder ensemble ce qu'un client voit quand il cherche son nom, puis ouvrez la démo. D'autres réponses sont dans les [scripts](/app/scripts).`, "objection reponse refus reseaux sociaux convaincre"],
  ["objection-prix", "faire", "Le commerçant trouve que c'est trop cher", `
Demandez d'abord à quoi il compare. Reprenez ensuite ce qui est compris, et proposez une version plus simple ou un paiement en deux fois plutôt qu'une remise immédiate. S'il n'a pas le budget, convenez d'une date de rappel et planifiez-la sur la fiche.`, "objection cher budget negociation remise"],
  ["pas-de-reponse", "faire", "Personne ne répond à mes messages, que faire ?", `
- Vérifiez dans la fiche si le lien a été ouvert : vous saurez si c'est le message ou la démo qui bloque.
- Raccourcissez : qui vous êtes, ce que vous avez préparé, le lien, une question simple.
- Changez de moyen : un appel ou une visite marche souvent mieux auprès d'un commerce de proximité.
- Relancez une ou deux fois, à quelques jours d'intervalle, puis arrêtez.`, "relance silence reponse aucun retour message"],
  ["avant-livraison", "faire", "Que vérifier avant de livrer un site ?", `
- Nom, adresse, téléphone et e-mail exacts : appelez le numéro affiché.
- Horaires et prix validés par le commerçant, par écrit.
- Aucun texte d'exemple restant, aucune photo sans droits.
- Mentions légales complétées.
- Site testé sur téléphone et ordinateur, avec et sans « www ».
- Un essai du formulaire de contact.
- Devis accepté et acompte reçu.`, "checklist livraison verifier client controle"],
  ["contrat", "comprendre", "Faut-il un contrat avec mes clients ?", `
Un devis accepté fixe l'essentiel, mais des conditions écrites évitent beaucoup de litiges : délais, modifications comprises, propriété du nom de domaine, durée de l'hébergement, maintenance, résiliation. Websolt ne fournit pas de contrat type. Faites relire le vôtre par un professionnel du droit.`, "contrat cgv juridique litige client signature"],
  ["statut-entreprise", "comprendre", "Dois-je créer une entreprise pour vendre des sites ?", `
En règle générale, une activité de vente régulière doit être déclarée, et vos factures doivent comporter vos informations d'entreprise. Les formalités dépendent de votre pays et de votre situation. En France, renseignez-vous auprès de l'Urssaf ou du guichet unique des entreprises ; en Suisse, auprès de votre caisse de compensation AVS. Websolt ne remplace pas ce conseil.`, "auto entrepreneur micro entreprise siret societe declarer"],
]);

export const DEPANNAGE = inCategory("depannage", [
  ["page-ne-charge-pas", "probleme", "Une page ne charge pas, reste blanche ou affiche une erreur", `
1. Rechargez la page.
2. Vérifiez votre connexion en ouvrant un autre site.
3. Ouvrez Websolt en navigation privée : si cela marche, videz le cache et désactivez vos extensions une par une.
4. Mettez votre navigateur à jour, ou essayez-en un autre.
5. Essayez un autre réseau, par exemple le partage de connexion du téléphone.
Si l'erreur continue, contactez-nous avec l'adresse de la page, l'heure et une capture d'écran.`, "bug bloque plante blanche erreur 500 chargement marche pas"],
  ["trop-de-demandes", "probleme", "« Trop de demandes en peu de temps »", `
Une protection limite le nombre d'actions rapprochées pour garder le service disponible. Attendez une dizaine de minutes, puis reprenez. Pour l'inscription, la démo ou le mot de passe, l'attente peut aller jusqu'à une heure. Un réseau partagé (bureau, Wi-Fi public) peut atteindre cette limite plus vite.`, "limite 429 bloque attendre protection"],
  ["pas-enregistre", "probleme", "Mes modifications ne sont pas enregistrées", `
Certaines zones demandent un clic : « Enregistrer les notes » sur une fiche, « Enregistrer » sur un devis. Attendez le message de confirmation avant de quitter la page. Si « Enregistrement impossible » s'affiche, copiez votre texte, rechargez la page et recommencez. Évitez aussi d'ouvrir la même fiche dans deux onglets : le dernier enregistrement remplace l'autre.`, "sauvegarde perdu modification enregistrer"],
  ["recuperer-supprime", "probleme", "J'ai supprimé quelque chose par erreur", `
Les suppressions sont définitives, il n'y a pas de corbeille. Selon le cas :
- **prospect** : réimportez-le sans payer de nouveau ; ses notes et démos sont perdues ;
- **démo** : recréez-la, ce qui utilise un jeton ;
- **événement du calendrier** : recréez-le.
Si vous avez exporté votre espace, le fichier JSON contient les anciennes informations. Un export régulier est la meilleure protection.`, "restaurer corbeille annuler supprime recuperer"],
  ["traduction-auto", "probleme", "Des textes ou des boutons sont bizarres, ou un clic ne marche plus", `
La traduction automatique du navigateur (Chrome, Safari) modifie la page et peut casser des boutons. Désactivez-la pour websolt.app, puis rechargez. Essayez aussi sans extension de correction, de remplissage automatique ou de blocage de publicité.`, "traduction safari chrome bouton clic bizarre extension"],
  ["affichage-mobile", "probleme", "L'affichage est coupé sur mon téléphone", `
Remettez le zoom de la page à 100 %, tournez l'appareil ou faites défiler horizontalement les onglets et les tableaux. Sur téléphone, le menu du haut défile aussi de gauche à droite. Pour les grands tableaux et l'éditeur, un ordinateur reste plus pratique.`, "responsive ecran petit zoom telephone coupe"],
  ["lenteur", "probleme", "Websolt est lent sur mon appareil", `
Fermez les onglets inutiles, mettez le navigateur à jour et basculez la planète sur « Plan détaillé ». Les démos Immersif demandent plus de puissance : sur un appareil ancien, préférez Signature. Vous pouvez aussi activer « réduire les animations » dans les réglages de votre appareil.`, "lent rame ralenti performance freeze"],
  ["bonne-demande", "faire", "Comment demander de l'aide efficacement ?", `
Pour une réponse rapide, indiquez :
- l'e-mail de votre compte ;
- la page concernée et ce que vous vouliez faire ;
- le message d'erreur exact ;
- la date et l'heure ;
- votre appareil et votre navigateur ;
- une capture d'écran, si possible.
! N'envoyez jamais votre mot de passe ni votre numéro de carte : l'équipe ne vous les demandera pas.`, "support contact assistance aide ticket probleme"],
  ["proposer-idee", "faire", "Comment signaler un bug ou proposer une idée ?", `
Utilisez le bloc « Écrire à l'équipe » en bas du centre d'aide, s'il est affiché, en choisissant le bon sujet. Décrivez ce que vous attendiez et ce qui s'est passé, ou le besoin derrière votre idée.`, "bug suggestion amelioration fonctionnalite idee signaler"],
]);
