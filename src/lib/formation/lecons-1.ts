import type { Lesson } from "./types";

/** Leçons des modules 1 à 5 : prospection, préparation, scripts, objections, rendez-vous. */
export const LECONS_1: Lesson[] = [
  { id: "p1-metiers", title: "Ce que chaque métier attend d'un site", minutes: 9, body: `
Un barbier et un plombier n'ont ni les mêmes clients, ni les mêmes urgences. Parlez de **leur** journée, pas de votre produit.
## Beauté et bien-être
- **Barbier, coiffeur** : montrer les réalisations, afficher les tarifs, mener à la réservation déjà en place.
- **Institut, massage** : rassurer sur le lieu et l'hygiène, expliquer les soins, vendre des bons cadeaux.
- **Tatoueur** : présenter un style par artiste et préciser comment se passe la première demande.
## Restauration et métiers de bouche
- **Restaurant, pizzeria** : carte à jour, horaires, réservation ou commande en un geste.
- **Boulangerie** : commandes de fêtes, spécialités, jours de fermeture.
- **Traiteur** : exemples de menus, nombre de convives, demande de devis.
## Artisans
- **Plombier, électricien** : numéro visible tout de suite, zone d'intervention, urgences.
- **Menuisier, paysagiste, peintre** : photos avant et après, types de chantiers, demande de devis.
- **Garage** : prestations, marques, prise de rendez-vous.
## Accueil et services
- **Hôtel, chambres d'hôtes** : photos des chambres, accès, réservation directe.
- **Vigneron** : histoire du domaine, dégustation, vente à la propriété.
- **Photographe, coach** : portfolio ou méthode, formules, premier contact.
! Ce sont des hypothèses de départ. Vérifiez-les par une question avant d'en faire un argument.`,
    practice: { text: "Choisissez un métier et regardez comment ses modèles de sites répondent à ces attentes.", href: "/app/modeles", label: "Voir les modèles" } },
  { id: "p1-atelier", title: "Atelier : qualifier un commerce", minutes: 12, body: `
Voici un premier contact dont le seul but est de savoir si le commerce est un bon prospect.
P: Bonjour, je suis bien au Fournil des Tilleuls ?
C: Oui, bonjour.
P: Ici Léa, je crée des sites pour les commerces de bouche de la région. J'ai cherché vos horaires pour dimanche et je ne les ai pas trouvés. C'est vous qui vous occupez de ce genre de choses ?
~ Un fait observé, puis une question simple. Elle ne vend rien.
C: C'est moi, oui. On est ouverts jusqu'à midi et demi le dimanche.
P: Merci ! On vous pose souvent la question au téléphone ?
C: Tous les week-ends. Et pour les bûches en décembre, je ne vous raconte pas.
~ Le besoin vient de lui : il sera beaucoup plus fort que n'importe quel argument.
P: Les commandes de bûches, vous les prenez comment aujourd'hui ?
C: Sur un cahier. On en a perdu deux l'an dernier.
~ Un problème concret, une personne qui décide, une période qui approche : c'est un bon prospect.
## Les erreurs à éviter
x Appeler une liste entière sans avoir regardé une seule fiche.
x Confondre « pas de site » et « besoin d'un site » : seul le commerçant peut confirmer le besoin.
x Insister auprès d'un salarié qui n'a pas le pouvoir de décider.
x Garder dans sa liste des franchises et des commerces fermés.`,
    exercise: { task: "Trois commerces : A. un institut de beauté noté 4,8 avec 210 avis, sans site, dont la gérante répond à chaque avis. B. Une boutique d'une grande chaîne, avec une page sur le site national. C. Un plombier au site ancien, illisible sur téléphone, avec un numéro qui ne correspond plus. Classez-les par priorité et justifiez en une phrase chacun.", answer: `
1. **L'institut (A)** : une réputation à montrer, un manque réel et une gérante qui s'occupe déjà de son image.
2. **Le plombier (C)** : le problème est visible et lui coûte des appels. Commencez par le numéro erroné : c'est un service rendu, pas une critique.
3. **La chaîne (B)** : à écarter. La décision se prend au siège.
! Si vous avez mis le plombier en premier parce que son numéro est faux, votre raisonnement se défend aussi : l'urgence est réelle.` } },

  { id: "p2-moment", title: "Trouver la bonne personne au bon moment", minutes: 7, body: `
Un bon discours, au mauvais moment, reste un mauvais appel.
## Quand appeler
- **Restaurant** : entre 10 h et 11 h, ou entre 15 h et 17 h.
- **Coiffeur, barbier, institut** : en début de matinée, ou un mardi calme. Jamais le samedi.
- **Boulangerie** : en début d'après-midi, après le service du midi.
- **Artisan** : tôt le matin, à la pause de midi ou en fin de journée.
- **Hôtel, chambres d'hôtes** : en fin de matinée, après les départs.
- **Garage** : en milieu de matinée ou d'après-midi.
## Quand un salarié décroche
Traitez-le comme un allié : il connaît les habitudes du gérant et peut transmettre un mot.
> « Vous pouvez sûrement m'aider : à quel moment la gérante est-elle la plus tranquille pour deux minutes ? »
Notez **son prénom**, le créneau et rappelez à l'heure dite. Au second appel, vous direz : « Julie m'a conseillé de vous appeler à cette heure-ci. »
! Ne prétendez jamais que le gérant attend votre appel ou que c'est personnel. Le mensonge se découvre dès la première phrase.` },
  { id: "p2-atelier", title: "Atelier : construire son accroche", minutes: 12, body: `
Une accroche contient quatre éléments : **qui**, **pourquoi lui**, **ce que vous proposez**, **une permission**. Comparez ces deux versions.
## Version à éviter
P: Bonjour, je me permets de vous contacter car notre société propose des solutions digitales innovantes pour les professionnels.
C: Non merci, au revoir.
~ Rien ne montre que l'appel lui est destiné. Il a raccroché au mot « solutions ».
## Version travaillée
P: Bonjour Monsieur Ferrand, ici Léa, je crée des sites pour les paysagistes du coin. J'ai vu la terrasse en pierre que vous avez faite à Meylan. Vous avez deux minutes ?
C: Euh… oui, dites-moi.
P: J'ai cherché d'autres photos de vos chantiers et je n'en ai pas trouvé. Quand un client hésite, vous lui montrez quoi ?
C: Mon téléphone, en fait. Je fais défiler les photos.
~ Il vient de décrire lui-même le problème que le site résout.
## Le ton
- Parlez un peu plus lentement que d'habitude : le stress accélère.
- Souriez : cela s'entend vraiment.
- Baissez la voix en fin de phrase. Une phrase qui monte demande pardon.
- Laissez une seconde de silence après son prénom.
## Les erreurs à éviter
x Se présenter pendant trente secondes.
x « Je ne vous dérange pas ? »
x Employer des mots qu'il n'utilise pas : digital, visibilité, présence en ligne.
x Faire un compliment que vous n'avez pas vérifié.`,
    exercise: { task: "Rédigez l'accroche d'un appel à Nadia, fleuriste à Vevey. Ce que vous savez : elle publie chaque semaine des bouquets de mariage sur Instagram, elle n'a pas de site, et ses avis parlent de sa gentillesse. Quatre phrases au maximum.", answer: `
> « Bonjour Nadia, ici Léa, je crée des sites pour les fleuristes de la Riviera. J'ai vu votre arche de mariage de la semaine dernière sur Instagram, elle est superbe. En cherchant vos formules pour les mariages, je ne les ai trouvées nulle part. Vous avez deux minutes ? »
Vérifiez la vôtre :
- son prénom est dans la première phrase ;
- le compliment est précis, pas « j'aime beaucoup ce que vous faites » ;
- le manque est présenté comme un constat, sans reproche ;
- elle se termine par une question.` } },

  { id: "p3-role", title: "À quoi sert vraiment un script", minutes: 6, body: `
Un script n'est pas un texte à réciter. C'est une **rampe d'escalier** : vous ne la regardez pas, mais elle est là si vous trébuchez.
## Ce qu'il vous apporte
- Les premiers mots, ceux que le stress efface.
- L'ordre de la conversation : accroche, question, écoute, proposition, date.
- Des réponses calmes aux objections attendues.
## Trois niveaux de maîtrise
1. **Lire** : vous découvrez le texte. À faire seul, jamais au téléphone.
2. **Dire** : vous gardez l'ordre, avec vos mots.
3. **Converser** : vous ne pensez plus au script, vous pensez au commerçant.
## Le mettre à votre bouche
Lisez chaque phrase à voix haute. Si vous butez, changez-la. Remplacez tout mot que vous n'emploieriez pas avec un ami commerçant.
! Une phrase imparfaite dite naturellement convainc plus qu'une phrase parfaite récitée.`,
    practice: { text: "Ouvrez le script de votre métier et réécrivez l'accroche avec vos mots.", href: "/app/scripts", label: "Ouvrir les scripts" } },
  { id: "p3-choisir", title: "Choisir le bon scénario", minutes: 7, body: `
Avant d'appeler, posez-vous une question : **qu'est-ce qu'il utilise aujourd'hui ?** La réponse désigne le scénario.
- **Rien du tout** : parlez de la difficulté à trouver ses informations.
- **Instagram ou Facebook seulement** : parlez de ceux qui ne le suivent pas encore.
- **Une plateforme de réservation** : parlez de complément, et montrez que le site y renvoie.
- **Un site ancien** : partez d'un défaut précis et vérifiable sur téléphone.
- **Un site récent qui n'amène rien** : demandez ce qu'il en attend avant de proposer quoi que ce soit.
- **Une ouverture récente** : aidez-le à se faire connaître, sans l'accabler de dépenses.
## Changer de scénario en cours d'appel
La fiche se trompe parfois. Si vous annoncez « vous n'avez pas de site » et qu'il en a un, ne vous défendez pas.
> « Au temps pour moi, je ne l'avais pas trouvé. Vous en êtes content ? »
Votre erreur devient une question ouverte, et vous passez au scénario suivant.` },
  { id: "p3-improviser", title: "Improviser sans se perdre", minutes: 7, body: `
Improviser ne veut pas dire inventer. Vous restez libre des mots, jamais des faits.
## La boussole en trois points
1. **Où en suis-je ?** Accroche, découverte, proposition ou date.
2. **Qu'a-t-il dit en dernier ?** Répondez d'abord à cela.
3. **Quelle question me ramène au but ?**
## Phrases de secours
- Vous avez perdu le fil : « Si je vous suis bien, le plus gênant aujourd'hui, c'est… ? »
- Vous ne savez pas répondre : « Je préfère vérifier et vous répondre juste. Je vous rappelle demain à 10 h ? »
- Il parle beaucoup : « Vous disiez tout à l'heure que… c'est ce qui compte le plus pour vous ? »
- Il se tait : comptez jusqu'à trois. Il parlera presque toujours avant vous.
! N'inventez jamais un chiffre, un délai ou une fonction pour remplir un silence. « Je vérifie » n'a jamais fait perdre une vente ; une fausse promesse, si.` },
  { id: "p3-atelier", title: "Atelier : le même script, trois prospects", minutes: 12, body: `
Le script prévoit : « Comment vos nouveaux clients vous trouvent-ils ? » Voici comment la suite change.
## Le pressé
C: Vite, j'ai un client dans cinq minutes.
P: Alors en une phrase : j'ai préparé une page à votre nom, je vous la montre jeudi à 9 h ou vendredi à 14 h ?
~ Tout le milieu du script a sauté. L'objectif, lui, est resté.
## Le bavard
C: Oh, vous savez, ça fait vingt ans que je suis là, au début c'était mon oncle…
P: Vingt ans ! Et les nouveaux clients d'aujourd'hui, ils viennent toujours par le bouche-à-oreille ?
~ Elle reprend un de ses mots, puis revient à la question du script.
## Le technique
C: C'est fait avec quoi, votre site ? C'est compatible avec mon logiciel de caisse ?
P: Pour la caisse, je ne veux pas vous dire de bêtise : je vérifie et je vous réponds demain. Le site, lui, renvoie vers votre réservation actuelle. C'est la caisse qui vous inquiète le plus ?
~ Honnête sur ce qu'elle ignore, précise sur ce qu'elle sait.
## Les erreurs à éviter
x Continuer son texte alors que l'autre vient de poser une question.
x Lire sur un ton de lecture : même en visio, cela s'entend.
x Passer d'un argument à l'autre sans laisser de silence.
x Répondre « oui, bien sûr » à une question technique sans être sûr.`,
    exercise: { task: "Vous appelez un électricien avec le script « pas de site ». Il répond : « J'en ai un, c'est mon neveu qui l'a fait. » Écrivez vos deux prochaines répliques.", answer: `
> « Ah, au temps pour moi, je ne l'avais pas trouvé en cherchant votre nom. Il vous amène des appels ? »
S'il répond « pas vraiment » :
> « C'est ce qui m'a mis la puce à l'oreille : si je ne le trouve pas, un client pressé ne le trouvera pas non plus. Je peux vous montrer en dix minutes ce qui bloque ? Jeudi 7 h 30 ou midi ? »
Ce qui compte : vous reconnaissez l'erreur sans vous excuser trois fois, vous **ne critiquez pas le neveu**, et vous posez une question avant de proposer.` } },

  { id: "p4-liste", title: "Les objections les plus courantes, une par une", minutes: 12, body: `
Pour chacune : ce qu'elle cache souvent, puis une réponse à adapter.
## Le temps
- **« Je n'ai pas le temps »** : il est vraiment occupé, ou il ne voit pas l'intérêt.
> « Je comprends, je vous rappelle à un moment calme. Plutôt demain 10 h ou jeudi 15 h ? »
- **« Je n'ai pas le temps de m'en occuper »** : il craint du travail en plus.
> « C'est moi qui prépare tout. Il me faut vos photos, et vingt minutes pour que vous validiez. »
## Il est déjà équipé
- **« Instagram me suffit »**
> « Il marche bien pour ceux qui vous suivent. Et quelqu'un qui cherche un salon ce soir, sans vous connaître, il voit quoi ? »
- **« J'utilise Planity, Salonkee ou TheFork »**
> « Gardez-le, le bouton de réservation du site y mènera directement. Le site, lui, ne montre que vous. »
- **« J'ai déjà un site »**
> « Très bien. Vous en êtes content ? Il vous amène des demandes ? »
- **« Quelqu'un s'en occupe »**
> « Parfait, je ne veux pas prendre sa place. S'il y avait une chose à améliorer, ce serait laquelle ? »
## Il n'en voit pas le besoin
- **« J'ai assez de clients »**
> « C'est une belle position. Vous choisissez ceux que vous prenez, ou vous prenez tout ? »
- **« Je travaille au bouche-à-oreille »**
> « C'est la meilleure publicité. Quand on vous recommande, la personne cherche votre nom : elle tombe sur quoi ? »
## Il temporise
- **« Envoyez-moi un e-mail »**
> « Volontiers. Je vous envoie votre page, et je vous appelle jeudi à 10 h pour avoir votre avis. Ça vous va ? »
- **« Je dois en parler à mon associé »**
> « Bien sûr. On la regarde tous les trois ? Vous êtes ensemble quel jour ? »
- **« Rappelez-moi plus tard »**
> « Avec plaisir. Plutôt la semaine prochaine, ou après la saison ? »
! « Non, ne me rappelez plus » n'est pas une objection : c'est un refus. Remerciez, notez-le, et ne rappelez pas.` },
  { id: "p4-atelier", title: "Atelier : une objection peut en cacher une autre", minutes: 12, body: `
C: C'est trop cher, je vous le dis tout de suite.
P: Je comprends. Je ne vous ai pas encore donné de prix : vous pensez à quoi ?
~ Calme et un peu surprenant. Il va expliquer d'où vient la phrase.
C: On m'a demandé trois mille euros il y a deux ans. Pour un truc que je n'ai jamais eu.
P: Trois mille, et rien reçu ? Qu'est-ce qui s'est passé ?
~ La vraie objection n'est pas le prix, c'est la confiance.
C: Il ne répondait plus. J'ai laissé tomber.
P: À votre place, je serais prudent aussi. Ce que je vous propose, c'est de voir votre page avant de décider quoi que ce soit. Si elle ne vous plaît pas, on s'arrête là.
C: Je vois, mais je paie quoi pour voir ?
P: Rien. Vous la voyez, vous me dites ce que vous changeriez, et après on parle du prix.
~ Une seule garantie, celle qui répond à sa mauvaise expérience.
## Quand s'arrêter
C: Non, vraiment, ça ne m'intéresse pas.
P: C'est noté, je ne vous dérange plus. Bonne journée, et bravo pour votre terrasse.
~ Deux phrases. Il gardera le souvenir de quelqu'un de correct.
## Les erreurs à éviter
x Répondre à la phrase au lieu de chercher ce qu'elle cache.
x Dire « oui, mais ». Le « mais » efface le « oui ».
x Enchaîner trois arguments : un seul suffit, bien choisi.
x Inventer une urgence ou une remise du jour.`,
    exercise: { task: "Un coiffeur vous dit : « J'ai Salonkee, tous mes clients réservent là. Un site, ça ferait doublon. » Répondez en trois phrases maximum, avec une question.", answer: `
> « Vous avez raison de le garder, c'est là que vos clients ont leurs habitudes. Le site n'a pas d'agenda : son bouton ouvre votre page Salonkee. Quelqu'un qui cherche un coloriste à Annecy sans vous connaître, il découvre votre travail où aujourd'hui ? »
Critères :
- aucune critique de Salonkee ;
- la crainte du doublon est traitée directement ;
- la question porte sur les **nouveaux** clients, là où le site apporte quelque chose.` } },

  { id: "p5-date", title: "Passer de l'intérêt à une date", minutes: 7, body: `
L'intérêt retombe en quelques minutes. Dès qu'il apparaît, proposez une date.
## Les signaux
- Il pose une question pratique : « Ça prend combien de temps ? »
- Il se projette : « On pourrait y mettre mes photos de mariage ? »
- Il compare : « Mon voisin en a un, justement. »
- Il baisse le ton et ralentit.
## La formule
1. Répondez en une phrase.
2. Dites ce que vous montrerez.
3. Annoncez la durée.
4. Proposez deux créneaux.
> « Oui, vos photos seront en première page. Le mieux est que vous le voyiez : dix minutes au salon. Mardi à 9 h, ou jeudi à 14 h ? »
## Sur place, en visio ou par téléphone
- **Sur place** : le meilleur choix si vous êtes à moins d'une heure.
- **Visio** : gardez votre caméra allumée et partagez votre écran.
- **Téléphone** : envoyez le lien pendant l'appel et regardez-le ensemble.
! Un rendez-vous pour « montrer » se prend plus facilement qu'un rendez-vous pour « discuter ».` },
  { id: "p5-relances", title: "Confirmer et relancer avec mesure", minutes: 7, body: `
Un rendez-vous non confirmé est un rendez-vous fragile.
## Tout de suite après l'appel
> « Bonjour Marc, merci pour votre accueil. Je passe mardi à 9 h avec votre page. Il me faudra dix minutes. À mardi, Léa »
## La veille
> « Bonjour Marc, on se voit toujours demain à 9 h ? »
## S'il ne vient pas
Un oubli n'est pas un refus. Restez léger.
> « Je crois qu'on s'est ratés ce matin, ça arrive. Jeudi à la même heure, ça irait ? »
## Combien de relances
- **Deux ou trois**, espacées, chacune avec une raison.
- Changez de canal si le premier ne répond pas : appel, puis message, puis passage.
- Après la dernière, dites que vous arrêtez. C'est souvent ce message-là qui obtient une réponse.
- S'il a dit non, aucune relance.`,
    practice: { text: "Vérifiez que chacun de vos prochains rendez-vous a été confirmé.", href: "/app/calendrier", label: "Ouvrir mon calendrier" } },
  { id: "p5-atelier", title: "Atelier : obtenir un créneau", minutes: 11, body: `
C: Bon, pourquoi pas. Envoyez-moi quelque chose par mail.
P: Je vous l'envoie dès qu'on raccroche. À quelle adresse ?
C: contact@atelier.example.
P: C'est noté. Seul, un lien ne dit pas grand-chose : j'aimerais surtout savoir ce que vous changeriez. Je passe à l'atelier jeudi à 8 h, ou vendredi à midi ?
~ Elle accepte sa demande, puis explique pourquoi une date est utile.
C: Vendredi, je suis en chantier.
P: Jeudi 8 h, alors ?
~ Elle reprend le créneau restant, sans rouvrir toute la semaine.
C: Allez, jeudi. Mais dix minutes, hein.
P: Dix minutes, promis. Votre associé sera là ?
~ Une question qui évite d'entendre « je dois lui en parler » jeudi matin.
C: Oui, on ouvre ensemble.
P: Parfait. Jeudi 8 h à l'atelier, avec vous deux. Je vous envoie un message pour confirmer.
## Les erreurs à éviter
x « Vous êtes disponible quand ? » : vous lui donnez un travail à faire.
x Accepter l'e-mail et raccrocher sans date.
x Continuer à argumenter après son accord. Il a dit oui : fixez, remerciez, raccrochez.
x Dépasser les dix minutes promises.`,
    exercise: { task: "Une gérante de chambres d'hôtes dit : « C'est intéressant, mais là c'est la pleine saison, rappelez-moi. » Rédigez votre réponse, puis le message de confirmation que vous lui enverrez.", answer: `
> « Bien sûr, la saison d'abord. Elle se termine plutôt mi-septembre chez vous ? … Alors je vous appelle le mardi 15 à 11 h, après les départs. D'ici là, je prépare votre page pour qu'on ait quelque chose à regarder. »
Message :
> « Bonjour Hélène, merci pour notre échange. Je vous appelle le mardi 15 septembre à 11 h pour vous montrer la page de votre maison. Bonne fin de saison ! Léa »
Vous avez transformé « rappelez-moi » en **une date précise**, choisie selon son activité. Notez-la tout de suite dans Websolt.` } },
];
