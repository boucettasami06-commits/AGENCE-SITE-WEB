import "server-only";
import { lot } from "./seed-format";

/** Lot 1 : fleuriste, pizzeria, boulangerie-pâtisserie, garage, plombier, électricien. Six situations par métier, toutes fictives. */
export const LOT_1 = lot(100, [
  {
    trade: "Fleuriste",
    services: "Bouquet de saison | dès 28 €\nBouquet de mariée | dès 120 €\nComposition de table | dès 45 €\nDeuil et hommages | sur demande\nAbonnement fleurs, par mois | 35 €",
    hours: "Lundi : fermé\nMardi : 9:00-12:30, 14:30-19:00\nMercredi : 9:00-12:30, 14:30-19:00\nJeudi : 9:00-12:30, 14:30-19:00\nVendredi : 9:00-19:00\nSamedi : 9:00-19:00\nDimanche : 9:00-12:30",
    scripts: [
      { key: "fleuriste-fete-des-meres", name: "Tige et Brindille", city: "Chambéry", cp: "73000", region: "Auvergne-Rhône-Alpes", who: "Maud Perrin", age: 44, since: "12 ans", staff: "1 salariée", site: "absent", tool: "Aucun", insta: "Quelques bouquets par mois", google: "4,7 sur 5 avec 58 avis",
        perso: "Épuisée mais polie. Elle parle vite, les mains pleines d'eau et de feuilles.", desc: "Des fleurs de saison, coupées le matin et composées devant vous.",
        title: "Fleuriste : l'avant-veille de la fête des Mères", cat: "Mauvais moment", level: "moyen", type: "Débordée", goal: "Trouver un moment après la fête", outcome: "non_abouti", obj: "Je n'ai pas le temps",
        ctx: "Vendredi, 10 h, deux jours avant la fête des Mères. Le prospecteur n'a pas regardé le calendrier.", sit: "Soixante commandes à préparer, le téléphone sonne sans arrêt.", diff: "Elle note les commandes sur des bouts de papier et en perd.", dir: "Elle travaille pendant tout l'appel : ciseaux, papier froissé, eau. Le prospecteur comprend son erreur au milieu et raccourcit.",
        say: `J Bruit de sécateur et de papier.
C {etablissement}, bonjour, c'est pour dimanche ? ~ Mécanique, elle a dit cette phrase vingt fois.
P Bonjour, non, ce n'est pas une commande. Ici {prospecteur}, je crée des sites pour les fleuristes.
C Un site ? Vous savez quel jour on est ? ~ Plus fatiguée que fâchée.
P Vendredi… Ah. Avant la fête des Mères. Je suis désolé, c'est le pire moment.
C Voilà. J'ai soixante bouquets et deux bras.
P Je vous laisse travailler. Mardi, ce sera plus calme ?
C Mardi, je dors. ~ Un petit rire, malgré elle.
P Alors mercredi matin.
C Peut-être, je ne vous promets rien… Oui madame, j'arrive !
P Bon courage pour dimanche.
J Elle a déjà raccroché. Il note : « Fleuriste : jamais avant une fête. Mercredi, sans certitude. »`,
        reb: ["Je n'ai pas le temps.|Je l'entends. Je vous rappelle après la fête, un matin calme.", "Rappelez la semaine prochaine.|Mercredi en début de matinée, avant l'arrivage, ça vous irait ?"] },
      { key: "fleuriste-retraite", name: "Au Jardin de Solange", city: "Moulins", cp: "03000", region: "Auvergne-Rhône-Alpes", who: "Solange Aubert", age: 63, since: "31 ans", staff: "Seule", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,9 sur 5 avec 22 avis",
        perso: "Douce, bavarde, sûre de son choix. Elle appelle tout le monde « mon petit ».", desc: "Une boutique de quartier où l'on prend des nouvelles avant de choisir ses fleurs.",
        title: "Fleuriste : je ferme au printemps", cat: "Refus définitif", level: "facile", type: "Aimable, sans besoin", goal: "Comprendre la situation et savoir s'arrêter", outcome: "refus", obj: "Je n'ai pas besoin de nouveaux clients",
        ctx: "Mardi, 9 h 30. Appel tranquille, elle a tout son temps.", sit: "Elle cède son bail au printemps, sans repreneur.", diff: "Aucune : le commerce s'arrête.", dir: "Tendre et lent. Le prospecteur ne cherche pas à sauver l'appel. La fin doit laisser une bonne impression.",
        say: `C Oui, bonjour ?
P Bonjour Madame {nom_gerant}, ici {prospecteur}. J'aide les fleuristes à avoir leur propre page internet. Je ne vous prends pas en plein travail ?
C Pas du tout, mon petit, le mardi il n'y a que moi et les pivoines.
P Vos clientes parlent de vous avec beaucoup d'affection dans les avis.
C Elles sont gentilles. Trente et un ans que je les vois passer.
P Trente et un ans… Et aujourd'hui, comment on vous trouve quand on n'est pas du quartier ?
C On ne me trouve pas ! Et ce n'est pas grave : je ferme en mars. ~ Aucune tristesse, plutôt du soulagement.
P Ah, vous partez à la retraite ? Quelqu'un reprend la boutique ?
C Non. Le bail part à un opticien. Alors votre page, vous comprenez…
P Je comprends très bien, elle ne vous servirait à rien. Je n'insiste pas.
C Vous êtes le premier à ne pas insister.
P Profitez bien de vos dernières pivoines, Madame {nom_gerant}.
C Merci, mon petit. Bonne chance à vous.`,
        reb: ["Je n'ai pas besoin de nouveaux clients.|Je comprends. Si la boutique était reprise un jour, ce serait au repreneur d'en décider.", "Je ferme bientôt.|Alors une page n'aurait pas de sens. Je le note, vous ne serez pas rappelée."] },
      { key: "fleuriste-instagram", name: "Pétale Vif", city: "Vevey", cp: "1800", region: "Vaud", who: "Nadia Rochat", age: 34, since: "5 ans", staff: "2 collaboratrices", site: "absent", tool: "Aucun", insta: "5 800 abonnés, beaucoup de mariages", google: "4,8 sur 5 avec 73 avis", swiss: true,
        perso: "Créative et directe. Elle s'anime dès qu'on parle de mariages.", desc: "Atelier floral spécialisé dans les mariages et les tables de fête, au bord du lac.",
        title: "Fleuriste : c'est quoi la différence avec Instagram ?", cat: "Réseaux sociaux", level: "moyen", type: "Très active en ligne", goal: "Obtenir un rendez-vous à l'atelier", outcome: "rdv", obj: "Je ne vois pas la différence avec mes réseaux",
        ctx: "Mercredi, 9 h 15. Le prospecteur a compté les questions sous ses dernières publications.", sit: "Ses photos plaisent, mais chaque publication reçoit les mêmes questions sur les prix.", diff: "Elle répond le soir, tard, à des futurs mariés qui ont souvent déjà signé ailleurs.", dir: "Rythme vif. La comparaison avec le classeur doit sembler trouvée sur le moment.",
        say: `C Atelier {etablissement}, {contact}, bonjour !
P Bonjour {contact}, ici {prospecteur}, je crée des sites pour des artisans de la Riviera. L'arche blanche de samedi dernier, c'était vous ?
C Oui ! Quatre heures de montage, sous la pluie. ~ Fière.
P Elle est magnifique. J'ai lu les commentaires : sur douze, neuf demandent le prix.
C Toujours. Je réponds le soir, dans mon lit.
P Et ils attendent votre réponse ?
C Pas tous, non. Mais bon, j'ai Instagram, je ne vois pas ce qu'un site ferait de plus. C'est les mêmes photos.
P Les mêmes photos, oui. Vous avez un classeur, à l'atelier, que vous montrez aux mariés ?
C Bien sûr, avec les formules et les tarifs de départ.
P Instagram, c'est votre vitrine sur la rue. Le site, ce serait le classeur, ouvert même quand vous dormez.
C Hm. Le classeur ouvert… J'aime bien. ~ Elle sourit, on l'entend.
P On y mettrait trois formules avec un prix de départ, et un formulaire avec la date et le lieu du mariage.
C La date, ça m'éviterait déjà la moitié des messages.
P Je peux vous montrer à quoi ça ressemblerait. Vingt minutes à l'atelier, mardi 14 h ou jeudi 9 h ?
C Jeudi, 9 h. Mardi, je reçois les pivoines.
P Jeudi 9 h. Gardez votre classeur sous la main.`,
        reb: ["Ce sont les mêmes photos.|Oui, mais rangées par formule, avec un prix de départ. C'est ce qu'on vous demande dans les commentaires.", "Mes clients sont tous sur Instagram.|Ceux qui vous suivent, oui. La mère de la mariée, elle, cherche souvent sur Google.", "Je n'ai pas envie d'afficher mes prix.|On peut écrire « à partir de ». Ceux qui vous contactent sauront déjà à quoi s'attendre."] },
      { key: "fleuriste-reseau", name: "Les Fleurs d'Hippolyte", city: "Dijon", cp: "21000", region: "Bourgogne-Franche-Comté", who: "Hippolyte Garnier", age: 39, since: "7 ans", staff: "1 apprenti", site: "absent", tool: "Réseau de transmission florale", insta: "1 100 abonnés", google: "4,5 sur 5 avec 96 avis",
        perso: "Calculateur, ironique. Il connaît ses marges au centime.", desc: "Fleurs françaises en priorité, livrées à vélo dans toute la ville.",
        title: "Fleuriste : je travaille déjà avec un réseau de livraison", cat: "Plateforme", level: "difficile", type: "Gestionnaire, méfiant", goal: "Faire accepter une présentation", outcome: "rdv", obj: "Je travaille déjà avec une plateforme",
        ctx: "Lundi, 15 h, jour de comptabilité. Il a ses factures devant lui.", sit: "Une partie de ses commandes vient d'un réseau qui garde une commission.", diff: "Les clients du réseau ne savent même pas quel fleuriste a fait leur bouquet.", dir: "Échange de joueurs d'échecs. Le prospecteur ne promet jamais d'économie : il laisse le gérant faire le calcul.",
        say: `C Hippolyte, j'écoute.
P Bonjour, ici {prospecteur}. Je crée des sites pour les fleuristes. J'ai une question avant de vous expliquer quoi que ce soit.
C Allez-y, je fais ma compta, tout me distrait.
P Quand quelqu'un vous commande un bouquet par le réseau, il sait que ça vient de chez vous ?
C Non. Il croit que ça vient du réseau. C'est bien le problème. ~ Il pose son stylo.
P Et s'il est content, il rappelle qui ?
C Le réseau, évidemment. Mais ils m'apportent du volume, je ne vais pas les quitter.
P Je ne vous le conseille pas. Je parle de ceux qui habitent à dix minutes et qui aimeraient commander chez vous directement.
C Ils n'ont qu'à téléphoner.
P Ils peuvent. À 22 h, la veille d'un anniversaire, ils font quoi ?
C Ils vont sur le réseau. ~ Un temps. Il a compris tout seul.
P Une page avec six bouquets, vos zones de livraison et un formulaire. Le réseau reste, vous ajoutez votre porte d'entrée.
C Et ça me rapporte combien ?
P Je ne sais pas, et je me méfierais de quelqu'un qui vous donne un chiffre. Vous connaissez vos marges mieux que moi.
C Bonne réponse. Venez me montrer ça, mais avec les conditions écrites.
P Lundi prochain, 15 h, pendant la compta ?
C Lundi 15 h. Apportez un café.`,
        reb: ["Le réseau m'apporte du volume.|Gardez-le. La page est pour ceux qui vous connaissent déjà et veulent commander chez vous.", "Ils n'ont qu'à téléphoner.|En journée, oui. Et le soir, quand la boutique est fermée ?", "Ça me rapporte combien ?|Je ne peux pas le garantir. Vous pourrez compter vous-même les commandes venues de la page."] },
      { key: "fleuriste-ouverture", name: "Mousse et Lichen", city: "Angers", cp: "49000", region: "Pays de la Loire", who: "Inès Caron", age: 28, since: "3 semaines", staff: "Seule", site: "absent", tool: "Aucun", insta: "240 abonnés", google: "Fiche créée la semaine dernière, sans photo",
        perso: "Enthousiaste, un peu dépassée. Elle note tout.", desc: "Fleurs séchées, plantes d'intérieur et ateliers du samedi.",
        title: "Fleuriste : je viens d'ouvrir", cat: "Ouverture récente", level: "facile", type: "Nouvelle installée", goal: "Fixer une visite rapidement", outcome: "accepte", obj: "Je ne sais pas par où commencer",
        ctx: "Jeudi, 11 h. La boutique a ouvert il y a trois semaines.", sit: "Des passants curieux, peu de clients réguliers. Les ateliers du samedi ne se remplissent pas.", diff: "Personne ne sait que les ateliers existent.", dir: "Beaucoup d'énergie côté cliente. Le prospecteur doit la ralentir et la protéger d'une dépense inutile.",
        say: `C {etablissement}, bonjour ! Pardon, je n'ai pas encore l'habitude de répondre. ~ Elle rit.
P C'est très bien dit. Bonjour {contact}, ici {prospecteur}. J'ai vu que vous veniez d'ouvrir, bravo !
C Merci ! Trois semaines. Je dors peu.
P Je crée des sites pour les commerces d'{ville}. J'ai voulu connaître la date de votre prochain atelier, et je n'ai rien trouvé.
C C'est samedi ! Il reste cinq places sur six… ~ La voix baisse un peu.
P Et ceux qui passent devant la boutique, ils le savent ?
C Il y a une affiche. Mais les gens passent vite.
P Une page avec la date, le prix et un bouton pour s'inscrire, ça vous aiderait ?
C Mais oui ! J'y pensais, je ne savais pas par où commencer. On peut faire ça quand ?
P Doucement, vous avez déjà beaucoup de frais. Commençons petit : une seule page, vos ateliers et vos horaires.
C Ça me rassure que vous disiez ça.
P Je passe demain à 9 h 30 avec un premier aperçu, et le prix écrit noir sur blanc.
C Demain 9 h 30, parfait. Je vous garde une fleur séchée.`,
        reb: ["Je n'ai pas encore les moyens.|Commençons par une seule page. Vous ajouterez le reste quand la boutique tournera.", "Je ne sais pas quoi mettre dessus.|Vos ateliers, vos horaires, trois photos. Le reste peut attendre."] },
      { key: "fleuriste-epoux", name: "Corolle Bleue", city: "Quimper", cp: "29000", region: "Bretagne", who: "Gwenola Le Bihan", age: 50, since: "16 ans", staff: "Son mari et une salariée", site: "ancien", tool: "Aucun", insta: "Compte partagé avec sa fille", google: "4,6 sur 5 avec 131 avis",
        perso: "Franche, rapide, décide sans tourner autour du pot.", desc: "Bouquets marins, deuil et cérémonies, dans une boutique bleue que tout le monde connaît.",
        title: "Fleuriste : mon site date de mon mariage", cat: "Site ancien", level: "facile", type: "Consciente du problème", goal: "Obtenir un accord de principe", outcome: "accepte", obj: "Mon site est vieux, je sais",
        ctx: "Mercredi, 14 h 40. Elle cherchait justement quelqu'un.", sit: "Un site fait par un cousin il y a quinze ans, avec un ancien numéro de fax.", diff: "Une famille endeuillée a appelé un numéro qui n'existe plus.", dir: "Complicité immédiate. Le moment grave du deuil doit être joué sobrement, au milieu de l'humour.",
        say: `C {etablissement}, bonjour.
P Bonjour Madame {nom_gerant}, ici {prospecteur}, je refais des sites pour les commerces. J'ai essayé de vous envoyer un fax.
C Un fax ?! ~ Elle éclate de rire.
P C'est ce que propose votre site.
C Mon Dieu. C'est mon cousin qui l'a fait, l'année de mon mariage. Ne regardez pas les photos.
P Je les ai vues. La coiffure est très réussie.
C Vous, vous me plaisez. Bon, en vrai, ce site me fait honte. ~ Son ton change.
P Il vous a déjà posé un problème concret ?
C Oui. Une famille a appelé l'ancien numéro pour des obsèques. Ils sont allés ailleurs, et je les connaissais.
P Je comprends que ça vous soit resté. Le premier geste, c'est de corriger ce numéro. Même si on ne travaille pas ensemble, faites-le.
C Personne ne me l'avait dit comme ça. Vous pourriez tout refaire ?
P Oui. Je prépare une page avec vos bouquets, la partie deuil bien séparée, et le bon numéro en haut.
C Allez-y. Je suis à la boutique vendredi toute la matinée.
P Vendredi 10 h. Je viens avec l'aperçu et un devis clair.
C Et sans fax.`,
        reb: ["Le cousin va mal le prendre.|Il a fait le premier, et il a servi quinze ans. On peut lui demander les accès avec un merci.", "J'ai peur que ce soit long.|Il me faut vos photos et vos tarifs. Je vous écrirai le délai une fois que je les ai."] },
    ],
  },
  {
    trade: "Pizzeria",
    services: "Margherita | 10 €\nReine | 12 €\nQuatre fromages | 13 €\nPizza du mois | 15 €\nTiramisu maison | 6 €",
    hours: "Lundi : fermé\nMardi : 18:00-22:00\nMercredi : 18:00-22:00\nJeudi : 12:00-14:00, 18:00-22:00\nVendredi : 12:00-14:00, 18:00-23:00\nSamedi : 12:00-14:00, 18:00-23:00\nDimanche : 18:00-22:00",
    scripts: [
      { key: "pizzeria-livreurs", name: "Forno Basso", city: "Saint-Étienne", cp: "42000", region: "Auvergne-Rhône-Alpes", who: "Enzo Marchetti", age: 36, since: "6 ans", staff: "3 salariés", site: "absent", tool: "Application de livraison", insta: "Vidéos de pâte, irrégulières", google: "4,4 sur 5 avec 410 avis",
        perso: "Nerveux, coupe la parole, compte ses minutes.", desc: "Pâte levée 48 heures, four à bois et carte courte.",
        title: "Pizzeria : les applis font tout, je n'ai besoin de rien", cat: "Plateforme", level: "difficile", type: "Pressé et sûr de lui", goal: "Obtenir dix minutes un après-midi", outcome: "refus", obj: "Je travaille déjà avec une plateforme",
        ctx: "Jeudi, 16 h. Il prépare ses pâtons.", sit: "Les deux tiers de ses commandes passent par une application.", diff: "Il s'en plaint à ses collègues, mais refuse d'en parler à un inconnu.", dir: "Le refus arrive en trois temps, de plus en plus net. Le prospecteur tente une seule fois de rebondir.",
        say: `C Forno Basso, on ouvre à 18 h.
P Bonjour, je ne commande pas. Ici {prospecteur}, je crée des sites pour des restaurants d'ici.
C Pas besoin. ~ Du tac au tac.
P D'accord. Juste une question : vos habitués, ils commandent aussi par l'application ?
C Tout le monde commande par l'application. C'est comme ça maintenant.
P Même ceux qui habitent en face ?
C Même eux. Et alors ? Ça tombe, je cuis, ça part. ~ On entend la pâte claquer sur le plan de travail.
P Une page à vous leur permettrait d'appeler ou de passer directement.
C Et j'embauche qui pour répondre au téléphone ? Non, écoutez, ça me va très bien comme ça.
P C'est un vrai argument, je n'y avais pas pensé.
C Voilà. Donc non merci, et pas la peine de rappeler.
P C'est noté, je ne vous rappellerai pas. Bonne soirée de service.
J Il raccroche. Le prospecteur écrit : « Il a raison sur un point : une commande de plus, il faut quelqu'un pour la prendre. »`,
        reb: ["Les applis font tout.|Elles s'occupent des commandes. Ce qu'un site ajoute, c'est votre nom et vos habitués à vous.", "Je n'ai personne pour le téléphone.|Alors une page avec des horaires de retrait serait plus utile qu'un numéro."] },
      { key: "pizzeria-employe", name: "Chez Zio Beppe", city: "Mulhouse", cp: "68100", region: "Grand Est", who: "Giuseppe Lombardi", age: 57, since: "22 ans", staff: "4 salariés", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,6 sur 5 avec 280 avis",
        perso: "Absent pendant l'appel. C'est Dylan, serveur de 20 ans, qui répond : gentil, évasif, sur ses gardes.", desc: "La pizzeria familiale du quartier depuis vingt-deux ans.",
        title: "Pizzeria : le patron n'est pas là", cat: "Interlocuteur absent", level: "facile", type: "Employé qui filtre", goal: "Savoir quand joindre le gérant", outcome: "non_abouti", obj: "Le responsable n'est pas disponible",
        ctx: "Mercredi, 17 h 30. Un serveur dresse la salle.", sit: "Le gérant fait les courses et passe en cuisine à 18 h.", diff: "Les demandes de groupes arrivent sur des papiers que personne ne retrouve.", dir: "Le prospecteur traite le serveur en allié. L'appel n'aboutit pas, mais il en sort avec un prénom et un horaire.",
        say: `C Pizzeria, bonsoir.
P Bonsoir, ici {prospecteur}. Je cherche Monsieur {nom_gerant}, il est là ?
C Non, il fait les courses. C'est à quel sujet ? ~ Prudent, on lui a dit de se méfier.
P Je prépare une page internet pour le restaurant et j'aimerais la lui montrer. Ce n'est pas lui qui me l'a demandé, je préfère vous le dire.
C Ah, d'accord. Il est pas trop internet, je vous préviens.
P Merci de me prévenir ! Vous vous appelez comment ?
C Dylan.
P Dylan, à quel moment est-ce qu'il a cinq minutes sans être dérangé ?
C Le jeudi vers 15 h, il fait ses papiers dans la salle. Mais il décroche pas toujours.
P Je tenterai jeudi 15 h, alors. Je peux lui dire que je vous ai eu au téléphone ?
C Euh… oui, dites que c'est moi qui ai pris l'appel. Je lui laisse un mot ?
P Avec plaisir. Écrivez : « {prospecteur}, pour une page internet, rappelle jeudi. » Et merci, vous m'avez bien aidé.
C De rien. Bonne soirée.
J Pas de rendez-vous. Mais deux informations : Dylan, et jeudi 15 h.`,
        reb: ["C'est à quel sujet ?|Je prépare une page pour le restaurant. Il ne m'attend pas, j'aimerais juste trouver le bon moment.", "Envoyez un e-mail.|Volontiers. Il le lit lui-même, ou c'est quelqu'un d'autre ?"] },
      { key: "pizzeria-carte", name: "La Pâte Haute", city: "Perpignan", cp: "66000", region: "Occitanie", who: "Laetitia Soler", age: 41, since: "9 ans", staff: "2 salariés", site: "insuffisant", tool: "Aucun", insta: "2 000 abonnés", google: "4,7 sur 5 avec 190 avis",
        perso: "Précise, un peu sèche au début, juste ensuite.", desc: "Pizza à la part, pâte épaisse et légumes du marché.",
        title: "Pizzeria : mon site marche très bien, merci", cat: "Déjà équipée", level: "moyen", type: "Déjà équipée, sur la défensive", goal: "Montrer un problème précis sur son téléphone", outcome: "rdv", obj: "Mon site actuel fonctionne bien",
        ctx: "Mardi, 15 h 20. Le prospecteur a ouvert le site sur son téléphone avant d'appeler.", sit: "Un site récent, mais la carte est un fichier à télécharger que certains téléphones n'affichent pas bien.", diff: "On lui demande sans cesse si elle a des pizzas sans gluten, alors que c'est écrit.", dir: "Elle vérifie en direct : on doit entendre qu'elle tapote. Le retournement est silencieux.",
        say: `C La Pâte Haute.
P Bonjour Madame {nom_gerant}, ici {prospecteur}. Je travaille sur des sites de restaurants, et je suis passé par le vôtre.
C Il est très bien, mon site. Il a deux ans. ~ Fermée.
P Les photos sont superbes, oui. Il vous amène du monde ?
C Je suppose. Je ne regarde pas.
P On vous téléphone encore pour des choses qui sont écrites dessus ?
C Tout le temps. Le sans gluten, par exemple. C'est marqué, pourtant.
P Vous avez votre téléphone sous la main ? Ouvrez la carte.
C Attendez… Il me demande de télécharger un fichier. ~ Elle marmonne.
P Et une fois ouvert ?
C C'est écrit tout petit. Il faut zoomer. Le sans gluten est… en bas de la deuxième page.
J Un silence. On entend un four qui sonne.
C D'accord. Je vois le souci.
P Le site est bon, il lui manque une carte lisible. Je peux vous montrer une version où elle s'affiche directement.
C Il faut tout refaire ?
P Peut-être pas. Je préfère regarder avec vous avant de vous dire quoi que ce soit. Jeudi 15 h 30, ou lundi matin ?
C Jeudi. Et n'essayez pas de me vendre un truc énorme.
P Seulement ce qui est utile, promis.`,
        reb: ["Mon site a deux ans.|Il est joli. La question, c'est ce qui se passe quand on l'ouvre avec le pouce, dans la rue.", "J'ai déjà payé pour ça.|Raison de plus pour ne pas tout refaire si une correction suffit.", "C'est mon prestataire qui gère.|Il peut peut-être corriger la carte. Posez-lui la question avant de me voir."] },
      { key: "pizzeria-bouche", name: "Il Cortile", city: "Neuchâtel", cp: "2000", region: "Neuchâtel", who: "Marco Bianchi", age: 48, since: "13 ans", staff: "3 employés", site: "absent", tool: "Aucun", insta: "Compte tenu par sa nièce", google: "4,5 sur 5 avec 205 avis", swiss: true,
        perso: "Théâtral, généreux, adore raconter. Il faut l'écouter pour avancer.", desc: "Une cour intérieure, quarante places l'été et des pizzas fines comme à Rome.",
        title: "Pizzeria : tout le quartier me connaît", cat: "Bouche-à-oreille", level: "moyen", type: "Bavard et fier", goal: "Parler des groupes et fixer une date", outcome: "rdv", obj: "Je travaille au bouche-à-oreille",
        ctx: "Lundi, 11 h, jour de fermeture. Il est de très bonne humeur.", sit: "La cour est pleine en été, la salle vide en hiver. Il aimerait accueillir des repas d'entreprise.", diff: "Personne en dehors du quartier ne connaît la salle du fond.", dir: "Laisser le personnage prendre toute la place. Le prospecteur gagne en l'écoutant, puis en ramenant une seule phrase.",
        say: `C Pronto ! Pardon, bonjour !
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}. Je fais des sites pour les restaurants de la région. On m'a parlé de votre cour.
C Ah, la cour ! Mon beau-père l'a pavée lui-même, en 1988, avec une brouette. ~ Il part dans l'histoire.
P En 1988, à la brouette ?
C Trois semaines ! Et maintenant, l'été, il faut réserver. Alors un site, vous savez… tout le quartier me connaît.
P Ça s'entend. Et l'hiver, quand la cour est fermée ?
C L'hiver… l'hiver, c'est plus calme. ~ Le volume baisse.
P Vous avez une salle à l'intérieur ?
C Magnifique ! Trente places, une cheminée. Personne ne le sait.
P Une entreprise qui cherche où faire son repas de décembre, elle peut la découvrir comment ?
C Elle ne peut pas. À moins de connaître ma nièce.
P Une page avec la salle, la cheminée, un menu de groupe et un formulaire. Ce serait pour ceux qui n'habitent pas le quartier.
C Vous mettriez la cheminée en photo ?
P En premier.
C Venez la voir, elle est chaude ! Lundi prochain, je vous fais un café.
P Lundi 11 h ? J'aurai préparé un premier aperçu.
C Lundi 11 h. Et vous mangerez quelque chose.`,
        reb: ["Tout le quartier me connaît.|C'est une chance. Et les entreprises de l'autre côté de la ville, l'hiver ?", "Ma nièce s'occupe d'internet.|Très bien, invitez-la lundi. Elle connaît sûrement vos meilleures photos."] },
      { key: "pizzeria-prix", name: "Pizza Gravité", city: "Rennes", cp: "35000", region: "Bretagne", who: "Yanis Benali", age: 29, since: "2 ans", staff: "2 salariés", site: "absent", tool: "Aucun", insta: "4 300 abonnés", google: "4,8 sur 5 avec 150 avis",
        perso: "Direct, moderne, déteste perdre du temps mais décide vite.", desc: "Pizzas créatives et bières locales, dans un ancien garage à vélos.",
        title: "Pizzeria : dites-moi le prix d'abord", cat: "Budget", level: "facile", type: "Demande le prix d'emblée", goal: "Répondre franchement et fixer une date", outcome: "accepte", obj: "C'est combien ?",
        ctx: "Mercredi, 16 h 10. Il répond entre deux livraisons.", sit: "Il voulait une page depuis des mois, sans avoir pris le temps de chercher.", diff: "Ses clients demandent la pizza du mois par message.", dir: "Ping-pong rapide. Le prix est donné à la troisième réplique, sans hésitation.",
        say: `C Pizza Gravité, salut.
P Salut, ici {prospecteur}. Je crée des sites pour des restos de {ville}. Vous avez une minute ?
C C'est combien ?
P [Votre prix] pour une page complète, mise en ligne comprise. L'adresse du site est à votre nom, elle se paie à part chaque année.
C Ok. Et par mois ? ~ Il note.
P Rien d'obligatoire. Un suivi existe si vous voulez que je change la pizza du mois pour vous.
C La pizza du mois, c'est exactement ce qu'on me demande.
P Elle serait tout en haut, avec la photo.
C J'attendais que quelqu'un me réponde clairement, en fait. J'ai demandé à deux agences, elles voulaient un rendez-vous avant de me parler d'argent.
P Moi aussi j'en veux un, mais pour vous montrer la page.
C Logique. Demain 15 h ?
P Demain 15 h. Envoyez-moi trois photos ce soir, elle sera plus ressemblante.
C Je t'envoie ça. À demain.`,
        reb: ["C'est combien ?|[Votre prix], mise en ligne comprise. Voici ce qui n'est pas compris : l'adresse du site, à votre nom, chaque année.", "Et si je veux changer la carte moi-même ?|On en parle demain : selon la fréquence, un suivi ou une formule à la demande."] },
      { key: "pizzeria-camion", name: "Le Camion de Rosalie", city: "Brive", cp: "19100", region: "Nouvelle-Aquitaine", who: "Rosalie Teyssier", age: 45, since: "4 ans", staff: "Seule", site: "absent", tool: "Aucun", insta: "900 abonnés", google: "Adresse fausse : celle de son domicile",
        perso: "Joviale, organisée, vit dans son camion.", desc: "Un camion à pizzas, un four à bois et un village différent chaque soir.",
        title: "Pizzeria : personne ne sait où est mon camion", cat: "Fiche Google seulement", level: "facile", type: "Naturellement intéressée", goal: "Proposer une solution simple", outcome: "accepte", obj: "Je n'ai pas d'adresse fixe",
        ctx: "Mardi, 10 h. Elle fait sa pâte à la maison.", sit: "Un emplacement par soir. Google envoie les clients devant chez elle.", diff: "Un client a sonné à sa porte un dimanche soir.", dir: "Comédie légère. L'histoire du client en chaussettes est le sommet de l'appel.",
        say: `C Oui allô, Rosalie !
P Bonjour {contact}, ici {prospecteur}. Je crée des sites pour des commerces du coin. Je vous cherche ce soir, et Google m'envoie dans un lotissement.
C C'est chez moi ! ~ Elle rit fort.
P C'est ce que je craignais.
C Dimanche, un monsieur a sonné. J'étais en chaussettes devant la télé. Il voulait une quatre fromages.
P Et il l'a eue ?
C Il a eu une tisane. Le camion était vide !
P Ce soir, vous êtes où ?
C Le mardi, à Malemort. Mais il faut le savoir.
P Une page avec un seul tableau : le jour, le village, l'heure. Et un numéro pour commander.
C Juste ça ?
P Juste ça. C'est la question que tout le monde vous pose.
C Oh, mais faites-le ! Je vous dis oui tout de suite.
P Attendez de voir la page et le prix avant de dire oui. Je passe au camion ce soir ?
C À Malemort, devant la mairie, à partir de 18 h.
P J'y serai. Et on corrigera aussi l'adresse sur Google, pour vos dimanches.
C Mes chaussettes vous remercient.`,
        reb: ["Je n'ai pas d'adresse fixe.|C'est la raison d'avoir une page : elle dit où vous êtes chaque soir.", "Et si je change d'emplacement ?|On prévoit une ligne facile à modifier, ou vous m'envoyez un message."] },
    ],
  },
  {
    trade: "Boulangerie-pâtisserie",
    services: "Baguette de tradition | 1,30 €\nPain au levain, le kilo | 6,80 €\nCroissant | 1,40 €\nTarte aux fruits, 6 parts | 24 €\nGâteau d'anniversaire | dès 32 €",
    hours: "Lundi : 6:30-19:00\nMardi : 6:30-19:00\nMercredi : fermé\nJeudi : 6:30-19:00\nVendredi : 6:30-19:00\nSamedi : 6:30-19:00\nDimanche : 6:30-13:00",
    scripts: [
      { key: "boulangerie-rue", name: "Le Pétrin d'Armand", city: "Limoges", cp: "87000", region: "Nouvelle-Aquitaine", who: "Armand Delage", age: 55, since: "19 ans", staff: "4 salariés", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,3 sur 5 avec 88 avis",
        perso: "Carré, matinal, un brin provocateur. Il aime avoir le dernier mot.", desc: "Pain au levain, cuisson sur pierre et farine de la région.",
        title: "Boulanger : le pain, ça ne se vend pas sur internet", cat: "Pas de besoin", level: "difficile", type: "Convaincu du contraire", goal: "Ouvrir une discussion sur les commandes", outcome: "refus", obj: "Je n'ai pas besoin de nouveaux clients",
        ctx: "Lundi, 14 h. Il a fini sa journée et parle volontiers, mais son avis est fait.", sit: "Une file d'attente le matin, une clientèle fidèle à deux cents mètres.", diff: "Il ne prend pas de commandes de gâteaux : trop compliqué.", dir: "Duel poli. Le prospecteur reconnaît que l'argument est bon. Le refus est presque une plaisanterie.",
        say: `C Delage.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}. Votre fournée est finie ?
C Depuis midi. Vous vendez quoi ?
P Des sites internet, pour les commerces de {ville}.
C Et vous croyez que les gens cherchent leur baguette sur internet ? ~ Il s'amuse.
P La baguette, non. Un gâteau pour vingt personnes, peut-être.
C Je n'en fais pas. Ça prend de la place, ça prend du temps, et les gens annulent.
P Alors là, vous me coupez l'herbe sous le pied.
C Je fais du pain, je le vends à deux cents mètres à la ronde. À 11 h, il n'y en a plus.
P Si tout est vendu à 11 h, je ne vois pas ce que je pourrais vous apporter.
C Voilà quelqu'un de sensé. ~ Désarmé, presque déçu de ne pas se battre.
P Je vous souhaite des fournées toujours trop courtes.
C Passez avant 11 h, si vous voulez en goûter.
P Je mettrai un réveil. Bonne journée.`,
        reb: ["On ne cherche pas son pain sur internet.|Le pain, rarement. Les commandes de fêtes, davantage. Vous en prenez ?", "Je vends tout chaque jour.|Alors vous avez raison, je n'ai rien d'utile à vous proposer."] },
      { key: "boulangerie-email", name: "Farine et Compagnie", city: "Fribourg", cp: "1700", region: "Fribourg", who: "Claudine Overney", age: 46, since: "10 ans", staff: "6 employés", site: "ancien", tool: "Aucun", insta: "600 abonnés", google: "4,4 sur 5 avec 112 avis", swiss: true,
        perso: "Efficace et distante. Elle clôt les appels avec un e-mail.", desc: "Deux boutiques, un laboratoire et des commandes pour les entreprises.",
        title: "Boulangère : envoyez-moi un e-mail", cat: "Demande d'e-mail", level: "moyen", type: "Évite la conversation", goal: "Obtenir une date après l'envoi", outcome: "non_abouti", obj: "Envoyez-moi un e-mail",
        ctx: "Mardi, 9 h 50. Elle répond depuis son bureau, entre deux livraisons.", sit: "Des commandes d'entreprises prises par téléphone et recopiées à la main.", diff: "Elle reçoit dix démarchages par semaine et les traite tous de la même façon.", dir: "Ton administratif. Le prospecteur réussit à poser une question, mais n'obtient pas de date. Il doit accepter l'incertitude.",
        say: `C Overney, bonjour.
P Bonjour Madame {nom_gerant}, ici {prospecteur}, je crée des sites pour les boulangeries. Je vois que vous livrez aussi des entreprises.
C Oui. Envoyez-moi un e-mail, l'adresse est sur la porte. ~ Automatique.
P Bien sûr. Pour ne pas vous écrire une généralité : ces commandes d'entreprises, elles arrivent comment ?
C Par téléphone. Et on les recopie.
P Donc si je vous montre un formulaire de commande, c'est utile. Si je vous parle de photos de croissants, non.
C C'est ça. ~ Un quart de seconde d'intérêt.
P Je vous envoie un exemple d'une page, aujourd'hui avant midi. Je vous appelle jeudi pour avoir votre avis ?
C Si ça m'intéresse, je vous répondrai.
P Entendu. Et si je n'ai pas de nouvelles, je vous appelle une seule fois, la semaine prochaine. Ça vous convient ?
C Une fois, d'accord. Bonne journée.
J Pas de date, mais une permission. Il écrit : « E-mail avant midi : uniquement le formulaire. Un seul rappel. »`,
        reb: ["Envoyez-moi un e-mail.|Volontiers. Qu'est-ce qui vous serait utile de voir dedans, pour que je ne vous fasse pas perdre de temps ?", "Je reçois dix propositions par semaine.|Je m'en doute. La mienne tiendra en un écran, avec un seul exemple."] },
      { key: "boulangerie-buches", name: "Maison Tavernier et Filles", city: "Reims", cp: "51100", region: "Grand Est", who: "Élodie Tavernier", age: 38, since: "3 générations", staff: "7 salariés", site: "absent", tool: "Aucun", insta: "3 500 abonnés", google: "4,6 sur 5 avec 240 avis",
        perso: "Organisée, inquiète pour ses équipes, réfléchit à voix haute.", desc: "Trois générations de pâtissières, des entremets et des biscuits roses.",
        title: "Pâtissière : décembre est un cauchemar", cat: "Manque de temps", level: "moyen", type: "Débordée mais lucide", goal: "Montrer un formulaire de commande", outcome: "rdv", obj: "Je n'ai pas le temps de m'occuper de ça",
        ctx: "Un jeudi d'octobre, 14 h 30. Elle prépare déjà les fêtes.", sit: "Quatre cents bûches commandées par téléphone en décembre, sur un cahier.", diff: "L'an dernier, trois familles sont reparties sans leur bûche.", dir: "La tension monte quand elle raconte les trois familles. Le prospecteur ralentit et propose peu.",
        say: `C {etablissement}, Élodie.
P Bonjour {contact}, ici {prospecteur}. Je crée des sites pour des pâtisseries. Vous êtes déjà en train de penser à Noël ?
C Je n'en dors plus. Pourquoi ?
P Je me demandais comment vous preniez vos commandes de bûches.
C Dans un cahier. Un gros cahier. ~ Elle soupire.
P Et ça tient ?
C L'an dernier, on en a perdu trois. Un 24 décembre, à 18 h. Des gens que je connais depuis que je suis petite.
J Elle s'arrête. Le prospecteur attend.
P Je comprends que vous n'ayez pas envie de revivre ça.
C Non. Mais je n'ai pas le temps de monter un site maintenant. C'est octobre, c'est déjà trop tard.
P Pas un site entier. Une page avec vos bûches, la taille, le jour de retrait. Chaque commande vous arrive par écrit.
C Et ma mère, qui prend les commandes au comptoir ?
P Elle garde son cahier. Vous aurez moins d'appels, et une trace des autres.
C Il vous faudrait quoi de moi ?
P La liste de vos bûches avec les prix, et une demi-heure pour vérifier.
C La liste, je l'ai. ~ Elle se redresse.
P Lundi 14 h 30, je vous montre la page. Si elle vous complique la vie, on laisse tomber.
C Lundi, 14 h 30. Avec ma mère. C'est elle qu'il faudra convaincre.
P Alors je lui apporterai un cahier neuf.`,
        reb: ["Je n'ai pas le temps.|Il me faut votre liste de bûches et une demi-heure. Je prépare tout le reste.", "Ma mère ne voudra jamais.|Elle garde son cahier. La page s'occupe seulement des commandes faites à distance.", "C'est trop tard pour cette année.|Pour un site complet, oui. Pour une page de commande, regardons-le lundi."] },
      { key: "boulangerie-associe", name: "Croûte Franche", city: "Toulon", cp: "83000", region: "Provence-Alpes-Côte d'Azur", who: "Mehdi Fabre", age: 32, since: "18 mois", staff: "Son associée et 2 salariés", site: "absent", tool: "Aucun", insta: "1 900 abonnés", google: "4,9 sur 5 avec 64 avis",
        perso: "Curieux, enthousiaste, mais décide tout à deux.", desc: "Une boulangerie à deux têtes : lui au pain, elle aux gâteaux.",
        title: "Boulanger : il faut que j'en parle à mon associée", cat: "Décision à plusieurs", level: "moyen", type: "Intéressé, décide à deux", goal: "Réunir les deux associés", outcome: "rdv", obj: "Je dois en parler à mon associé",
        ctx: "Jeudi, 13 h 45. L'associée est en rendez-vous.", sit: "Il croit au projet. Son associée se méfie des dépenses depuis l'ouverture.", diff: "Les demandes de gâteaux personnalisés arrivent par quatre canaux différents.", dir: "Le prospecteur ne pousse pas le gérant à décider seul. Il l'aide à préparer la discussion.",
        say: `C Croûte Franche, bonjour !
P Bonjour {contact}, ici {prospecteur}. J'ai goûté votre pain au seigle samedi, et je fais des sites. Dans cet ordre.
C Ah ! Il vous a plu ?
P Il n'a pas survécu au trajet. J'ai cherché si on pouvait commander un gâteau en ligne, et je n'ai pas trouvé.
C On nous le demande par Instagram, par téléphone, par SMS… et une fois sur un sac à pain. ~ Il rit.
P Et c'est vous qui répondez ?
C C'est mon associée, Clara. Elle devient folle. Franchement, ça nous aiderait, mais je ne peux pas décider sans elle.
P C'est normal, vous êtes deux. Qu'est-ce qu'elle va vous demander en premier ?
C Combien ça coûte, et si c'est vraiment utile maintenant.
P Alors préparons les deux réponses. Combien de demandes de gâteaux par semaine, à peu près ?
C Quinze ? Vingt ?
P Regardez ce soir avec elle le nombre exact. Moi, j'arrive avec la page et un prix écrit. Vous êtes ensemble quand ?
C Le lundi à 14 h, on fait le point tous les deux.
P Je viens à 14 h, et je pars à 14 h 20 pour vous laisser en parler.
C C'est bien, ça. Elle déteste décider devant les gens.
P Moi aussi. À lundi, {contact}.`,
        reb: ["Je dois en parler à mon associée.|Bien sûr. Le plus simple est que vous voyiez la page tous les deux. Quand êtes-vous ensemble ?", "Elle va trouver ça cher.|Comptez ensemble les demandes que vous recevez. Vous aurez une base pour juger."] },
      { key: "boulangerie-reprise", name: "Les Trois Épis", city: "Colmar", cp: "68000", region: "Grand Est", who: "Bastien Kuntz", age: 30, since: "2 mois", staff: "3 salariés repris", site: "ancien", tool: "Aucun", insta: "Compte de l'ancien propriétaire", google: "4,1 sur 5, avis de l'ancienne équipe",
        perso: "Déterminé, un peu inquiet de l'héritage. Il veut marquer un changement.", desc: "Une boulangerie reprise cet automne : nouvelles farines, nouvelles recettes, même four.",
        title: "Boulanger : je viens de reprendre la boutique", cat: "Reprise", level: "facile", type: "Repreneur motivé", goal: "Aider à annoncer le changement", outcome: "accepte", obj: "Le site est encore au nom de l'ancien propriétaire",
        ctx: "Lundi, 15 h. Il a repris l'affaire il y a deux mois.", sit: "Le site montre toujours l'ancien boulanger et ses prix.", diff: "Des clients n'osent pas revenir, à cause d'anciens avis.", dir: "Un ton de confidence. Le prospecteur prévient honnêtement que les anciens avis ne disparaîtront pas.",
        say: `C Les Trois Épis, Bastien.
P Bonjour {contact}, ici {prospecteur}. Je crée des sites pour des commerces d'Alsace. J'ai regardé le vôtre… c'est bien vous, sur la photo ?
C Non. C'est Roland. Il est parti en septembre. ~ Il soupire.
P Je me disais que vous aviez beaucoup vieilli.
C Merci. Les gens entrent et me demandent où il est. Et ils me parlent de ses avis.
P Vous avez changé quoi, depuis ?
C Tout ! Les farines, le levain, les horaires. J'ouvre le dimanche.
P Et on peut le savoir sans pousser la porte ?
C Non. C'est exactement ce que j'essaie de régler.
P Une page qui dit : nouvelle équipe, nouvelles recettes, ouvert le dimanche. Avec votre photo, cette fois.
C On peut effacer les vieux avis ?
P Non, et je ne vous promets pas ça. Par contre, vous pouvez y répondre et annoncer la reprise.
C J'apprécie que vous le disiez. Bon. Vous pouvez venir quand ?
P Mercredi, votre jour de fermeture ? J'aurai la page, et une petite liste : récupérer l'adresse du site auprès de Roland.
C Mercredi 10 h. Je vous ferai goûter le nouveau levain.`,
        reb: ["Le site est au nom de l'ancien.|Il faut lui demander de vous céder l'adresse. Sinon, on en prend une nouvelle à votre nom.", "Les avis sont mauvais.|Ils resteront. Mais une réponse qui annonce la reprise change la façon dont on les lit."] },
      { key: "boulangerie-sans-gluten", name: "L'Épi Doux", city: "Grenoble", cp: "38000", region: "Auvergne-Rhône-Alpes", who: "Salomé Vidal", age: 35, since: "3 ans", staff: "2 salariées", site: "insuffisant", tool: "Aucun", insta: "7 200 abonnés", google: "4,9 sur 5 avec 310 avis",
        perso: "Rigoureuse et chaleureuse. Elle parle comme une soignante.", desc: "Laboratoire sans gluten : pains, brioches et gâteaux pour ceux qui n'osaient plus en manger.",
        title: "Boulangère : mes clients viennent de loin", cat: "Site qui ne convertit pas", level: "facile", type: "Pose beaucoup de questions, prête à agir", goal: "Répondre précisément et convenir d'une présentation", outcome: "accepte", obj: "Les gens m'appellent quand même",
        ctx: "Mardi, 14 h 10. Elle a préparé une liste de questions avant même qu'il appelle.", sit: "Des clients font quarante minutes de route et trouvent parfois la boutique fermée ou vide.", diff: "Le site parle de sa philosophie, mais pas des stocks ni des réservations.", dir: "Elle enchaîne les questions sans méfiance. Le prospecteur répond court, et dit deux fois « je ne sais pas ».",
        say: `C L'Épi Doux, bonjour.
P Bonjour {contact}, ici {prospecteur}. Je travaille sur des sites de commerces. Le vôtre est très beau, et je n'ai pas compris comment réserver un pain.
C Il faut appeler. Je sais, c'est mal expliqué. Vous êtes qui, exactement ?
P Je suis seul, je crée et je refais des sites, surtout pour des artisans.
C Vous connaissez le sans gluten ? ~ Un petit test.
P Assez pour savoir que je ne dois rien écrire sur la santé sans que vous le validiez.
C Bien. On pourrait réserver un pain pour le lendemain ?
P Oui, avec un formulaire : le pain, le jour, le nom.
C Et afficher ce qui reste en temps réel ?
P En temps réel, je ne sais pas encore. Il faudrait que quelqu'un mette à jour le stock. Ça vous semble possible ?
C Non. Personne n'aura le temps.
P Alors commençons par la réservation. C'est elle qui évite la route pour rien.
C J'ai une dame qui vient de Gap. Elle a trouvé porte close en août. ~ Elle le dit doucement.
P Les fermetures seraient en haut de la page, avant la philosophie.
C Vous me plaisez. On se voit quand ?
P Jeudi à 14 h. Je vous montrerai la réservation, et vous vérifierez chaque mot.
C Jeudi 14 h. Je garde ma liste, elle n'est pas finie.
P J'espère bien.`,
        reb: ["Les gens m'appellent quand même.|Oui, ceux qui osent. Une réservation écrite éviterait la route pour rien aux autres.", "Il ne faut pas dire n'importe quoi sur le gluten.|Vous validez chaque phrase. Je n'écris rien sur la santé de moi-même."] },
    ],
  },
  {
    trade: "Garage automobile",
    services: "Vidange et filtres | dès 89 €\nPlaquettes avant | dès 110 €\nDiagnostic électronique | 55 €\nClimatisation, recharge | dès 75 €\nPréparation au contrôle technique | 49 €",
    hours: "Lundi : 8:00-12:00, 14:00-18:00\nMardi : 8:00-12:00, 14:00-18:00\nMercredi : 8:00-12:00, 14:00-18:00\nJeudi : 8:00-12:00, 14:00-18:00\nVendredi : 8:00-12:00, 14:00-17:00\nSamedi : fermé\nDimanche : fermé",
    scripts: [
      { key: "garage-complet", name: "Garage du Vieux Lavoir", city: "Aurillac", cp: "15000", region: "Auvergne-Rhône-Alpes", who: "Roger Vermande", age: 60, since: "33 ans", staff: "2 mécaniciens", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,8 sur 5 avec 31 avis",
        perso: "Taiseux, honnête, allergique au baratin.", desc: "Mécanique toutes marques, à l'ancienne : on vous montre la pièce usée.",
        title: "Garagiste : j'ai trois semaines d'attente", cat: "Pas de besoin", level: "moyen", type: "Complet, peu bavard", goal: "Vérifier s'il existe un vrai besoin", outcome: "refus", obj: "Je n'ai pas besoin de nouveaux clients",
        ctx: "Mardi, 13 h 50, juste avant la reprise.", sit: "Un planning rempli pour trois semaines et aucun mécanicien à embaucher.", diff: "Il refuse déjà des clients.", dir: "Très peu de mots. Les silences font le personnage. Le prospecteur propose une piste, puis s'efface.",
        say: `C Garage.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}. Je fais des sites pour les artisans du Cantal.
C J'ai trois semaines d'attente. ~ Constat, pas une vantardise.
P Trois semaines ? Alors vous ne cherchez pas de clients.
C Non.
P Un mécanicien, peut-être ?
C J'en cherche un depuis deux ans. Il n'y en a pas.
P Une page pour présenter l'atelier à des jeunes, ça vous parlerait ?
J Quatre secondes de silence. Une clé tombe.
C Non. L'école m'envoie des stagiaires. Je préfère les voir travailler.
P Je comprends. Dans ce cas, je n'ai rien d'utile pour vous.
C C'est honnête.
P Bon courage pour les trois semaines.
C Merci. ~ Il raccroche doucement, ce qui chez lui est un compliment.`,
        reb: ["J'ai trop de travail.|Alors plus de clients n'aurait pas de sens. Vous cherchez à recruter, peut-être ?", "Internet, ce n'est pas pour moi.|C'est votre droit. Je le note et je ne vous rappelle pas."] },
      { key: "garage-bruit", name: "Meca Plaine", city: "Le Mans", cp: "72000", region: "Pays de la Loire", who: "Sébastien Hamon", age: 43, since: "11 ans", staff: "3 mécaniciens", site: "ancien", tool: "Aucun", insta: "Aucun compte", google: "4,2 sur 5 avec 97 avis",
        perso: "Aimable mais jamais seul. Trois personnes lui parlent en même temps.", desc: "Entretien et réparation, véhicule de prêt sur demande.",
        title: "Garagiste : l'appel impossible", cat: "Mauvais moment", level: "difficile", type: "Interrompu sans arrêt", goal: "Fixer un rappel précis", outcome: "non_abouti", obj: "Rappelez-moi plus tard",
        ctx: "Vendredi, 16 h 30. L'heure où tout le monde récupère sa voiture.", sit: "File de clients au comptoir, un seul téléphone.", diff: "Les clients appellent pour savoir si leur voiture est prête.", dir: "Quatre interruptions, chacune différente : client, moteur, collègue, second téléphone. Comique de répétition, sans caricature.",
        say: `J Un moteur tourne, une radio, des voix.
C Meca Plaine, ne quittez pas. … Elle est devant, la Clio, les clés sont sur le contact ! … Oui ?
P Bonjour, ici {prospecteur}. Je crée des sites pour…
C Pardon, je ne vous entends pas ! Franck, coupe le moteur !
J Le moteur s'arrête.
P Je crée des sites pour les garages. Je tombe en plein rush, je crois.
C Le vendredi à cette heure-là, oui. Dites toujours.
P On vous appelle beaucoup pour savoir si la voiture est prête ?
C Toute la journée ! Tenez, là, il y a l'autre ligne qui… Allô, garage ? Oui, elle est prête.
P Je crois que vous venez de me répondre.
C Hein ? Excusez-moi, il y a un monsieur au comptoir.
P Je vous rappelle mardi matin, à 8 h 15 ?
C Oui, non, voyez avec… Combien je vous dois ? Non, c'est vous qui me devez ! ~ Il s'embrouille et rit.
P Bon week-end !
J Tonalité. Il note : « Garage : jamais le vendredi après-midi. Rappeler mardi, 8 h 15. »`,
        reb: ["Rappelez-moi plus tard.|Mardi à 8 h 15, avant l'ouverture du comptoir ?", "Je n'ai pas une seconde.|Je l'entends. Je vous rappelle à un moment sans moteur."] },
      { key: "garage-numero", name: "Auto Services Bellerive", city: "Yverdon", cp: "1400", region: "Vaud", who: "Patrick Jaquier", age: 51, since: "17 ans", staff: "2 employés", site: "ancien", tool: "Aucun", insta: "Aucun compte", google: "4,5 sur 5 avec 60 avis", swiss: true,
        perso: "Calme, un peu gêné par la technique. Il respecte les gens précis.", desc: "Entretien, pneus et préparation à l'expertise, à deux pas du lac.",
        title: "Garagiste : quelqu'un s'occupe déjà de mon site", cat: "Déjà équipé", level: "moyen", type: "Fidèle à son prestataire", goal: "Signaler un défaut et proposer une comparaison", outcome: "rdv", obj: "J'ai déjà quelqu'un qui s'occupe de mon site",
        ctx: "Mercredi, 10 h 20. Le prospecteur a testé le site la veille.", sit: "Un prestataire payé chaque année, qui ne répond plus depuis longtemps.", diff: "Le formulaire du site n'envoie rien : les demandes se perdent.", dir: "Aucune critique du prestataire. Le garagiste arrive seul à la conclusion, avec une pointe d'embarras.",
        say: `C Auto Services Bellerive, Jaquier.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}, je crée des sites pour des artisans du canton.
C J'ai déjà quelqu'un pour ça.
P Très bien, je ne veux pas prendre sa place. Je vous appelle surtout pour un détail : hier, j'ai rempli votre formulaire de rendez-vous.
C Ah oui ? Je n'ai rien reçu. ~ Intrigué.
P C'est ce que je voulais vérifier. Vous en recevez d'habitude ?
C Maintenant que vous le dites… pas depuis longtemps. Je pensais que les gens préféraient téléphoner.
P Peut-être. Ou peut-être que certains ont écrit et n'ont jamais eu de réponse.
C Ça, ça m'embête. ~ Il s'assied.
P Appelez votre prestataire et demandez-lui de tester le formulaire. C'est sans doute rapide à corriger.
C Le problème, c'est qu'il ne répond plus trop. Je paie la facture, et voilà.
P Demandez-lui aussi à quel nom est votre adresse de site. C'est important, quoi que vous décidiez.
C Et vous, vous feriez quoi, à ma place ?
P D'abord ces deux questions. Ensuite, je peux vous montrer à quoi ressemblerait une page plus simple, et vous comparez.
C D'accord. Passez lundi, j'aurai essayé de l'appeler.
P Lundi 13 h 30, avant la reprise ?
C Lundi 13 h 30.`,
        reb: ["J'ai déjà quelqu'un.|Parfait. Demandez-lui juste de tester le formulaire, je n'ai pas eu de réponse.", "Je paie déjà chaque année.|Regardez ce que la facture comprend, et à quel nom est l'adresse du site. Ça vous appartient."] },
      { key: "garage-confiance", name: "Garage Nour", city: "Roubaix", cp: "59100", region: "Hauts-de-France", who: "Karim Nour", age: 40, since: "8 ans", staff: "2 mécaniciens", site: "absent", tool: "Aucun", insta: "Quelques photos de moteurs", google: "4,7 sur 5 avec 175 avis",
        perso: "Fier de sa droiture, blessé par la réputation du métier.", desc: "Devis avant travaux, pièces montrées au client, prix affichés.",
        title: "Garagiste : les gens n'ont pas confiance", cat: "Méfiance", level: "moyen", type: "Méfiant, déjà déçu", goal: "Rassurer et obtenir une visite", outcome: "rdv", obj: "On m'a déjà fait payer pour rien",
        ctx: "Lundi, 12 h 15. Il déjeune debout.", sit: "Il a versé un acompte à un vendeur de sites qui a disparu.", diff: "Son honnêteté est son meilleur argument, et elle n'est visible nulle part.", dir: "Le parallèle entre les deux métiers est le cœur de la scène : tous deux souffrent des escrocs. Le jouer sans appuyer.",
        say: `C Garage Nour.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}. J'ai lu un avis qui dit que vous avez refusé de changer un embrayage parce qu'il était encore bon.
C C'est normal. Il avait encore vingt mille kilomètres. ~ Presque vexé qu'on s'en étonne.
P Beaucoup ne l'auraient pas dit. Je crée des sites, et je me demandais si vos futurs clients savaient ça de vous.
C Les sites, on m'a déjà eu. Six cents euros d'acompte, et plus personne.
P Je suis désolé. Il vous restait quelque chose, un contrat, une adresse ?
C Rien. Alors vous comprenez que je me méfie.
P Je comprends, et vous avez raison. Dans votre métier aussi, les clients arrivent méfiants à cause des autres.
J Un temps. Il repose son sandwich.
C C'est vrai, ça. Tous les jours. ~ La voix s'adoucit.
P Et vous faites comment, vous, pour les rassurer ?
C Je montre la pièce. Et le devis avant de toucher à la voiture.
P Alors je vais faire pareil. Je vous montre la page, et le devis, avant que vous sortiez un euro.
C Et je paie quand ?
P C'est écrit dans le devis, avec ce que vous recevez à chaque étape. Vous le lisez tranquillement.
C Venez au garage. Je veux voir votre tête.
P Mercredi à midi ? J'apporte la pièce.
C Mercredi midi. ~ Il rit enfin.`,
        reb: ["On m'a déjà eu.|Je comprends. Vous verrez la page et le devis avant de payer quoi que ce soit.", "Comment je sais que vous n'allez pas disparaître ?|Tout est écrit, l'adresse du site est à votre nom, et vous avez mes coordonnées complètes."] },
      { key: "garage-electrique", name: "Volt et Bielles", city: "Annemasse", cp: "74100", region: "Auvergne-Rhône-Alpes", who: "Julie Mermet", age: 37, since: "4 ans", staff: "2 mécaniciens", site: "absent", tool: "Aucun", insta: "1 500 abonnés", google: "4,9 sur 5 avec 82 avis",
        perso: "Dynamique, passionnée, va droit au but.", desc: "Garage formé aux véhicules hybrides et électriques, sans renoncer aux anciennes.",
        title: "Garagiste : je veux qu'on sache que je fais l'électrique", cat: "Spécialité méconnue", level: "facile", type: "Naturellement intéressée", goal: "Mettre en avant une spécialité", outcome: "accepte", obj: "Les gens ne savent pas ce que je fais",
        ctx: "Jeudi, 8 h 10. Elle est la première arrivée.", sit: "Une formation coûteuse sur les véhicules électriques, et presque aucun client électrique.", diff: "On la prend pour un garage classique.", dir: "Deux personnes qui se comprennent vite. Le prospecteur vérifie ce qu'il a le droit d'écrire.",
        say: `C Volt et Bielles, Julie, bonjour !
P Bonjour {contact}, ici {prospecteur}. Je fais des sites pour les indépendants du Genevois. Votre nom m'a intrigué : vous faites les électriques ?
C Oui ! On a passé les habilitations l'an dernier. Et vous savez combien j'en ai vu ce mois-ci ?
P Dites-moi.
C Deux. ~ Dépitée, mais elle garde le sourire.
P Parce qu'il y en a peu, ou parce qu'on ne le sait pas ?
C Il y en a plein. Les gens vont à la concession, ils ne savent pas que j'existe.
P Si quelqu'un cherche « garage voiture électrique {ville} », il tombe sur quoi vous concernant ?
C Une fiche, avec une photo de ma porte.
P Je vous propose une page où la première phrase dit ce que vous faites. Vos habilitations, je les cite seulement si vous me montrez les documents.
C J'ai tout dans un classeur. J'aimerais bien que ça avance, vous pouvez commencer quand ?
P Je prépare l'aperçu cette semaine. On se voit mardi à 8 h, avec le prix et le contenu exact ?
C Mardi 8 h. Apportez votre voiture, si elle a une prise.
P Elle a surtout une fuite d'huile.
C Je fais ça aussi.`,
        reb: ["Les gens vont à la concession.|Ceux qui ne connaissent pas d'autre choix. La page leur en montre un, avec vos habilitations.", "Il y a trop de concurrents.|En mécanique générale, oui. Sur votre spécialité, peut-être moins : on le regardera ensemble."] },
      { key: "garage-presse", name: "Pneus et Freins Lacoste", city: "Pau", cp: "64000", region: "Nouvelle-Aquitaine", who: "Bernadette Lacoste", age: 54, since: "20 ans", staff: "4 salariés", site: "insuffisant", tool: "Aucun", insta: "Aucun compte", google: "4,4 sur 5 avec 143 avis",
        perso: "Patronne expéditive au grand cœur. Elle décide en marchant.", desc: "Pneus, freins et géométrie, sans rendez-vous le matin.",
        title: "Garagiste : vous avez trente secondes", cat: "Prospect très pressé", level: "moyen", type: "Très pressée, accepte vite", goal: "Obtenir une date en moins d'une minute", outcome: "accepte", obj: "Je n'ai pas le temps",
        ctx: "Lundi, 11 h 55, début de saison des pneus d'hiver.", sit: "Des clients arrivent l'après-midi alors que le sans rendez-vous ne vaut que le matin.", diff: "L'information est sur la porte, pas sur le site.", dir: "Un compte à rebours réel : l'appel tient en une minute. Le prospecteur coupe tout ce qui n'est pas essentiel.",
        say: `C Lacoste, vous avez trente secondes.
P Votre site ne dit pas que le sans rendez-vous, c'est le matin. J'ai une page prête à vous montrer.
C Répétez ? ~ Elle s'arrête de marcher.
P Les gens viennent l'après-midi pour rien, non ?
C Quinze par jour ! Je passe mon temps à les renvoyer.
P Sur la page, c'est écrit en premier. Je suis {prospecteur}, je crée des sites. Dix minutes, sur votre comptoir.
C Combien ?
P [Votre prix]. Le détail sera sur papier.
C Demain, 7 h 45. Pas 7 h 50.
P Demain, 7 h 45.
C Vous parlez peu. J'aime bien. ~ Elle a déjà raccroché à moitié.
J Clic. Le prospecteur regarde le chronomètre : cinquante-deux secondes.`,
        reb: ["Vous avez trente secondes.|Votre site ne dit pas que le sans rendez-vous, c'est le matin. Je vous montre la correction demain ?", "Je n'ai pas le temps.|Dix minutes, à l'heure que vous choisissez."] },
    ],
  },
  {
    trade: "Plombier",
    services: "Dépannage de fuite | dès 90 €\nDébouchage | dès 120 €\nRemplacement de chauffe-eau | sur devis\nSalle de bains complète | sur devis\nEntretien de chaudière | 110 €",
    hours: "Lundi : 8:00-18:00\nMardi : 8:00-18:00\nMercredi : 8:00-18:00\nJeudi : 8:00-18:00\nVendredi : 8:00-17:00\nSamedi : 9:00-12:00\nDimanche : fermé",
    scripts: [
      { key: "plombier-sous-evier", name: "Plomberie Castagnet", city: "Agen", cp: "47000", region: "Nouvelle-Aquitaine", who: "Gilles Castagnet", age: 49, since: "15 ans", staff: "Seul", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,6 sur 5 avec 27 avis",
        perso: "Brusque sous la pression, correct ensuite. Il répond toujours, même au pire moment.", desc: "Dépannage et rénovation, un seul interlocuteur du premier appel à la fin du chantier.",
        title: "Plombier : l'eau coule, là", cat: "Mauvais moment", level: "facile", type: "En pleine intervention", goal: "Raccrocher vite et proprement", outcome: "non_abouti", obj: "Je n'ai pas le temps",
        ctx: "Mercredi, 10 h 45. Il est allongé sous un évier, téléphone coincé sur l'épaule.", sit: "Il répond à tout, de peur de rater une urgence.", diff: "La moitié de ses appels ne sont pas des urgences.", dir: "Bruit d'eau qui monte. Scène de vingt secondes de panique, puis une chute très sèche.",
        say: `C Allô, plomberie, c'est urgent ?
P Non, pas du tout. Ici {prospecteur}, je…
C Passez-moi la clé de douze ! … Pas vous, pardon. ~ La voix résonne, il est dans un meuble.
P Vous êtes en intervention, je vous laisse.
C Attendez, si c'est une fuite, dites-le !
P Aucune fuite chez moi. Je vous appelais pour une page internet, ça peut attendre.
C Alors ça attendra ! J'ai de l'eau jusqu'aux coudes.
P Je vous envoie un SMS, vous me direz quand vous êtes au sec.
C Très bien. Fermez le robinet, madame ! L'AUTRE robinet !
J Un grand bruit d'eau. La ligne coupe.
J Le prospecteur écrit son SMS : « Bonjour, c'est l'appel de l'évier. Un moment au sec, demain vers 12 h 30 ? »`,
        reb: ["C'est urgent ?|Non. Je vous laisse travailler et je vous écris un SMS.", "Je suis sur un chantier.|Je vous rappelle à la pause de midi ?"] },
      { key: "plombier-annuaire", name: "Sanitaire Morvan", city: "Vannes", cp: "56000", region: "Bretagne", who: "Loïc Morvan", age: 46, since: "14 ans", staff: "1 compagnon", site: "absent", tool: "Site d'intermédiaire", insta: "Aucun compte", google: "4,1 sur 5 avec 19 avis",
        perso: "Amer, échaudé par les démarcheurs. Il attaque avant qu'on parle.", desc: "Plomberie, chauffage et salles de bains dans le golfe.",
        title: "Plombier : encore un vendeur", cat: "Méfiance", level: "difficile", type: "Hostile aux démarcheurs", goal: "Rester correct et ne pas insister", outcome: "refus", obj: "Je ne suis pas intéressé",
        ctx: "Jeudi, 17 h 40. C'est le troisième appel de démarchage de sa journée.", sit: "Il paie cher des contacts vendus à quatre plombiers à la fois.", diff: "Il n'a plus confiance en rien de ce qui touche à internet.", dir: "La colère n'est pas dirigée contre le prospecteur. Celui-ci ne se défend pas, ne ment pas, et part.",
        say: `C Si c'est pour des panneaux solaires, c'est non.
P Ce n'est pas ça. Bonjour, ici {prospecteur}, je crée des sites pour des artisans.
C C'est pire. ~ Rire sans joie.
P On vous a beaucoup appelé, aujourd'hui ?
C Trois fois. Et je paie déjà un truc qui me vend des clients. Sauf qu'ils les vendent aussi à trois autres plombiers.
P Je comprends que vous en ayez assez.
C Vous allez me dire que vous, c'est différent.
P Ce que je propose est différent, oui. Mais ce soir, je crois que vous n'avez pas envie d'en entendre parler.
C Ni ce soir, ni demain. Je ne veux plus rien acheter par téléphone.
P C'est très clair. Je retire votre numéro de ma liste.
C Vous le faites vraiment ?
P C'est fait pendant qu'on parle. Bonne soirée, Monsieur {nom_gerant}.
C … Bonne soirée. ~ Surpris, plus calme.`,
        reb: ["Je ne suis pas intéressé.|C'est noté. Je retire votre numéro.", "Vous êtes tous pareils.|Je comprends la lassitude. Je ne vais pas y ajouter."] },
      { key: "plombier-urgences", name: "Aqua Dépann' Roche", city: "Clermont-Ferrand", cp: "63000", region: "Auvergne-Rhône-Alpes", who: "Damien Roche", age: 35, since: "6 ans", staff: "1 apprenti", site: "absent", tool: "Aucun", insta: "300 abonnés", google: "4,8 sur 5 avec 64 avis",
        perso: "Vif, un peu cynique, aime les chiffres concrets.", desc: "Dépannage rapide et devis annoncé avant d'ouvrir la caisse à outils.",
        title: "Plombier : on me trouve déjà sur Google", cat: "Fiche Google seulement", level: "moyen", type: "Se croit déjà visible", goal: "Montrer ce que la fiche ne dit pas", outcome: "rdv", obj: "Ma fiche Google me suffit",
        ctx: "Vendredi, 12 h 20, dans sa camionnette.", sit: "Une bonne fiche Google, sans prix ni zone d'intervention.", diff: "Il se déplace pour des devis à quarante minutes de route, qui n'aboutissent pas.", dir: "Discussion de camionnette. Le prospecteur part de son problème de trajet, pas de sa visibilité.",
        say: `C Roche, j'écoute.
P Bonjour {contact}, ici {prospecteur}. Je vous ai trouvé sur Google en dix secondes, c'est bon signe.
C Ben voilà. Donc je n'ai pas besoin de vous. ~ Content de sa réplique.
P Peut-être pas. Votre dernier déplacement pour rien, c'était quand ?
C Hier. Issoire. Quarante minutes. La dame voulait « juste un ordre d'idée ».
P Votre fiche dit jusqu'où vous allez ?
C Non.
P Et à partir de combien vous vous déplacez ?
C Non plus. Je ne peux pas tout mettre sur une fiche.
P Sur une page, si. La zone, le prix du déplacement, trois exemples de travaux. Le numéro reste en haut pour les vraies fuites.
C Les gens ne lisent pas.
P Certains, non. Mais ceux qui lisent ne vous feront pas aller à Issoire pour un ordre d'idée.
J Bruit de clignotant. Il se gare.
C Vous l'avez déjà fait, cette page ?
P Un début. Il me manque vos tarifs de départ. Lundi midi, je vous la montre dans la camionnette ?
C Lundi midi, parking du négoce. Vous reconnaîtrez, elle est sale.
P Je chercherai la plus sale.`,
        reb: ["Ma fiche Google me suffit.|Pour être trouvé, elle est très bien. Pour éviter les déplacements inutiles, elle ne dit pas tout.", "Les gens ne lisent pas.|Pas tous. Mais une ligne « déplacement à partir de » en filtre déjà quelques-uns.", "Je ne veux pas afficher mes prix.|Un prix de départ suffit, et vous dites que le devis vient ensuite."] },
      { key: "plombier-epouse", name: "Barthe et Fils", city: "Montauban", cp: "82000", region: "Occitanie", who: "Nicole Barthe", age: 58, since: "28 ans", staff: "Le mari, le fils et un ouvrier", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,7 sur 5 avec 45 avis",
        perso: "Elle tient les comptes et le téléphone. Protectrice, malicieuse.", desc: "Une affaire de famille : plomberie, chauffage et salles de bains depuis 1998.",
        title: "Plombier : c'est moi qui tiens le téléphone", cat: "Travail en famille", level: "moyen", type: "Décide en coulisses", goal: "Convaincre la personne qui organise", outcome: "rdv", obj: "Mon mari n'est pas là",
        ctx: "Mardi, 9 h 30. Elle travaille dans la cuisine, qui sert de bureau.", sit: "Le fils veut développer les salles de bains, le père préfère les dépannages.", diff: "Aucune photo des salles de bains, alors qu'elles sont belles.", dir: "Le prospecteur commence par demander le mari, puis comprend son erreur. Elle s'amuse à la lui faire remarquer.",
        say: `C Barthe et Fils, bonjour.
P Bonjour Madame, ici {prospecteur}. Je pourrais parler à la personne qui s'occupe de l'entreprise ?
C Vous l'avez au bout du fil. ~ Un sourire dans la voix.
P Je m'excuse. J'aurais dû commencer autrement.
C Tout le monde demande mon mari. Il est sous une baignoire, et il ne sait pas où est son agenda.
P Alors c'est à vous que je veux parler. Je crée des sites pour des artisans. Votre fils a posé une douche à l'italienne, rue des Bessières. Un client en parle dans un avis.
C Ah, celle-là, il en est fier ! Il voudrait ne faire que ça.
P Et vous, vous en pensez quoi ?
C Que c'est mieux payé que les fuites du dimanche. Mais ne le répétez pas à mon mari.
P Il existe des photos de ces salles de bains ?
C Dans le téléphone de Lucas. Des centaines.
P Une page avec dix photos, ce serait le catalogue de Lucas. Et le numéro resterait pour les fuites de votre mari.
C Tout le monde y trouverait son compte. ~ Elle réfléchit à voix haute.
P C'est vous qui déciderez de ce qu'on y met. Je peux passer quand ils sont là tous les deux ?
C Ils déjeunent ici tous les jours à midi et demi. Jeudi ?
P Jeudi 12 h 30. Je ne resterai pas longtemps.
C Vous resterez manger, comme tout le monde.`,
        reb: ["Mon mari n'est pas là.|C'est peut-être vous que je devrais voir. Qui répond aux clients et prépare les devis ?", "Les hommes ne seront pas d'accord entre eux.|La page peut montrer les deux : les salles de bains du fils et les dépannages du père."] },
      { key: "plombier-installation", name: "Hydro Lenoir", city: "Lyon", cp: "69007", region: "Auvergne-Rhône-Alpes", who: "Thibault Lenoir", age: 27, since: "1 mois", staff: "Seul", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "Aucune fiche",
        perso: "Sérieux, timide au téléphone, très bon technicien.", desc: "Jeune plombier diplômé, spécialisé dans les appartements anciens.",
        title: "Plombier : je me lance le mois prochain", cat: "Ouverture récente", level: "facile", type: "Vient de s'installer", goal: "Donner un ordre de priorité utile", outcome: "accepte", obj: "Je n'ai encore aucun client",
        ctx: "Lundi, 18 h. Il vient de quitter son employeur.", sit: "Statut créé, camionnette achetée, téléphone muet.", diff: "Il ne sait pas quoi faire en premier.", dir: "Le prospecteur joue presque un grand frère. Il commence par ce qui est gratuit, et cela crée la confiance.",
        say: `C Allô ? Hydro Lenoir… enfin, Thibault Lenoir. ~ Il n'est pas habitué à dire ce nom.
P Bonjour {contact}, ici {prospecteur}. Félicitations pour votre installation !
C Merci. Vous êtes mon deuxième appel. Le premier, c'était ma mère.
P Je crée des sites pour des artisans. Avant tout : vous avez créé votre fiche Google ?
C Non, il faut ?
P Oui, et elle est gratuite. Faites-la ce soir, même si on ne travaille jamais ensemble.
C D'accord, je note. ~ On entend un stylo.
P Ensuite, votre assurance et votre numéro d'entreprise, vous les avez sous la main ?
C Tout est dans une pochette. Et pour le site, il faut que j'attende d'avoir des clients ?
P Pas forcément. Une seule page suffit : qui vous êtes, ce que vous savez faire, où vous intervenez.
C Je n'ai pas de photos de mes chantiers. C'était ceux de mon patron.
P Alors on ne les utilise pas. On met une vraie photo de vous et de votre camionnette.
C Ça, je peux. J'aimerais bien le faire avec vous.
P Regardez d'abord l'aperçu et le prix. Mercredi 18 h, en visio ?
C Mercredi 18 h. Et la fiche Google, je la fais ce soir.
P C'est le bon ordre.`,
        reb: ["Je n'ai encore aucun client.|C'est normal. Commencez par la fiche Google, gratuite, puis une page simple.", "Je n'ai pas de photos.|Une photo de vous et de la camionnette suffit pour démarrer. Les chantiers viendront."] },
      { key: "plombier-syndic", name: "Thermique Delvaux", city: "Lille", cp: "59000", region: "Hauts-de-France", who: "Aurélien Delvaux", age: 44, since: "12 ans", staff: "6 salariés", site: "ancien", tool: "Aucun", insta: "Aucun compte", google: "4,3 sur 5 avec 71 avis",
        perso: "Chef d'entreprise structuré, parle en objectifs.", desc: "Chauffage collectif et plomberie pour copropriétés et bureaux.",
        title: "Plombier : un syndic a regardé mon site avant de signer", cat: "Site ancien", level: "facile", type: "Conscient du manque à gagner", goal: "Cadrer un projet déjà mûr", outcome: "accepte", obj: "Mon site ne fait pas sérieux",
        ctx: "Mercredi, 9 h. Il sort d'un rendez-vous manqué avec un syndic.", sit: "Son site montre une camionnette et un robinet, alors qu'il équipe des immeubles entiers.", diff: "Un syndic lui a dit : « On vous croyait plus petit. »", dir: "Le client mène l'échange. Le prospecteur ne vend rien : il pose les bonnes questions et reformule.",
        say: `C Delvaux.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}. Je travaille sur des sites d'entreprises du bâtiment.
C Vous tombez bien. Hier, un syndic m'a dit : « On vous croyait plus petit. » ~ Encore piqué.
P À cause du site ?
C Il l'a ouvert devant moi. Il y a un robinet, dessus. Un robinet ! On a refait la chaufferie de quatre immeubles cette année.
P Qu'est-ce qu'il aurait dû voir, ce syndic ?
C Les chaufferies. Les équipes. Nos certifications. Et qu'on répond le week-end.
P Vous avez l'accord des copropriétés pour montrer les photos ?
C Pour deux, oui. Les autres, je peux demander.
P On commence avec les deux. Vos certifications, il me faudra les documents à jour.
C Ma secrétaire vous les envoie. Je veux une page pour les syndics et une pour les bureaux. C'est possible ?
P Oui. Et les particuliers, vous les gardez ?
C Bonne question. ~ Il réfléchit vraiment. Non. Plus maintenant.
P Alors on le dira gentiment, pour qu'ils ne vous appellent pas pour rien.
C Vous m'envoyez une proposition ?
P Je vous la présente vendredi à 9 h, avec un premier écran. Vous aurez le prix et le détail par écrit.
C Vendredi 9 h. Sans robinet.`,
        reb: ["Mon site ne fait pas sérieux.|Il montre un autre métier que le vôtre aujourd'hui. Qu'est-ce qu'un syndic doit voir en premier ?", "Je n'ai pas le droit de montrer tous les immeubles.|On commence avec ceux qui ont donné leur accord."] },
    ],
  },
  {
    trade: "Électricien",
    services: "Dépannage électrique | dès 85 €\nMise en conformité de tableau | sur devis\nPrises et éclairage | dès 60 €\nBorne de recharge | sur devis\nDomotique | sur devis",
    hours: "Lundi : 8:00-12:00, 13:30-18:00\nMardi : 8:00-12:00, 13:30-18:00\nMercredi : 8:00-12:00, 13:30-18:00\nJeudi : 8:00-12:00, 13:30-18:00\nVendredi : 8:00-12:00, 13:30-17:00\nSamedi : fermé\nDimanche : fermé",
    scripts: [
      { key: "electricien-sous-traitant", name: "Élec Ravier", city: "Besançon", cp: "25000", region: "Bourgogne-Franche-Comté", who: "Fabrice Ravier", age: 47, since: "18 ans", staff: "2 compagnons", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "Fiche sans avis",
        perso: "Logique, posé. Il explique ses raisons au lieu de s'énerver.", desc: "Électricité générale pour le neuf et la rénovation.",
        title: "Électricien : je travaille pour deux constructeurs, point", cat: "Pas de besoin", level: "moyen", type: "Rationnel, sans besoin", goal: "Tester une hypothèse sans insister", outcome: "refus", obj: "Je n'ai pas besoin de nouveaux clients",
        ctx: "Jeudi, 12 h 10, sur un chantier silencieux.", sit: "Toute son activité vient de deux constructeurs de maisons.", diff: "Dépendre de deux clients est un risque, qu'il assume.", dir: "Conversation d'adultes. Le prospecteur évoque le risque une seule fois, sans jouer sur la peur.",
        say: `C Ravier.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}, je crée des sites pour les artisans de {ville}. Vous êtes en pause ?
C Oui, allez-y.
P Vos chantiers viennent plutôt de particuliers ou d'entreprises ?
C De deux constructeurs. Ils me donnent du travail toute l'année. Je ne vois jamais un particulier.
P Donc un site pour les particuliers ne vous servirait à rien.
C À rien du tout.
P Une seule question, et je vous laisse : si l'un des deux s'arrêtait, vous auriez envie d'un autre canal ?
C J'y ai pensé. ~ Il pèse ses mots. J'ai de la trésorerie et j'en connais un troisième. Donc non.
P Vous avez déjà répondu à ce que j'allais vous dire.
C Désolé pour vous.
P Pas du tout, c'est clair, et je ne vous ferai pas perdre de temps. Je note de ne pas vous rappeler.
C Merci. Bon courage.
P Bon chantier.`,
        reb: ["Je travaille pour des constructeurs.|Alors un site pour les particuliers n'aurait pas de sens. Je n'insiste pas.", "Je n'ai pas besoin de visibilité.|Je comprends. Vous avez un autre plan si l'un des deux s'arrête ?"] },
      { key: "electricien-repondeur", name: "Lumen Artisans", city: "Orléans", cp: "45000", region: "Centre-Val de Loire", who: "Cédric Pasquier", age: 38, since: "7 ans", staff: "1 compagnon", site: "absent", tool: "Aucun", insta: "500 abonnés", google: "4,6 sur 5 avec 39 avis",
        perso: "On ne l'entend que sur son répondeur : enjoué, un peu maladroit.", desc: "Éclairage, tableaux et dépannage dans l'agglomération.",
        title: "Électricien : la troisième messagerie", cat: "Injoignable", level: "moyen", type: "Ne décroche jamais", goal: "Laisser un message qui donne envie de rappeler", outcome: "non_abouti", obj: "Le responsable n'est pas disponible",
        ctx: "Trois tentatives sur une semaine, à trois heures différentes.", sit: "Il ne décroche pas les numéros inconnus.", diff: "De vrais clients raccrochent aussi devant ce répondeur.", dir: "Scène en trois temps, avec un message plus court à chaque fois. C'est le prospecteur qui évolue.",
        say: `J Lundi, 14 h. Quatre sonneries.
C Bonjour, vous êtes bien sur le répondeur de Lumen Artisans, je suis sûrement sur une échelle, laissez un message ! ~ Enregistré, du vent derrière.
P Bonjour Monsieur {nom_gerant}, je m'appelle {prospecteur}, je suis créateur de sites internet et je voulais vous proposer, enfin, vous parler de…
J Bip. Le message est trop long, il est coupé.
J Mercredi, 12 h 30. Même répondeur.
P Bonjour, {prospecteur}, au sujet de votre page internet. Je rappelle vendredi à 8 h. Bonne journée.
J Il raccroche, satisfait. Puis il réécoute mentalement : « Votre page internet ? Il n'en a pas. »
J Vendredi, 8 h. Toujours le répondeur.
P Bonjour Monsieur {nom_gerant}, {prospecteur}. J'ai fait un essai de page pour Lumen Artisans, et j'aimerais votre avis. Un SMS suffit. Bonne échelle.
J Il s'arrête là. Trois appels, c'est assez. Il note : « Dernier message : douze secondes. C'était celui-là, le bon. »`,
        reb: ["Répondeur, premier message.|Dites qui vous êtes, ce que vous avez préparé, et quand vous rappelez. Quinze secondes.", "Aucune réponse après trois appels.|Arrêtez les appels. Un dernier message écrit, puis on laisse la porte ouverte."] },
      { key: "electricien-gratuit", name: "Courant Continu", city: "Avignon", cp: "84000", region: "Provence-Alpes-Côte d'Azur", who: "Mickaël Astier", age: 33, since: "5 ans", staff: "Seul", site: "insuffisant", tool: "Aucun", insta: "Aucun compte", google: "4,9 sur 5 avec 48 avis",
        perso: "Débrouillard, fier d'avoir tout fait lui-même.", desc: "Rénovation électrique des maisons anciennes, sans abîmer les murs.",
        title: "Électricien : j'ai fait mon site tout seul", cat: "Déjà équipé", level: "difficile", type: "Autodidacte, attaché à son travail", goal: "Respecter son travail et montrer une limite", outcome: "rdv", obj: "J'ai déjà un site Internet",
        ctx: "Mardi, 18 h 15. Il a fini sa journée et bricole justement son site.", sit: "Un site gratuit fait en un week-end, avec la publicité de l'hébergeur.", diff: "Une publicité pour un autre électricien s'affiche en bas de sa page.", dir: "Le prospecteur doit admirer sincèrement. La découverte de la publicité est une vraie surprise comique.",
        say: `C Allô oui ?
P Bonsoir {contact}, ici {prospecteur}. Je crée des sites, et je suis sur le vôtre. C'est vous qui l'avez fait ?
C Un week-end entier ! Je suis électricien, pas informaticien. ~ Fier.
P Les photos avant-après sont très parlantes. La maison en pierre, on ne voit pas une seule gaine.
C C'est le but. Bon, vous allez me dire qu'il faut tout refaire ?
P Non. Je voulais vous poser une question : vous l'avez déjà ouvert depuis un autre téléphone que le vôtre ?
C Non, pourquoi ?
P Descendez tout en bas.
J On l'entend faire défiler l'écran.
C « Électricien pas cher, devis en une heure. » C'est pas moi, ça.
P C'est la publicité de l'hébergeur gratuit.
C Ils mettent la pub d'un concurrent sur MON site ? ~ Il éclate de rire, puis plus du tout.
P C'est ce qui paie la gratuité. Vos textes et vos photos sont bons, on peut les garder.
C Donc on ne jette pas mon week-end ?
P On le déménage. Même contenu, une adresse à votre nom, et aucune publicité.
C Ça coûte combien, un déménagement ?
P [Votre prix]. Je vous montre le résultat avant. Jeudi 18 h 30 ?
C Jeudi 18 h 30. Et d'ici là, je n'ouvre plus cette page, ça m'énerve.`,
        reb: ["J'ai déjà un site.|Et il montre bien votre travail. Regardez-le depuis un autre téléphone, tout en bas.", "Il est gratuit.|C'est vrai. En échange, l'hébergeur y affiche ses publicités, parfois celles d'un concurrent.", "Je veux continuer à le modifier moi-même.|On peut en tenir compte. Dites-moi ce que vous changez le plus souvent."] },
      { key: "electricien-bornes", name: "Watt et Fils", city: "Sion", cp: "1950", region: "Valais", who: "Grégoire Fournier", age: 52, since: "21 ans", staff: "5 employés", site: "ancien", tool: "Aucun", insta: "Aucun compte", google: "4,5 sur 5 avec 33 avis", swiss: true,
        perso: "Réfléchi, montagnard, laisse de longs silences. Il ne dit oui qu'après avoir pesé.", desc: "Installations électriques et bornes de recharge, de la plaine aux stations.",
        title: "Électricien : je vais réfléchir", cat: "Hésitation", level: "difficile", type: "Prudent, prend son temps", goal: "Découvrir la vraie raison de l'hésitation", outcome: "rdv", obj: "Je veux réfléchir",
        ctx: "Vendredi, 11 h. Second appel : il a déjà reçu l'aperçu.", sit: "Il aime la page. Quelque chose le retient, qu'il ne dit pas.", diff: "Il a peur d'être débordé de demandes de bornes en station, trop loin.", dir: "Les silences comptent autant que les mots. Le prospecteur en supporte un très long avant la vraie réponse.",
        say: `C Fournier.
P Bonjour Monsieur {nom_gerant}, {prospecteur}. Vous avez pu regarder la page ?
C Oui. C'est propre. ~ Et rien de plus.
P Merci. Il y a quelque chose que vous changeriez ?
C Non. Je vais réfléchir.
P Bien sûr. Pour que je comprenne : c'est la page, le prix, ou le moment ?
J Six secondes de silence. Le prospecteur ne bouge pas.
C C'est les bornes.
P Les bornes ?
C Si vous mettez les bornes en grand, on va m'appeler de Verbier, de Crans, de Zermatt. Je n'ai que cinq gars.
P Vous avez peur d'en avoir trop, pas trop peu.
C Voilà. ~ Soulagé que ce soit dit.
P On peut écrire vos communes, et rien au-delà. Et ajouter un délai : « prochaines disponibilités au printemps », par exemple.
C On peut faire ça ?
P C'est votre page. Elle peut aussi servir à dire non.
C Ça, ça me plaît. ~ Presque un sourire.
P Donnez-moi la liste de vos communes, et je corrige. On la regarde ensemble mardi, à votre bureau ?
C Mardi, 7 h. Je vous donnerai la liste sur papier.
P Sur papier, parfait.`,
        reb: ["Je veux réfléchir.|Bien sûr. Qu'est-ce qui pèse le plus : la page, le prix ou le moment ?", "J'ai peur d'avoir trop d'appels.|On écrit vos communes et vos délais. La page peut aussi filtrer."] },
      { key: "electricien-tableau", name: "Atelier Phase", city: "Rouen", cp: "76000", region: "Normandie", who: "Sandrine Lecoq", age: 42, since: "9 ans", staff: "2 compagnons", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,8 sur 5 avec 52 avis",
        perso: "Pédagogue, énergique, lasse d'expliquer la même chose.", desc: "Mise en conformité, tableaux et rénovation, avec des explications claires.",
        title: "Électricienne : j'explique la même chose dix fois par jour", cat: "Gain de temps", level: "facile", type: "Naturellement intéressée", goal: "Transformer ses explications en page", outcome: "accepte", obj: "Je répète toujours les mêmes explications",
        ctx: "Mercredi, 13 h. Elle raccroche d'un énième appel sur les tableaux électriques.", sit: "Une réputation de pédagogue qui lui prend une heure par jour.", diff: "Les gens l'appellent pour comprendre, puis font faire les travaux plus tard, ou ailleurs.", dir: "Elle parle beaucoup, il écoute. Le moment clé : il lui rend sa propre explication, mot pour mot.",
        say: `C Atelier Phase, Sandrine. Si c'est pour savoir s'il faut changer votre tableau, la réponse est : ça dépend.
P Bonjour {contact}. On vous le demande souvent ?
C Dix fois par jour ! ~ Elle rit de fatigue.
P Je suis {prospecteur}, je crée des sites pour des artisans. Et vous répondez quoi, aux gens ?
C Que s'il n'y a pas de différentiel, il faut s'en occuper. S'il y a des fusibles en porcelaine, aussi. Et que s'il chauffe, on coupe et on m'appelle.
P Trois cas, en vingt secondes. Je viens de le noter.
C Ah bon ?
P « Pas de différentiel, fusibles en porcelaine, tableau qui chauffe. » C'est déjà une page.
C Je n'y avais jamais pensé comme ça. ~ Un temps.
P Les gens la liraient avant d'appeler. Ils sauraient déjà dans quel cas ils sont.
C Et ils m'enverraient une photo du tableau ! Ce serait génial, ça.
P C'est possible, avec un formulaire. Vous relirez chaque phrase : c'est de la sécurité, je n'écris rien sans vous.
C Oui, là-dessus je serai pénible.
P J'y compte. Je vous montre un essai vendredi à 13 h ?
C Vendredi 13 h. Je vous ferai un schéma.`,
        reb: ["Je répète toujours la même chose.|Dites-la-moi une fois, je l'écris. Les gens la liront avant de vous appeler.", "Et si quelqu'un se trompe en lisant ?|Vous validez chaque mot, et la page dira clairement quand couper et vous appeler."] },
      { key: "electricien-questions", name: "Fil d'Argent Électricité", city: "Tours", cp: "37000", region: "Centre-Val de Loire", who: "Olivier Tessier", age: 56, since: "24 ans", staff: "3 compagnons", site: "absent", tool: "Aucun", insta: "Aucun compte", google: "4,7 sur 5 avec 66 avis",
        perso: "Méthodique, curieux, coche ses questions une à une.", desc: "Électricité et courants faibles pour maisons, bureaux et petits commerces.",
        title: "Électricien : j'ai une liste de questions", cat: "Beaucoup de questions", level: "moyen", type: "Pose énormément de questions", goal: "Répondre court et garder le cap", outcome: "accepte", obj: "Je veux tout comprendre avant",
        ctx: "Lundi, 17 h. Il a imprimé une feuille intitulée « Site internet ».", sit: "Il a décidé d'avoir un site cette année et compare sérieusement.", diff: "Personne n'a encore répondu simplement à ses questions.", dir: "On entend la mine du crayon cocher. Les réponses sont de plus en plus courtes, le rythme s'accélère, jusqu'à la dernière question.",
        say: `C Tessier, bonjour. C'est pour un site ? J'en cherche un, justement.
P Bonjour Monsieur {nom_gerant}, ici {prospecteur}. C'est exactement pour ça.
C Alors j'ai une liste. Onze questions. ~ Bruit de papier.
P Je vous écoute.
C L'adresse du site, elle est à moi ou à vous ?
P À vous.
C Si on se fâche, je perds tout ?
P Non. L'adresse reste à vous, et le devis dit ce que devient le contenu.
C Qui écrit les textes ?
P Moi, à partir de ce que vous me dites. Vous corrigez.
C Je serai premier sur Google ?
P Je ne peux pas le garantir. Personne ne le peut.
C Bien. ~ Il coche avec satisfaction. L'autre m'a dit oui.
P Il vous en reste combien ?
C Sept. La suivante : combien de temps ça prend ?
P Ça dépend surtout de vos photos. Je vous écrirai un délai quand je les aurai.
C Et si je n'aime pas ?
P Vous le voyez avant de vous engager. Je peux vous montrer un aperçu, et on fait les cinq dernières questions en le regardant.
C J'allais vous le proposer. Demain 17 h ?
P Demain 17 h. Envoyez-moi la liste, j'y répondrai par écrit.
C Ah. Ça, c'était la question onze.`,
        reb: ["Si on se fâche, je perds tout ?|Non. L'adresse est à votre nom, et le devis précise ce que devient le contenu.", "Je serai premier sur Google ?|Personne ne peut le garantir. Je peux vous dire précisément ce que je ferai.", "Je veux tout comprendre avant.|C'est une bonne idée. Envoyez-moi vos questions, je réponds par écrit."] },
    ],
  },
]);
