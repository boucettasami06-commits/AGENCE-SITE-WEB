import { inCategory } from "./types";
import { SOON } from "./tarifs";

export const DECOUVRIR = inCategory("decouvrir", [
  ["websolt-c-est-quoi", "comprendre", "Qu'est-ce que Websolt ?", `
Websolt est un outil en ligne pour vendre des sites internet aux commerces locaux. Il réunit au même endroit tout le parcours :
- **trouver** les commerces sans site, ou dont le site est à refaire ;
- **créer** un site de démonstration à leur nom, à partir d'un modèle adapté à leur métier ;
- **contacter** et relancer : appels, messages, rendez-vous, rappels ;
- **vendre** : devis, factures, suivi des clients et mise en ligne du site.
! Websolt prépare tout, mais c'est toujours vous qui contactez les commerçants. Rien n'est envoyé à votre place.`, "presentation logiciel saas utilite a quoi ca sert"],
  ["pour-qui", "comprendre", "À qui s'adresse Websolt ?", `
Aux indépendants, freelances, commerciaux, apporteurs d'affaires et agences web, et à toute personne qui veut lancer une activité de vente de sites internet. Vous pouvez travailler seul ou à plusieurs.`, "debutant agence freelance"],
  ["savoir-coder", "comprendre", "Faut-il savoir coder ou avoir déjà une agence ?", `
Non. Les sites sont composés à partir de modèles prêts à l'emploi : vous changez les textes, les horaires, les prix et les photos dans un éditeur, sans écrire une ligne de code. Il n'est pas nécessaire non plus d'avoir une agence ou d'avoir déjà vendu un site.`, "programmation competence technique html debutant"],
  ["premiers-pas", "faire", "Par où commencer ? Les premiers pas", `
1. Ouvrez l'[Explorateur](/app/explorer), indiquez une ville et un type de commerce, puis cliquez sur « Rechercher ».
2. Ouvrez la fiche d'un commerce « Sans site internet » et cliquez sur « Créer son site ».
3. Choisissez un format, puis un style, et générez le site.
4. Relisez les textes, les horaires et les prix dans l'éditeur, puis cliquez sur « Publier la démo ».
5. Copiez le lien et envoyez-le au commerçant avec le message préparé sur sa fiche.
6. Notez sa réponse avec « Enregistrer un appel » et planifiez la prochaine étape.
! Sans abonnement, votre site généré s'affiche flouté : les étapes 4 à 6 demandent une offre active.`, "debuter commencer tutoriel guide demarrage onboarding"],
  ["demo-gratuite", "comprendre", "Puis-je essayer Websolt gratuitement ?", `
Oui. L'espace de démonstration s'ouvre sans inscription ni carte bancaire, depuis [la page de démarrage](/demarrer). Vous pouvez y découvrir la recherche, le suivi des prospects et la galerie de modèles.
- Les commerces y sont **fictifs** et portent la mention « Fictif ».
- Rien n'est décompté.
- Un site généré s'y affiche flouté jusqu'au choix d'une offre.
- L'espace est effacé après 30 jours sans utilisation.
! Pour travailler sur de vrais commerces, créez un compte.`, "essai gratuit test trial sans carte"],
  ["demo-vers-compte", "comprendre", "Puis-je récupérer dans mon compte ce que j'ai fait dans la démo ?", `
Pas aujourd'hui : l'espace de démonstration et votre compte sont séparés, et les sites créés dans la démo ne sont pas transférés. Créez votre compte avant de commencer un travail que vous voulez garder.`, "transfert recuperer demo compte perdu"],
  ["pages-floutees", "probleme", "Pourquoi le menu ou certaines pages sont-ils floutés ?", `
Votre compte n'a pas d'abonnement actif. Dans ce cas, seuls restent ouverts l'explorateur, les fiches des commerces, la création d'un site, les offres, votre compte et le centre d'aide.
- Le reste s'ouvre dès qu'une offre est active.
- Si vous êtes membre d'une équipe, c'est l'abonnement du **responsable** qui compte.
- Si vous aviez un abonnement, vérifiez sur la page [Mes achats](/app/abonnement) qu'il n'est pas arrivé à échéance.
${SOON}`, "flou cadenas verrouille bloque grise inaccessible menu"],
  ["cadenas", "probleme", "Que signifie le cadenas 🔒 à côté d'une page ?", `
Cette page n'est pas incluse dans votre offre. En l'ouvrant, vous voyez ce qu'elle permet et l'offre qui la contient. Vos données ne sont pas perdues : la page se rouvre si vous passez à cette offre.
Consultez le [tableau comparatif](/app/abonnement) pour voir ce que contient chaque offre.`, "verrou bloque offre non inclus"],
  ["pays-couverts", "comprendre", "Dans quels pays Websolt fonctionne-t-il ?", `
L'explorateur couvre la France, la Belgique, la Suisse, le Luxembourg, Monaco, le Canada, le Maroc, l'Algérie, la Tunisie, le Sénégal, la Côte d'Ivoire, le Cameroun, la RD Congo, Madagascar, le Mali, le Burkina Faso, le Bénin, le Togo, le Gabon et Haïti.
La France est la mieux couverte, grâce au registre officiel des entreprises. Dans les autres pays, les commerces viennent d'OpenStreetMap : les résultats dépendent de ce que ses contributeurs ont renseigné dans chaque ville.`, "suisse belgique canada maroc international etranger lausanne geneve"],
  ["langue", "comprendre", "Websolt existe-t-il dans d'autres langues ?", `
Non, l'outil est aujourd'hui entièrement en français. Vous pouvez en revanche écrire les textes d'un site dans la langue de votre choix depuis l'éditeur ; les libellés fixes du modèle, eux, restent en français.`, "anglais english langue traduction"],
  ["application-mobile", "comprendre", "Puis-je utiliser Websolt sur téléphone ? Y a-t-il une application ?", `
Websolt s'utilise dans le navigateur, sur ordinateur, tablette et téléphone. Il n'y a pas d'application à télécharger. Sur téléphone, le menu défile horizontalement en haut de l'écran et votre compte s'ouvre avec le bouton « Compte ».
! Pour retoucher un site en détail, l'ordinateur est plus confortable : l'éditeur et l'aperçu y sont côte à côte.`, "iphone android app store mobile tablette ipad"],
  ["ia", "comprendre", "Websolt utilise-t-il l'intelligence artificielle ?", `
Non, pas aujourd'hui. La recherche de commerces, l'analyse des sites, la création des sites à partir de nos modèles, les scripts et le plan d'action fonctionnent sans IA. Les textes de départ viennent des modèles : relisez-les et adaptez-les avec le commerçant.`, "chatgpt intelligence artificielle automatique ia robot"],
  ["formation", "comprendre", "Websolt propose-t-il une formation pour apprendre à vendre ?", `
Il n'y a pas encore de formation complète. Vous disposez déjà de :
- [scripts d'appel par métier](/app/scripts), avec accroche, questions, réponses aux objections et conclusion ;
- un plan d'action chiffré dans [Objectifs](/app/objectifs) ;
- ce centre d'aide, avec une rubrique de conseils pour vendre.`, "cours apprendre vendre coaching accompagnement tuto video"],
  ["garantie-revenus", "comprendre", "Websolt garantit-il des clients ou un revenu ?", `
Non. Websolt fournit des outils et des estimations pour vous organiser. Les résultats dépendent de votre prospection, de votre offre, de votre marché et de votre capacité à convaincre. Aucun chiffre affiché dans l'outil n'est une promesse.`, "argent gagner garantie revenu resultats arnaque fiable"],
]);

export const COMPTE = inCategory("compte", [
  ["creer-compte", "faire", "Comment créer un compte ?", `
1. Ouvrez [la page de démarrage](/demarrer) et répondez aux questions, ou allez sur [Connexion](/connexion) puis « Créer un compte ».
2. Choisissez « Continuer avec Google », ou indiquez une adresse e-mail et un mot de passe d'au moins 8 caractères.
3. Si un message vous demande de confirmer votre adresse, cliquez sur le lien reçu par e-mail, puis connectez-vous.`, "inscription s'inscrire enregistrer nouveau"],
  ["connexion-impossible", "probleme", "Je n'arrive pas à me connecter", `
Lisez le message affiché sous le formulaire :
- **« E-mail ou mot de passe incorrect »** : vérifiez l'adresse, les majuscules et la saisie automatique du navigateur. Si vous avez créé le compte avec Google, utilisez « Continuer avec Google ».
- **« Adresse e-mail non confirmée »** : ouvrez l'e-mail reçu à l'inscription et cliquez sur son lien. Regardez aussi les indésirables.
- **« Trop de tentatives »** : attendez quelques minutes avant de réessayer.
- **« Un compte existe déjà avec cet e-mail »** : connectez-vous au lieu de vous inscrire.
Toujours bloqué ? Utilisez [Mot de passe oublié](/connexion/mot-de-passe), puis essayez dans une fenêtre de navigation privée.`, "login acces refuse erreur identifiant connecter"],
  ["mot-de-passe-oublie", "faire", "J'ai oublié mon mot de passe", `
1. Ouvrez [Mot de passe oublié](/connexion/mot-de-passe).
2. Indiquez l'e-mail de votre compte et cliquez sur « Recevoir le lien ».
3. Ouvrez l'e-mail **sur le même appareil** et suivez le lien : il est valable une heure.
4. Choisissez un nouveau mot de passe d'au moins 8 caractères. Vos autres appareils seront déconnectés.`, "mdp reinitialiser reset perdu changer"],
  ["email-non-recu", "probleme", "Je ne reçois pas l'e-mail (confirmation ou mot de passe)", `
1. Attendez quelques minutes, puis regardez dans les courriers indésirables, « Promotions » et « Spam ».
2. Vérifiez l'adresse saisie : pour des raisons de sécurité, Websolt affiche le même message, que l'adresse ait un compte ou non.
3. Si vous vous êtes inscrit avec Google, il n'y a pas de mot de passe à réinitialiser : utilisez « Continuer avec Google ».
4. Ne multipliez pas les demandes : après plusieurs essais, il faut patienter jusqu'à une heure.
! Une adresse professionnelle peut filtrer nos messages. Si rien n'arrive, demandez à votre administrateur de vérifier la quarantaine.`, "mail spam pas recu lien indesirable"],
  ["lien-expire", "probleme", "« Ce lien n'est plus valable » : que faire ?", `
Le lien a déjà servi ou a expiré. Un lien de mot de passe fonctionne une seule fois et pendant une heure ; refaites une demande depuis [Mot de passe oublié](/connexion/mot-de-passe) et ouvrez **le dernier e-mail reçu**. Pour une confirmation d'inscription, essayez d'abord de vous connecter : votre adresse est peut-être déjà confirmée.`, "expire lien invalide deja utilise"],
  ["google-echoue", "probleme", "La connexion avec Google ne fonctionne pas", `
- Ouvrez Websolt dans votre navigateur habituel (Safari, Chrome, Firefox ou Edge), pas dans le navigateur intégré d'Instagram, Facebook ou LinkedIn : Google y refuse souvent la connexion.
- Autorisez les cookies et les fenêtres de Google, et désactivez un instant votre bloqueur de publicité.
- Vérifiez que vous choisissez le bon compte Google.
- « La connexion a été annulée » signifie que la fenêtre Google a été fermée avant la fin : recommencez.
Si le problème persiste, connectez-vous par e-mail avec [Mot de passe oublié](/connexion/mot-de-passe) si votre compte a un mot de passe.`, "gmail passkey oauth google connexion"],
  ["changer-mot-de-passe", "faire", "Comment changer mon mot de passe ?", `
1. Ouvrez [Mon compte et mon entreprise](/app/entreprise).
2. Dans « Mot de passe », saisissez l'actuel, puis deux fois le nouveau (8 caractères minimum).
3. Enregistrez : vos autres appareils sont déconnectés.
Un compte ouvert avec Google n'a pas de mot de passe chez nous : il se gère dans votre compte Google.`, "mdp modifier securite"],
  ["changer-email", "faire", "Puis-je changer l'adresse e-mail de mon compte ?", `
Il n'y a pas encore de bouton pour le faire dans l'outil. Contactez l'équipe depuis l'adresse actuelle du compte.
! Ne supprimez pas votre compte pour en recréer un autre sans avoir exporté vos données : la suppression est définitive.
L'e-mail affiché sur vos devis et factures est différent : vous le modifiez librement dans [Mon entreprise](/app/entreprise).`, "modifier mail adresse identifiant"],
  ["deconnecte", "probleme", "Je suis déconnecté sans arrêt", `
Websolt garde votre session grâce à des cookies nécessaires au service. Vous êtes déconnecté si :
- vous naviguez en mode privé, ou votre navigateur efface les cookies à la fermeture ;
- une extension bloque ou supprime les cookies ;
- votre mot de passe a été changé sur un autre appareil.
Autorisez les cookies de websolt.app dans les réglages du navigateur, puis reconnectez-vous.`, "session cookies reconnecter deconnexion"],
  ["plusieurs-appareils", "comprendre", "Puis-je utiliser mon compte sur plusieurs appareils ?", `
Oui : connectez-vous avec le même compte sur votre ordinateur et votre téléphone, vos données sont les mêmes partout. Pour travailler à plusieurs, créez plutôt une [équipe](/app/equipe) : chacun a alors son espace et ses prospects.`, "ordinateur telephone synchroniser partager compte"],
  ["exporter-donnees", "faire", "Comment exporter mes données ?", `
Dans [Mon compte et mon entreprise](/app/entreprise), rubrique « Exporter mes données » :
- **Prospects (CSV)** s'ouvre dans Excel, Numbers ou Google Sheets ;
- **Tout mon espace (JSON)** contient aussi les appels, démos, devis, factures, rappels, objectifs et réglages.
L'export ne coûte aucun crédit.`, "csv excel sauvegarde telecharger export json"],
  ["supprimer-compte", "faire", "Comment supprimer mon compte ?", `
1. Exportez d'abord vos données : vos factures doivent être conservées pour votre comptabilité.
2. Si un abonnement est en cours, résiliez-le : la suppression est refusée tant qu'il est actif.
3. Dans [Mon compte et mon entreprise](/app/entreprise), choisissez « Supprimer mon compte », tapez SUPPRIMER et confirmez.
! La suppression est immédiate et irréversible : prospects, sites et démos publiées, documents, rappels et photos sont effacés.`, "effacer fermer resilier compte rgpd"],
]);

export const DONNEES = inCategory("securite", [
  ["donnees-protegees", "comprendre", "Mes données sont-elles protégées ?", `
Oui. Les échanges sont chiffrés (https) et chaque espace est cloisonné par la base de données elle-même : seuls vous et, si vous en avez une, les membres de votre équipe y accédez. Le détail figure dans la [politique de confidentialité](/confidentialite).`, "securite confidentialite chiffrement prive"],
  ["prospects-visibles", "comprendre", "Mes prospects sont-ils visibles par d'autres utilisateurs ?", `
Non. Vos fiches, notes, devis et sites non publiés ne sont visibles que par vous et votre équipe. En revanche, les commerces viennent de sources publiques : un autre utilisateur peut trouver et contacter le même commerce de son côté.`, "concurrence exclusif autres utilisateurs voir"],
  ["acces-emails", "comprendre", "Websolt peut-il lire mes e-mails ?", `
Non. Websolt n'a aucun accès à votre messagerie. Le bouton « Ouvrir ma messagerie » prépare seulement un message dans votre propre logiciel ; vous le relisez et l'envoyez.`, "gmail messagerie acces lire"],
  ["donnees-carte", "comprendre", "Websolt conserve-t-il ma carte bancaire ?", `
Non. Le paiement est prévu chez Whop, notre prestataire : Websolt ne voit ni ne conserve vos données de carte.`, "cb carte paiement securise whop"],
  ["cookies", "comprendre", "Quels cookies Websolt utilise-t-il ?", `
Uniquement ceux nécessaires au fonctionnement : connexion, réglages d'affichage, et le code du parrain si vous arrivez par un lien de parrainage. Pas de publicité ni de mesure d'audience. La liste complète est sur la page [Cookies](/cookies).`, "tracking publicite rgpd"],
  ["fin-abonnement-donnees", "comprendre", "Que deviennent mes données si mon abonnement s'arrête ?", `
Elles ne sont pas effacées : votre compte et son contenu sont conservés tant que le compte existe. L'accès redevient limité (explorateur, fiches, offres, compte) jusqu'à une nouvelle souscription. L'[export](/app/entreprise) reste possible à tout moment.`, "resiliation conservation perdre donnees arret"],
  ["exercer-droits", "faire", "Comment exercer mes droits sur mes données (RGPD, nLPD) ?", `
La plupart s'exercent directement : modifier ou supprimer une fiche, [exporter vos données](/app/entreprise), supprimer le compte. Pour le reste, écrivez à l'adresse indiquée dans les [mentions légales](/mentions-legales). Vous pouvez aussi saisir la CNIL en France ou le Préposé fédéral à la protection des données en Suisse.`, "rgpd nlpd cnil droit acces effacement"],
  ["commerce-demande-suppression", "faire", "Un commerçant me demande de ne plus le contacter ou d'effacer ses informations", `
1. Répondez-lui et confirmez que vous prenez sa demande en compte.
2. S'il ne veut plus être contacté, passez sa fiche au statut « Refusé » avec une remarque : vous éviterez de le rappeler par erreur.
3. S'il demande l'effacement, supprimez la fiche. Sa démo est supprimée avec elle et son lien cesse de fonctionner.
! Si vous l'effacez, il peut réapparaître dans une prochaine recherche, car il figure dans des sources publiques.`, "opposition supprimer plainte commercant rgpd"],
  ["droit-prospection", "comprendre", "Ai-je le droit de prospecter ces commerces ?", `
La prospection entre professionnels est encadrée, et les règles changent selon le pays et le moyen utilisé (téléphone, e-mail, SMS). Dans tous les cas :
- présentez-vous et dites qui vous représentez ;
- parlez d'un sujet en rapport avec l'activité du commerce ;
- respectez immédiatement toute demande d'opposition ;
- n'envoyez pas de messages en masse.
Vous prospectez en votre nom et restez responsable de vos envois. Les règles applicables sont expliquées par la CNIL en France ; en Suisse, la loi contre la concurrence déloyale s'applique aussi. En cas de doute, demandez conseil à un juriste.`, "legal loi cnil bloctel demarchage illegal spam"],
]);
