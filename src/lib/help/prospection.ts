import { inCategory } from "./types";

export const EXPLORATEUR = inCategory("explorateur", [
  ["chercher-commerces", "faire", "Comment chercher des commerces ?", `
1. Ouvrez l'[Explorateur](/app/explorer).
2. Indiquez une ou plusieurs villes (10 au plus) et, si besoin, un pays. Champ pays vide = France.
3. Choisissez un type de commerce (barbier, restaurant, plombier…) ou « Tous les commerces ».
4. Cochez « Sans site internet », « Avec site internet », ou les deux.
5. Cliquez sur « Rechercher », puis affinez avec les filtres.
! Chercher ne coûte aucun crédit. Seul l'import d'un nouveau prospect en utilise un.`, "avoir plus de prospects recherche trouver prospects ville metier explorer"],
  ["sources-commerces", "comprendre", "D'où viennent les commerces affichés ?", `
De sources publiques : le registre officiel des entreprises (SIRENE) en France, et OpenStreetMap partout. La source est indiquée sur chaque fiche. Websolt relève aussi des informations sur la page d'accueil du commerce, quand il a un site.
Ces sources ne sont ni complètes ni toujours à jour : un commerce peut avoir fermé, déménagé ou manquer.`, "source donnees google sirene openstreetmap fiable"],
  ["aucun-resultat", "probleme", "La recherche ne donne aucun résultat (ou très peu)", `
Essayez dans cet ordre :
1. Vérifiez l'orthographe de la ville. « Rien trouvé pour… » indique une ville non reconnue.
2. Cliquez sur « Tout afficher » : des filtres masquent peut-être des commerces (« Avec téléphone », « Nouveaux commerces », une seule famille cochée…).
3. Cliquez sur « Afficher aussi les commerces sans numéro ».
4. Utilisez un mot plus simple : « restaurant » plutôt que « restaurant italien », ou « Tous les commerces ».
5. Ajoutez des villes voisines, ou choisissez une ville plus grande.
Hors de France, les résultats dépendent d'OpenStreetMap et peuvent être rares dans les petites villes.`, "vide rien trouve zero recherche commerce ne marche pas"],
  ["nombre-affiche", "comprendre", "Pourquoi « 5 affichés sur 163 commerces trouvés » ?", `
La recherche a trouvé 163 commerces, mais vos filtres n'en laissent voir que 5. La ligne sous le titre nomme les filtres en cause ; « Tout afficher » les retire. Par défaut, les commerces sans numéro de téléphone connu ne sont pas affichés.`, "manque commerces masques filtres compteur"],
  ["recherche-lente", "probleme", "La recherche est lente ou affiche une erreur", `
- **« Momentanément saturée » ou « indisponible »** : une source publique est surchargée. Réessayez dans une ou deux minutes.
- **« Trop de demandes en peu de temps »** : patientez quelques minutes avant de relancer.
- **« Connexion impossible »** : vérifiez votre connexion internet.
Pour aller plus vite, cherchez une à trois villes à la fois et un métier précis. Les téléphones et les sites continuent à se vérifier après l'affichage de la liste : c'est normal.`, "lent chargement erreur sature bloque explorateur"],
  ["statut-site", "comprendre", "Que veulent dire « Sans site », « Site à améliorer » et « Rien à signaler » ?", `
- **Sans site internet** : aucun site n'a été trouvé. Une page Facebook, Instagram, un annuaire ou une plateforme de réservation ne compte pas comme un site.
- **Avec site · à améliorer** : l'analyse de sa page d'accueil a relevé des défauts, listés sur la fiche.
- **Avec site · rien à signaler** : aucun défaut relevé, l'opportunité est plus faible.
- **Site possible, à confirmer** : un site au nom proche existe, à vous de vérifier que c'est le bon.
! L'analyse automatique peut se tromper. Ouvrez toujours le site avant d'appeler.`, "categorie badge site detecte ancien refaire"],
  ["faux-sans-site", "probleme", "Un commerce annoncé « sans site » en a un en réalité", `
Cela arrive si son site porte un nom très différent du commerce. Corrigez la fiche :
1. Enregistrez le commerce, puis ouvrez sa fiche.
2. Dans « Présence en ligne », cliquez sur « Indiquer son site » (ou « C'est son site » si Websolt en propose un).
3. Collez l'adresse, puis « Vérifier et enregistrer ». Le site est analysé et la fiche reclassée.
Avant un appel, le lien « Chercher sur Google » de la fiche permet une vérification rapide.`, "erreur site existe deja faux corriger"],
  ["numero-manquant", "probleme", "Un commerce n'a pas de numéro de téléphone", `
Son numéro n'est pas publié dans les sources utilisées. Sur sa fiche, les liens « Chercher le numéro » ouvrent une recherche Google ou les Pages Jaunes dans un nouvel onglet : collez ensuite le numéro trouvé dans le champ Téléphone.
Sur un pays entier, les commerces viennent du registre **sans leur numéro**. Cherchez par ville pour en obtenir davantage.`, "telephone numero absent trouver"],
  ["importer", "faire", "Comment importer des commerces dans mes prospects ?", `
- **Un seul** : « + Enregistrer comme prospect » sur sa fiche.
- **Plusieurs** : cochez-les dans la liste, puis « Importer ».
- **Tous les résultats** : « Tout sélectionner », puis « Importer » (300 par import).
Une fenêtre affiche le nombre de nouveaux prospects, ceux déjà dans votre CRM, le coût et votre solde après l'import. Rien n'est débité avant votre confirmation.`, "ajouter enregistrer crm import selection leads"],
  ["import-automatique", "comprendre", "Les commerces trouvés sont-ils ajoutés tout seuls à mon CRM ?", `
Non. Une recherche affiche des résultats, sans rien enregistrer ni débiter. C'est vous qui choisissez les commerces à importer.`, "automatique ajout crm"],
  ["import-refuse", "probleme", "L'import est refusé ou incomplet", `
- **« Il vous manque… »** : votre solde ne couvre pas toute la sélection. Importez les premiers, réduisez la sélection, ajoutez un pack ou changez d'offre.
- **« Rien à importer »** : tous ces commerces sont déjà dans votre CRM.
- **« Choisissez une offre »** : votre compte n'a pas d'abonnement actif.
- **« Ce commerce est fictif »** : un commerce de démonstration ne s'importe pas dans un compte réel. Passez la source sur « Réelle ».
- **Plus de 300** : faites plusieurs imports.`, "import bloque impossible credits insuffisants erreur"],
  ["doublons", "comprendre", "Vais-je payer deux fois le même commerce ?", `
Non. Un commerce déjà importé est reconnu et ne coûte rien, même si vous l'avez supprimé puis réimporté. La fenêtre d'import le compte dans « Déjà dans votre CRM, sans coût ».`, "doublon double paye credit deux fois"],
  ["veille", "faire", "Comment être prévenu des nouveaux commerces ?", `
1. Lancez une recherche dans l'[Explorateur](/app/explorer).
2. Cliquez sur « 🔔 Mettre cette recherche en veille ».
Les nouveaux commerces repérés sont signalés dans [Aujourd'hui](/app/aujourdhui), rubrique « Veilles ». Le passage se fait une fois par jour, quand vous ouvrez Websolt. Une veille n'importe rien et ne débite rien. « Arrêter » la supprime.`, "alerte notification nouveaux veille surveiller"],
  ["nouveaux-commerces", "faire", "Comment trouver les commerces qui viennent d'ouvrir ?", `
Après une recherche, activez le filtre « 🆕 Nouveaux commerces » : il garde ceux ouverts depuis moins d'un an d'après le registre des entreprises. La date d'ouverture venant du registre français, ce filtre est surtout utile en France.`, "ouverture recent nouveau creation"],
  ["pays-entier", "comprendre", "Puis-je chercher dans toute la France ?", `
Oui, en laissant la ville vide. Le registre est alors lu par lots : cliquez sur « Lire le lot suivant du registre » pour continuer. Cette recherche ne donne ni les numéros ni l'analyse des sites, et ne montre que le siège des réseaux. Pour prospecter concrètement, une recherche par ville est plus efficace.`, "france entiere national pays region departement"],
  ["prix-estime", "comprendre", "À quoi correspond le « prix de vente estimé » ?", `
C'est une fourchette indicative selon le métier, pour vous donner un point de départ. Elle ne vient pas de prix constatés et n'engage à rien : vous fixez librement vos tarifs.`, "tarif prix vente estimation potentiel combien vendre"],
  ["carte-vide", "probleme", "La carte ou la planète ne s'affiche pas", `
- Basculez entre « Planète » et « Plan détaillé ».
- Rechargez la page, puis essayez un autre navigateur à jour.
- Si la planète reste noire, activez l'accélération matérielle dans les réglages du navigateur.
- Un réseau d'entreprise ou un bloqueur peut empêcher le chargement des fonds de carte : testez avec une autre connexion.
La liste des résultats reste utilisable sans la carte.`, "globe planete map noire carte bug webgl"],
]);

export const PROSPECTS = inCategory("prospects", [
  ["statuts", "comprendre", "Que signifient les étapes d'un prospect ?", `
- **Nouveau** : vient d'être ajouté.
- **À contacter** : qualifié, pas encore appelé.
- **Contacté** : premier échange effectué.
- **Intéressé** : a montré de l'intérêt.
- **Rendez-vous** : un rendez-vous est fixé.
- **Devis envoyé** : en attente de sa décision.
- **Client signé** : passe dans vos Clients.
- **Refusé** : à ne plus relancer.
- **À relancer** : sans réponse, ou à reprendre plus tard.`, "statut etape pipeline crm avancement"],
  ["changer-statut", "faire", "Comment changer l'étape d'un prospect ?", `
Directement dans la [liste](/app/prospects), avec le menu de la colonne « Statut », ou en haut de sa fiche. Enregistrer un appel propose aussi la nouvelle étape : par exemple, « Pas de réponse » passe le prospect en « À relancer ».`, "modifier statut etape deplacer"],
  ["renommer-etapes", "faire", "Puis-je renommer les étapes ?", `
Oui : dans la [liste des prospects](/app/prospects), cliquez sur « Renommer les étapes ». Seuls les noms changent, vos prospects ne bougent pas. Deux étapes ne peuvent pas porter le même nom, et « Remettre les noms d'origine » annule tout. Il n'est pas possible d'ajouter ou de retirer une étape.`, "personnaliser colonnes etapes nom"],
  ["ajouter-main", "faire", "Comment ajouter un prospect à la main ?", `
1. Dans [Prospects](/app/prospects), cliquez sur « + Ajouter ».
2. Remplissez le nom du commerce (obligatoire) et ce que vous connaissez.
3. Pour aller plus vite, collez un lien (réservation, annuaire, page d'information) et cliquez sur « Analyser » : les informations écrites sur la page remplissent la fiche.
4. Relisez, puis « Ajouter le prospect ».
Un ajout manuel ne coûte aucun crédit.`, "creer prospect manuel nouveau contact terrain"],
  ["lien-non-lu", "probleme", "Le lien collé n'est pas analysé", `
- Instagram, Facebook, TikTok, LinkedIn, Google et Pages Jaunes ne sont jamais lus automatiquement : le lien est gardé sur la fiche, saisissez le reste à la main.
- « Cette page n'a pas pu être lue » : la page est protégée, hors ligne ou l'adresse est incomplète. Vérifiez qu'elle commence par https:// et s'ouvre dans votre navigateur.
- « Aucune information exploitable » : la page ne contient pas de coordonnées lisibles.`, "analyser lien url instagram planity erreur"],
  ["importer-fichier", "comprendre", "Puis-je importer un fichier Excel ou CSV de contacts ?", `
Non, l'import de fichier n'existe pas encore. Vous pouvez ajouter des commerces depuis l'explorateur ou un par un avec « + Ajouter ». L'export vers Excel, lui, est disponible dans [Mon compte](/app/entreprise).`, "csv excel import fichier liste contacts migration"],
  ["prospect-introuvable", "probleme", "Je ne retrouve plus un prospect", `
1. Cliquez sur « Réinitialiser les filtres » dans la [liste](/app/prospects) : c'est la cause la plus fréquente.
2. Cherchez son nom avec la recherche générale, en haut du menu.
3. S'il est « Client signé », il se trouve dans [Clients](/app/clients).
4. En équipe, choisissez « Toute l'équipe » : il est peut-être attribué à un collègue ou à personne.
5. S'il a été supprimé, il ne peut pas être restauré. Réimportez-le depuis l'explorateur, sans payer de nouveau.`, "disparu perdu manquant prospect filtre"],
  ["filtrer-trier", "faire", "Comment filtrer et trier mes prospects ?", `
Dans la [liste](/app/prospects), combinez recherche, statut, ville, métier, avec ou sans site, avec ou sans démo, et priorité. « Trier par » change l'ordre et la flèche l'inverse. Vous affichez 25, 50 ou 100 lignes par page. En revenant d'une fiche, vous retrouvez la même page et les mêmes filtres.`, "tri filtre recherche liste ordre"],
  ["notes", "faire", "Comment garder des notes sur un prospect ?", `
Sur sa fiche, le bloc « Notes » garde les informations générales : pensez à cliquer sur « Enregistrer les notes ». « Ajouter une remarque » ajoute une ligne datée à l'historique, sans changer l'étape. En équipe, les « Commentaires de l'équipe » servent à échanger entre vous.`, "note remarque commentaire historique"],
  ["prochaine-etape", "faire", "Comment planifier une relance ou un rendez-vous ?", `
Sur la fiche, cliquez sur « Planifier un RDV ou une relance », choisissez le type, la date et, si besoin, l'heure et le lieu. Le jour venu, le prospect apparaît dans [Aujourd'hui](/app/aujourdhui). S'il est en retard, un drapeau ⚑ s'affiche.`, "rappel relance rdv planifier date"],
  ["supprimer-prospect", "faire", "Comment supprimer un prospect ?", `
En bas de sa fiche, « Supprimer ce prospect ». Ses démos sont supprimées avec lui et leurs liens publics ne fonctionnent plus. C'est définitif.
! S'il a simplement refusé, passez-le plutôt en « Refusé » : vous gardez l'historique et évitez de le recontacter.`, "effacer retirer enlever"],
  ["infos-fausses", "probleme", "Les informations d'un commerce sont fausses", `
Elles viennent de sources publiques et peuvent être anciennes. Modifiez directement la fiche : téléphone, contact, e-mail, présence en ligne. Sur la démo déjà créée, corrigez aussi les coordonnées dans l'éditeur, puis « Mettre à jour la démo » : les deux ne sont pas liées après la création.`, "erreur adresse horaires ferme incorrect corriger"],
  ["moment-appel", "comprendre", "Comment est calculé le « meilleur moment pour appeler » ?", `
À partir du métier et des horaires connus du commerce, pour éviter les heures de pointe et de fermeture. C'est une estimation : les sources n'indiquent ni l'affluence réelle ni la présence du gérant.`, "horaire appeler creneau quand"],
  ["carte-prospects", "comprendre", "Pourquoi certains prospects manquent-ils sur la carte ?", `
La [carte](/app/carte) ne place que les fiches dont la position est connue. Un commerce ajouté à la main ou une adresse incomplète peut ne pas y figurer ; il reste bien présent dans la liste.`, "map position localisation carte"],
]);

export const APPELS = inCategory("appels", [
  ["session-appels", "faire", "Comment faire une session d'appels ?", `
1. Ouvrez [Appels](/app/appels) et choisissez une file : Ma journée, Rappels ou Nouveaux.
2. Le script adapté au métier s'affiche à côté des informations du commerce.
3. Touchez le numéro pour appeler : sur téléphone l'appel démarre, sur ordinateur votre logiciel d'appel s'ouvre s'il y en a un.
4. Indiquez le résultat, prenez une note et planifiez la suite.
5. Passez au suivant.
! Websolt ne passe pas les appels lui-même et ne les enregistre pas : l'appel se fait avec votre propre ligne.`, "telephone appeler phoning call session"],
  ["resultats-appel", "comprendre", "Quels résultats d'appel puis-je enregistrer ?", `
Pas de réponse, Messagerie, À rappeler, Intéressé, RDV fixé, Devis envoyé, Pas intéressé ou Mauvais numéro. Le résultat propose la nouvelle étape et, souvent, une date de relance que vous pouvez modifier. Ces résultats alimentent vos statistiques et votre plan d'action.`, "issue appel messagerie repondeur"],
  ["bouton-appeler", "probleme", "Le bouton « Appeler » ne fait rien sur mon ordinateur", `
Votre ordinateur n'a pas de logiciel associé aux numéros de téléphone. Trois solutions :
- ouvrir Websolt sur votre téléphone ;
- sur Mac avec un iPhone, activer les appels depuis FaceTime ;
- composer le numéro à la main, puis enregistrer le résultat dans Websolt.`, "appel ne marche pas clic numero tel facetime"],
  ["scripts", "comprendre", "Puis-je modifier les scripts d'appel ?", `
Pas dans l'outil pour le moment. Les [scripts par secteur](/app/scripts) contiennent une accroche, des questions, des arguments, des réponses aux objections et une conclusion ; le nom, la ville et le contact du commerce y sont repris automatiquement dans la page Appels. Adaptez-les à l'oral et gardez vos variantes dans les notes.`, "script argumentaire personnaliser modifier"],
  ["message-prospection", "faire", "Comment préparer mon message de prospection ?", `
1. Publiez d'abord la démo : son lien s'ajoute au message.
2. Sur la fiche du prospect, relisez le « Message de prospection » et modifiez-le librement.
3. Cliquez sur « Copier le message », puis collez-le dans votre e-mail, SMS ou messagerie.
4. Notez l'envoi sur la fiche et planifiez une relance.
« Revenir au modèle » rétablit le texte proposé.`, "mail sms whatsapp message envoyer texte modele"],
  ["envoi-automatique", "comprendre", "Websolt peut-il envoyer mes messages automatiquement ?", `
Non. Aucun message de prospection n'est envoyé par Websolt, ni e-mail, ni SMS, ni message Instagram. Vous copiez le message et l'envoyez vous-même : vous gardez la main et votre propre adresse.`, "automatique envoyer campagne masse emailing robot sms"],
  ["connecter-gmail", "comprendre", "Puis-je connecter Gmail, Outlook ou WhatsApp ?", `
Pas aujourd'hui. Aucune messagerie ne se connecte à Websolt. Vos échanges apparaissent dans [Communications](/app/communications) quand vous les notez sur la fiche.`, "gmail outlook whatsapp integration synchroniser messagerie"],
  ["communications", "comprendre", "À quoi sert la page Communications ?", `
Elle rassemble, du plus récent au plus ancien, vos appels et notes, vos devis et factures et vos relances faites. Elle montre les 200 derniers échanges et ne contient que ce qui est enregistré dans Websolt : un e-mail envoyé depuis votre messagerie n'y figure que si vous l'avez noté.`, "historique echanges communications"],
  ["lien-ouvert", "comprendre", "Comment savoir si le commerçant a ouvert ma démo ?", `
Sur sa fiche et dans [Mes démos](/app/sites), Websolt indique combien de fois le lien a été ouvert et la dernière date. Vos propres visites ne comptent pas tant que vous êtes connecté.
! Une ouverture ne prouve pas que le gérant l'a lue : certaines messageries ouvrent les liens pour en afficher l'aperçu. Servez-vous-en comme d'un indice pour relancer.`, "vu ouvert statistique suivi lien tracking"],
]);

export const CALENDRIER = inCategory("calendrier", [
  ["creer-evenement", "faire", "Comment ajouter un rendez-vous, une tâche ou une indisponibilité ?", `
1. Ouvrez le [calendrier](/app/calendrier) et cliquez sur « + Nouvel événement ».
2. Choisissez le type, le titre, la date et l'heure.
3. Rattachez-le si besoin à un prospect ou un client.
4. « Plus d'options » ajoute la répétition, le statut, les participants et des notes.
Le calendrier n'utilise ni jeton ni crédit.`, "rdv rendez-vous tache agenda ajouter evenement"],
  ["rappels", "comprendre", "Comment fonctionnent les rappels ?", `
Pour chaque événement, choisissez « à l'heure prévue », de 5 minutes à 1 jour avant, ou un délai de votre choix. Le rappel s'affiche dans la cloche 🔔 en haut de l'écran, **dans Websolt**. Il n'y a ni e-mail, ni SMS, ni notification sur le téléphone : gardez l'outil ouvert ou regardez [Aujourd'hui](/app/aujourdhui) chaque matin.`, "notification alerte cloche rappel email sms"],
  ["pas-de-rappel", "probleme", "Je n'ai pas reçu de rappel", `
- Les rappels n'apparaissent que dans Websolt, dans la cloche 🔔, pas par e-mail ni sur votre téléphone.
- Vérifiez que l'événement a une heure et un rappel réglé.
- Vérifiez qu'il n'est ni terminé ni annulé, et que vous en êtes le responsable.
- Il n'y a pas de cloche dans l'espace de démonstration.`, "notification cloche rappel manque"],
  ["google-agenda", "faire", "Puis-je relier Google Agenda, Apple Calendrier ou Outlook ?", `
La synchronisation automatique n'existe pas encore. Vous pouvez cliquer sur « Exporter en fichier .ics » en bas du [calendrier](/app/calendrier) et ouvrir ce fichier dans votre agenda. C'est une copie à un instant donné : une modification faite ensuite dans Websolt n'y sera pas reportée.`, "synchroniser google calendar outlook apple ics"],
  ["repetition", "faire", "Comment créer un événement qui se répète, ou en supprimer un seul ?", `
Dans « Plus d'options », choisissez la répétition et, si besoin, une date de fin. Pour en retirer un, ouvrez-le puis choisissez « Supprimer cette fois » (uniquement ce jour) ou « Supprimer la série » (tous).`, "recurrent serie repeter hebdomadaire"],
  ["conflit-horaire", "comprendre", "Que veut dire « conflit d'horaire » ?", `
Deux événements se chevauchent. L'événement est quand même enregistré, avec un signe ⚠. Ouvrez-le et changez la date ou l'heure, ou déplacez-le dans le calendrier.`, "chevauche conflit double reservation"],
  ["deplacer-evenement", "probleme", "Je ne peux pas modifier un événement", `
« Il appartient à un autre membre de l'équipe » : demandez à cette personne, ou au responsable de l'équipe, de le changer. Un événement noté « Privé » n'est visible que de son auteur et du responsable.`, "modifier impossible evenement droit equipe prive"],
]);
