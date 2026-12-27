import { inCategory } from "./types";

export const DEVIS = inCategory("devis", [
  ["creer-devis", "faire", "Comment créer et envoyer un devis ?", `
1. Remplissez une seule fois [vos coordonnées d'entreprise](/app/entreprise).
2. Sur la fiche du prospect, cliquez sur « Créer un devis ». Il est prérempli.
3. Vérifiez **chaque ligne, le prix, la TVA et les conditions** : ce sont des propositions de départ.
4. Ajoutez l'e-mail du client et enregistrez.
5. Choisissez « Envoyer par e-mail », « Ouvrir ma messagerie », « Envoyer par SMS » ou « Copier le lien ».
Le client ouvre le devis en ligne, l'enregistre en PDF et peut donner son accord. Devis et factures sont inclus à partir de l'offre Pro.`, "proposition prix devis envoyer pdf"],
  ["infos-manquantes", "probleme", "« À compléter avant l'envoi » : que manque-t-il ?", `
Un document ne part pas s'il manque votre nom ou raison sociale, votre adresse, votre numéro SIRET, le nom du client ou au moins une ligne. Si vous appliquez la TVA, votre numéro de TVA est aussi demandé. Complétez [vos coordonnées](/app/entreprise) : elles s'ajoutent aux documents encore en brouillon.`, "siret bloque envoi impossible obligatoire mention"],
  ["mail-devis", "probleme", "« Envoyer par e-mail » ouvre ma messagerie, ou ne fait rien", `
Tant que l'envoi direct n'est pas activé sur Websolt, ce bouton prépare le message dans votre propre messagerie : il vous reste à cliquer sur Envoyer.
Si rien ne s'ouvre, votre appareil n'a pas de messagerie par défaut. Utilisez « Copier le lien » et collez-le dans un e-mail, un SMS ou une messagerie.`, "client pas recu devis email devis envoyer mailto outlook gmail rien"],
  ["accord-en-ligne", "comprendre", "Comment le client accepte-t-il un devis ?", `
Il ouvre le lien, indique son nom et son prénom, puis clique sur « Bon pour accord ». Le devis passe en « Accepté », avec son nom et la date. S'il répond autrement, utilisez vous-même « Marquer accepté » ou « Marquer refusé ».
! C'est un accord simple en ligne, pas une signature électronique certifiée. Pour un montant important, faites aussi signer le PDF.`, "signature signer accepter bon pour accord"],
  ["facture", "faire", "Comment faire une facture ?", `
- Depuis un devis accepté : « Créer la facture » reprend tout son contenu.
- Sans devis : « Créer une facture » sur la fiche du commerce.
Envoyez-la, puis cliquez sur « Marquer payée » quand vous avez reçu l'argent. Le commerce passe alors dans vos clients et le montant compte dans vos objectifs.`, "facturer facture creer payer encaisser"],
  ["encaissement", "comprendre", "Mon client peut-il payer en ligne depuis la facture ?", `
Non. Websolt n'encaisse pas l'argent de vos clients. Indiquez votre IBAN dans [vos coordonnées](/app/entreprise) : il s'affiche sur les factures. Vous pouvez aussi convenir d'un autre moyen de paiement, puis marquer la facture payée.`, "paiement carte virement iban stripe encaisser client"],
  ["modifier-document", "probleme", "Je ne peux plus modifier un devis ou une facture", `
- **Devis envoyé** : cliquez sur « Modifier le devis » pour le repasser en brouillon, puis renvoyez-le.
- **Facture envoyée** : elle n'est plus modifiable ni supprimable, pour garder une comptabilité fiable. En cas d'erreur, émettez une facture corrigée et demandez à votre comptable comment annuler la première.`, "erreur facture corriger avoir verrouille bloque"],
  ["supprimer-facture", "comprendre", "Pourquoi ne puis-je pas supprimer une facture ?", `
Les numéros de facture doivent se suivre sans trou. Seule la **dernière** facture encore en brouillon peut être supprimée. Une facture envoyée se conserve.`, "effacer facture numerotation"],
  ["numerotation", "comprendre", "Comment sont numérotés les documents ?", `
Automatiquement, dans l'ordre : D-2026-0001 pour un devis, F-2026-0001 pour une facture, avec l'année en cours. Le numéro ne se choisit pas. Si vous utilisez déjà un autre logiciel de facturation, voyez avec votre comptable comment éviter deux séries concurrentes.`, "numero facture sequence format"],
  ["tva", "comprendre", "Quelle TVA choisir ?", `
Le document propose « Sans TVA (franchise en base) », 20 %, 10 % et 5,5 %, qui sont des taux français. Un taux s'applique à tout le document. Votre situation dépend de votre statut et de votre pays : demandez à votre comptable ou au service des impôts.`, "taxe micro entreprise franchise taux impot"],
  ["suisse-chf", "comprendre", "Puis-je faire des devis en francs suisses ou avec la TVA suisse ?", `
Pas encore : les devis et factures sont en euros, avec les taux de TVA français, et demandent un numéro SIRET. Vos **objectifs**, eux, peuvent être fixés en francs suisses. Pour un client suisse, établissez pour l'instant le devis et la facture dans un autre outil.`, "chf franc suisse tva 8.1 ide devise monnaie"],
  ["pdf", "faire", "Comment obtenir un PDF ?", `
Ouvrez le document, cliquez sur « Aperçu et PDF », puis « Imprimer ou enregistrer en PDF ». Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF » comme imprimante. Sur iPhone : partagez l'aperçu d'impression vers Fichiers.`, "imprimer telecharger pdf document"],
  ["acompte", "faire", "Comment demander un acompte ?", `
Le devis propose dans « Conditions et remarques » un acompte de 30 % à la commande et le solde à la mise en ligne : adaptez ce texte. Il n'y a pas de facture d'acompte automatique. Créez une facture avec une ligne « Acompte de 30 % », puis une seconde pour le solde, et vérifiez la forme attendue avec votre comptable.`, "acompte avance paiement plusieurs fois echeance"],
  ["conformite-facture", "comprendre", "Les factures Websolt suffisent-elles pour ma comptabilité ?", `
Elles reprennent les mentions courantes et une numérotation continue, mais Websolt n'est pas un logiciel de comptabilité et ne transmet rien à l'administration. Les obligations, notamment sur la facture électronique, évoluent et dépendent de votre pays : vérifiez-les avec un comptable. Conservez toujours une copie PDF de vos factures.`, "comptable legal facturation electronique conforme obligation"],
]);

export const CLIENTS = inCategory("clients", [
  ["devenir-client", "faire", "Comment un prospect devient-il un client ?", `
Passez-le en « Client signé », ou marquez une de ses factures comme payée : il apparaît aussitôt dans [Clients](/app/clients) et quitte la liste des affaires en cours.`, "client signe convertir passer"],
  ["client-pas-actif", "comprendre", "Pourquoi mon client est-il « Pas actif » ?", `
Un client est « Actif » quand trois conditions sont réunies : son site est en ligne, ouvert aux moteurs de recherche et relié à son nom de domaine. Sa carte dans [Clients](/app/clients) indique ce qui manque.`, "actif inactif statut client"],
  ["mise-en-ligne-grisee", "probleme", "Je ne peux pas cliquer sur « Mettre en ligne »", `
Le site n'est pas encore publié. Ouvrez-le avec « Modifier le site », cliquez sur « Publier la démo », puis revenez dans [Clients](/app/clients). Si vous n'avez pas accès à cette page, elle est incluse à partir de l'offre Pro.`, "bouton gris bloque publier en ligne"],
  ["annuler-client", "faire", "J'ai passé un prospect en client par erreur", `
Dans [Clients](/app/clients), cliquez sur « Remettre en prospect » sur sa carte. Si c'était à cause d'une facture marquée payée, ouvrez-la aussi et choisissez « Annuler le paiement ».`, "erreur client retour prospect annuler"],
  ["site-client-modifier", "faire", "Mon client veut changer un texte ou un horaire", `
Ouvrez le site depuis [Clients](/app/clients), modifiez-le, puis cliquez sur « Mettre à jour ». Le changement est visible à la même adresse et ne coûte rien. Votre client n'a pas d'accès à l'éditeur : les modifications passent par vous. Prévoyez dans votre offre combien de modifications sont comprises.`, "modification maintenance client acces changer"],
]);

export const EQUIPE = inCategory("equipe", [
  ["creer-equipe", "faire", "Comment créer une équipe et ajouter un membre ?", `
1. Ouvrez [Équipe](/app/equipe), indiquez votre prénom et le nom de l'équipe, puis « Créer mon équipe ».
2. Copiez le lien d'invitation et envoyez-le à vos prospecteurs.
3. Chacun l'ouvre, indique son prénom et accède à son espace.
Pro comprend 3 utilisateurs et Business 7, vous compris.
! Toute personne qui a ce lien peut rejoindre l'équipe : ne le publiez pas.`, "inviter collaborateur membre associe commercial"],
  ["invitation-refusee", "probleme", "L'invitation ne fonctionne pas", `
- **« Cette équipe est complète »** : le nombre d'utilisateurs de l'offre est atteint. Le responsable doit retirer un membre ou passer à l'offre supérieure.
- **« Vous faites déjà partie d'une équipe »** : un compte n'appartient qu'à une seule équipe. Demandez au responsable de la première de vous retirer.
- **« Ce lien n'est plus valable »** : recopiez-le en entier, ou demandez au responsable de le renvoyer.`, "lien invitation erreur rejoindre complete"],
  ["membre-perdu", "probleme", "Un membre n'a plus accès à son espace", `
S'il a rejoint l'équipe **sans se connecter à un compte**, son espace est lié au navigateur utilisé ce jour-là. Un autre appareil, la navigation privée ou des cookies effacés lui font perdre l'accès.
1. Qu'il réessaie d'abord sur l'appareil et le navigateur d'origine.
2. Sinon, retirez-le de l'équipe : ses prospects y restent, sans personne attribuée.
3. Qu'il crée un compte sur [Connexion](/connexion), se connecte, puis ouvre de nouveau le lien d'invitation.
4. Attribuez-lui ses prospects.
! Pour éviter ce problème, demandez à chacun de créer son compte **avant** d'ouvrir l'invitation.`, "acces perdu membre navigateur cookies equipe espace"],
  ["qui-voit-quoi", "comprendre", "Qui voit quoi dans une équipe ?", `
Tous les membres partagent la même base de prospects ; chacun voit d'abord les siens et peut afficher « Toute l'équipe ». Seul le responsable gère les membres, l'abonnement et les packs, les coordonnées de l'entreprise et les taux de commission. Un événement « Privé » n'est visible que de son auteur et du responsable.`, "droits permissions role acces administrateur responsable"],
  ["attribuer-prospects", "faire", "Comment répartir les prospects entre les membres ?", `
Dans la [liste](/app/prospects) ou sur une fiche, choisissez la personne dans « Prospecteur ». Le filtre « Non attribués » montre ceux qui n'ont personne. L'attribution se fait fiche par fiche.`, "assigner attribuer repartir partager"],
  ["retirer-membre", "faire", "Comment retirer un membre ?", `
Dans [Équipe](/app/equipe), cliquez sur « Retirer » à côté de son nom. Ses prospects restent dans l'équipe, sans personne attribuée : pensez à les répartir. Un membre ne peut pas quitter l'équipe seul depuis l'outil, il doit le demander au responsable.`, "supprimer quitter partir membre"],
  ["lien-invitation-fuite", "probleme", "Mon lien d'invitation a été partagé par erreur", `
Il n'est pas encore possible de le renouveler soi-même. Vérifiez la liste des membres dans [Équipe](/app/equipe), retirez toute personne inconnue et contactez l'équipe Websolt. Une équipe complète refuse toute nouvelle arrivée.`, "securite lien invitation inconnu"],
  ["soldes-partages", "comprendre", "Les jetons et crédits sont-ils partagés ?", `
Oui. Toute l'équipe utilise les soldes de l'abonnement du responsable. Il n'y a pas de limite par personne : [l'historique](/app/credits) montre chaque mouvement.`, "partage equipe jetons credits solde"],
  ["commissions", "comprendre", "Comment sont calculées les commissions ?", `
Sur l'encaissé hors taxes de chaque commercial, par mois : seules les factures marquées **payées** comptent. Le responsable fixe le taux de chacun dans [Commissions](/app/commissions). C'est un calcul indicatif, à valider avant tout versement ; Websolt ne paie personne.`, "commission pourcentage commercial remuneration paie"],
  ["automatisations", "comprendre", "Que font les automatisations ?", `
Elles créent des **rappels pour vous**, jamais de messages aux clients :
- affaire en cours sans prochaine étape ;
- client signé : demander photos, logo et textes ;
- devis envoyé sans réponse ;
- facture en retard.
Pro comprend les deux premières, Business les quatre. Elles s'exécutent une fois par jour, à la première ouverture. Réglez les délais, ou désactivez-les, dans [Automatisations](/app/automatisations).`, "automatique relance rappel regle automation"],
  ["automatisation-rien", "probleme", "Une automatisation ne crée aucun rappel", `
- Vérifiez qu'elle est activée et incluse dans votre offre (pas de 🔒).
- Le délai n'est peut-être pas atteint : par exemple 4 jours après l'envoi d'un devis.
- Le devis doit être marqué « Envoyé », et la facture avoir une date d'échéance dépassée.
- Chaque rappel n'est créé qu'une fois : s'il a été supprimé, il ne revient pas.
Le bouton « Exécuter maintenant » permet de tester tout de suite.`, "automatisation marche pas rappel absent"],
]);

export const OBJECTIFS = inCategory("objectifs", [
  ["fixer-objectif", "faire", "Comment fixer mon objectif de chiffre d'affaires ?", `
1. Ouvrez [Objectifs](/app/objectifs), puis « Fixer mon objectif ».
2. Indiquez le montant visé par mois, en euros ou en francs suisses, et le prix moyen d'un site.
3. Ajoutez vos villes et vos métiers (10 de chaque au plus), et vos jours de prospection.
4. Enregistrez : Websolt calcule les ventes, devis, rendez-vous et appels nécessaires, puis un plan pour la journée et la semaine.`, "objectif revenu mensuel but business plan"],
  ["calcul-plan", "comprendre", "Comment est calculé mon plan d'action ?", `
Objectif ÷ prix moyen = nombre de ventes. Websolt remonte ensuite avec vos taux de conversion : devis acceptés, rendez-vous qui donnent un devis, appels qui donnent un rendez-vous. Les taux de départ sont des moyennes ; dès que vous avez assez d'appels et de devis enregistrés, vos vrais résultats les remplacent. C'est une estimation, pas une garantie.`, "calcul estimation taux conversion appels necessaires"],
  ["ca-pas-a-jour", "probleme", "Mon chiffre d'affaires reste à zéro ou semble faux", `
L'encaissé compte uniquement les **factures marquées payées**, hors taxes, sur le mois en cours. Un devis accepté, une facture seulement envoyée ou un prospect « Client signé » sans facture ne comptent pas. Ouvrez [Devis et factures](/app/documents) et cliquez sur « Marquer payée ».`, "encaisse zero montant faux tableau de bord"],
  ["stats-fausses", "probleme", "Mes statistiques d'appels ne correspondent pas à la réalité", `
Websolt ne compte que ce que vous enregistrez. Un appel passé depuis votre téléphone sans cliquer sur « Enregistrer un appel » n'existe pas dans les chiffres. Une remarque ne compte pas comme un appel. Vérifiez aussi la période choisie dans le [tableau de bord](/app/tableau).`, "statistique chiffre dashboard appel taux faux"],
  ["taux-contact", "comprendre", "Que veut dire « taux de contact » ?", `
C'est la part de vos appels où quelqu'un a répondu. « Pas de réponse », « Messagerie » et « Mauvais numéro » n'en font pas partie. Un taux bas invite à changer d'horaire d'appel ou à vérifier les numéros.`, "kpi indicateur definition taux"],
  ["aujourdhui", "comprendre", "À quoi sert la page « Aujourd'hui » ?", `
C'est votre point de départ du matin : rendez-vous, tâches et relances du jour, retards à rattraper, commerces à appeler et recherches en veille. Chaque chiffre est cliquable et ouvre la liste correspondante.`, "journee quotidien matin taches"],
]);
