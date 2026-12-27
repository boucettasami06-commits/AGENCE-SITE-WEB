import { DEFAULT_PACKS } from "../billing/engine";
import { DEFAULT_PLANS, IMPORT_MAX, planById, priceLabel, type PlanId } from "../billing/plans";
import { firstMonthCents, LAUNCH_OFFER } from "../billing/promo";
import { inCategory } from "./types";

/**
 * Les prix et les volumes ci-dessous sont lus dans les offres de référence : un tarif changé là-bas change ici.
 * À l'ouverture des abonnements en ligne, vider SOON (une seule ligne) et relire les réponses « resilier » et « facture-websolt ».
 */
export const SOON = "! Les abonnements en ligne ne sont pas encore ouverts : aucun achat n'est possible pour le moment.";

const n = (x: number) => x.toLocaleString("fr-FR");
const offer = (id: PlanId, note = "") => {
  const p = planById(DEFAULT_PLANS, id);
  return `- **${p.name}**, ${priceLabel(p.priceCents)} par mois : ${p.features.users} utilisateur${p.features.users > 1 ? "s" : ""}, ${n(p.generationQuota)} jetons et ${n(p.prospectQuota)} crédits CRM${note}`;
};
const pro = planById(DEFAULT_PLANS, "pro");
const packs = (w: "generation" | "prospect") => DEFAULT_PACKS.filter((p) => p.wallet === w).map((p) => `${n(p.quantity)} pour ${priceLabel(p.priceCents)}`).join(", ");

export const ABONNEMENT = inCategory("abonnement", [
  ["prix", "comprendre", "Combien coûte Websolt ? Les prix des offres", `
Trois offres mensuelles, prix TTC :
${offer("starter", ", un style de site au choix")}
${offer("pro", ", les trois styles, devis et factures, calendrier, équipe")}
${offer("business", ", tous les métiers et toutes les automatisations")}
Le détail est dans le [tableau comparatif](/app/abonnement) et sur la page [Offres](/offres).
${SOON}`, "nombre de sites par mois tarif prix cout cher abonnement mensuel combien euros"],
  ["choisir-offre", "comprendre", "Quelle offre choisir ?", `
- **Starter** si vous travaillez seul et débutez : prospects, statuts, notes, objectif et sites, sans devis, calendrier ni équipe.
- **Pro** si vous vendez régulièrement ou à plusieurs : devis et factures, rendez-vous, clients, statistiques, commissions et les trois styles.
- **Business** si vous êtes une petite agence, si vous visez le sport, l'automobile, l'hébergement, l'immobilier ou les services, ou s'il vous faut plus de volume.`, "comparer difference starter pro business conseil"],
  ["promo", "comprendre", "Comment fonctionne l'offre de lancement ?", `
Tant qu'elle est affichée, elle concerne uniquement l'offre Pro : ${priceLabel(firstMonthCents(pro.priceCents, LAUNCH_OFFER))} le premier mois au lieu de ${priceLabel(pro.priceCents)}, puis le prix habituel. Elle s'applique à un nouvel abonnement. Starter et Business gardent leur prix.`, "reduction promotion remise code promo lancement"],
  ["jetons-credits", "comprendre", "Quelle différence entre jetons et crédits CRM ?", `
- **1 jeton** (pièce bleue) = 1 site généré.
- **1 crédit CRM** (pièce verte) = 1 nouveau prospect importé.
Les deux soldes sont séparés et ne se convertissent pas l'un dans l'autre. Ils s'affichent en haut à droite de chaque page.`, "jeton credit difference monnaie solde piece"],
  ["gratuit", "comprendre", "Quelles actions ne coûtent rien ?", `
Chercher et filtrer des commerces, consulter la carte et les fiches, ajouter un prospect à la main, réimporter un commerce déjà connu, modifier et publier un site, faire des devis, utiliser le calendrier et exporter vos données. Un import est limité à ${n(IMPORT_MAX)} commerces à la fois.`, "gratuit sans credit inclus illimite"],
  ["report", "comprendre", "Les jetons et crédits non utilisés sont-ils reportés ?", `
Non pour ceux de votre offre : à chaque renouvellement, le solde inclus revient à son niveau de départ. Oui pour ceux que vous achetez en pack : ils s'ajoutent et restent valables 12 mois. Le solde inclus est toujours utilisé en premier.`, "expiration reporter mois suivant cumul perdre reste"],
  ["packs", "faire", "Comment ajouter des jetons ou des crédits ?", `
Cliquez sur votre solde en haut à droite, ou ouvrez [Mes achats](/app/abonnement).
- Jetons : ${packs("generation")}.
- Crédits CRM : ${packs("prospect")}.
C'est un paiement unique, valable 12 mois et conservé si vous changez d'offre. Dans une équipe, seul le responsable peut acheter.
${SOON}`, "acheter pack supplementaire recharger plus"],
  ["solde-vide", "probleme", "Je n'ai plus de jetons ou de crédits", `
Seule l'action concernée est bloquée : vos prospects et vos sites restent accessibles et modifiables. Vous pouvez attendre le renouvellement (date sur la page [Mes achats](/app/abonnement)), ajouter un pack ou changer d'offre. Sans crédit CRM, l'ajout manuel d'un prospect reste possible.`, "plus de credit credits jeton jetons epuise zero solde plus bloque recharge"],
  ["solde-infini", "comprendre", "Pourquoi mon solde affiche-t-il « ∞ » ?", `
Les offres ne sont pas encore lancées pour votre compte, ou vous êtes dans l'espace de démonstration : rien n'est décompté pour le moment.`, "infini illimite solde symbole"],
  ["solde-incorrect", "probleme", "Mon solde ne correspond pas à ce que j'attendais", `
Ouvrez [Jetons et crédits](/app/credits), rubrique « Historique » : chaque attribution, import, site, achat ou expiration y figure avec sa date. Vérifiez dans l'ordre :
1. un renouvellement récent, qui remet le solde inclus à son niveau de départ ;
2. l'activité d'un autre membre de l'équipe ;
3. l'expiration d'un pack (12 mois) ou d'un bonus ;
4. un site en attente qui s'est ouvert avec votre abonnement.
Une ligne reste inexpliquée ? Contactez-nous avec sa date et son libellé.`, "erreur debit double compte historique credit disparu"],
  ["changer-offre", "comprendre", "Puis-je changer d'offre ?", `
Oui, depuis la page [Mes achats](/app/abonnement). Vos prospects, vos sites et vos packs encore valables sont conservés. Les conditions exactes (date d'effet, prix) s'affichent avant de confirmer.
En passant à une offre inférieure, les pages qu'elle ne contient pas se ferment, sans effacer leur contenu. Vérifiez aussi le nombre d'utilisateurs.
${SOON}`, "upgrade downgrade passer pro business monter baisser"],
  ["resilier", "comprendre", "Comment résilier ? Y a-t-il un engagement ?", `
Les offres sont mensuelles et résiliables à tout moment. La résiliation prend effet à la fin du mois déjà payé : vous gardez l'accès jusque-là. Sans résiliation, l'abonnement se renouvelle automatiquement chaque mois.
Le paiement étant géré par Whop, la marche à suivre exacte sera indiquée à l'ouverture des abonnements.`, "annuler arreter desabonner engagement stop"],
  ["remboursement", "comprendre", "Puis-je être remboursé ?", `
Les jetons et crédits n'ont pas de valeur en argent et ne sont pas remboursables, sauf si la loi l'impose. Selon votre pays et votre statut, vous pouvez avoir un droit de rétractation. Les règles applicables sont celles des [conditions générales](/conditions) présentées au moment du paiement. En cas d'erreur de prélèvement, contactez-nous avec la date et le montant.`, "rembourser retractation argent litige"],
  ["paiement-comment", "comprendre", "Comment se passe le paiement ?", `
Vous choisissez une offre, acceptez les conditions générales, puis payez sur la page sécurisée de Whop. Votre solde est mis à jour dès que Whop confirme le paiement. Il faut un compte Websolt : l'espace de démonstration ne permet pas de payer.
${SOON}`, "carte bancaire whop payer moyen paiement"],
  ["paiement-echoue", "probleme", "Mon paiement est refusé", `
1. Vérifiez le numéro, la date et le code de la carte, puis la validation demandée par votre banque.
2. Vérifiez le plafond et l'autorisation des paiements en ligne ou à l'étranger.
3. Essayez une autre carte ou un autre navigateur.
4. **Avant de recommencer**, regardez si un débit apparaît, pour ne pas payer deux fois.
« Le service de paiement n'a pas répondu » signifie que rien n'a été débité.
${SOON}`, "carte refusee echec banque 3d secure erreur paiement"],
  ["paye-pas-actif", "probleme", "J'ai payé mais mon offre n'est pas active", `
1. Attendez quelques minutes : l'offre s'active quand Whop confirme le paiement.
2. Rechargez la page [Mes achats](/app/abonnement).
3. Vérifiez que vous êtes connecté au compte utilisé pour payer (Google et e-mail peuvent être deux comptes différents).
4. Toujours rien ? Contactez-nous avec l'e-mail du compte, la date et la référence du paiement. N'envoyez jamais votre numéro de carte.`, "paiement effectue abonnement pas actif attente confirme"],
  ["impaye", "probleme", "Que se passe-t-il si un renouvellement échoue ?", `
Tant que le paiement n'est pas régularisé, votre compte peut repasser en accès limité, comme un compte sans abonnement. Vos données sont conservées. Mettez à jour votre moyen de paiement chez Whop, puis rechargez Websolt une fois le paiement confirmé.`, "impaye echec renouvellement carte expiree suspendu"],
  ["facture-websolt", "comprendre", "Où trouver la facture de mon abonnement Websolt ?", `
Le paiement passe par Whop, qui gère les justificatifs. L'emplacement exact sera précisé à l'ouverture des abonnements. À ne pas confondre avec [Devis et factures](/app/documents), qui contient les documents que **vous** faites pour vos clients.`, "recu justificatif facture abonnement comptabilite tva"],
  ["frais-en-plus", "comprendre", "Y a-t-il des frais en plus de l'abonnement ?", `
Côté Websolt, seulement les packs que vous choisissez d'acheter. À l'extérieur : le nom de domaine de chaque client (à l'année, chez son fournisseur), une messagerie professionnelle s'il en veut une, et vos propres appels ou SMS.`, "cache supplementaire cout domaine hebergement"],
  ["annuel", "comprendre", "Existe-t-il un abonnement annuel ou un tarif sur mesure ?", `
Non, les offres sont mensuelles et le nombre d'utilisateurs va jusqu'à ${planById(DEFAULT_PLANS, "business").features.users}. Si vos besoins dépassent l'offre Business, vous pouvez ajouter des packs, ou nous écrire pour en parler.`, "an annee entreprise sur mesure volume reduction"],
]);

export const PARRAINAGE = inCategory("parrainage", [
  ["parrainage-principe", "comprendre", "Comment fonctionne le parrainage ?", `
1. Copiez votre lien personnel dans [Parrainage](/app/parrainage).
2. Votre invité l'ouvre et crée un **nouveau** compte dans les 30 jours, sur le même navigateur.
3. À son premier abonnement payé, il reçoit un cadeau de bienvenue en jetons et crédits bonus.
4. Votre récompense est validée 14 jours après, si vous avez vous-même un abonnement actif.
Les montants en vigueur sont affichés sur la page Parrainage. Le lien fonctionne déjà, mais les récompenses démarrent à l'ouverture des abonnements.`, "parrain inviter ami recompense lien affiliation"],
  ["parrainage-gain", "comprendre", "Que gagne-t-on ?", `
- **Avec Starter** : une réduction, au choix sur votre prochaine facture Starter ou sur votre premier mois Pro.
- **Avec Pro ou Business** : des jetons et crédits CRM bonus, ajoutés à votre solde pour quelques mois.
Une réduction s'utilise une seule fois et reste « en attente » tant qu'elle n'a pas été déduite d'une vraie facture. Le nombre de parrainages récompensés par mois est limité. Rien n'est convertible en argent.`, "gain bonus reduction recompense montant"],
  ["parrainage-absent", "probleme", "Mon filleul n'apparaît pas ou je n'ai pas ma récompense", `
Le parrainage n'est **pas compté** si la personne avait déjà un compte, a changé de navigateur entre le lien et l'inscription, a effacé ses cookies ou a dépassé 30 jours.
S'il apparaît sans récompense, lisez son état dans [Parrainage](/app/parrainage) : premier paiement non confirmé, délai de 14 jours en cours, récompense à choisir, ou absence d'abonnement actif de votre côté. Un paiement remboursé annule la récompense.`, "filleul manquant recompense pas recue parrainage"],
]);
