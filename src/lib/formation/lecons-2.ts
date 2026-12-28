import type { Lesson } from "./types";

/** Leçons des modules 6 à 10 : maquette, vente, livraison, fidélisation, performance. */
export const LECONS_2: Lesson[] = [
  { id: "p6-droits", title: "N'utiliser que ce qu'on a le droit d'utiliser", minutes: 7, body: `
Une maquette porte le nom d'un vrai commerce : elle engage votre sérieux.
## Ce que vous pouvez reprendre
- Le nom, l'adresse, le téléphone et les horaires affichés publiquement par le commerce.
- La liste des prestations, à faire vérifier.
- Les photos de la bibliothèque Websolt.
## Ce qui demande un accord
- Les photos du commerce, y compris celles d'Instagram : elles appartiennent à leur auteur.
- Le logo.
- Les photos où l'on reconnaît des clients ou des salariés.
- Les avis recopiés mot pour mot avec un nom.
## Ce qu'on ne fait jamais
- Inventer un avis, une récompense ou un label.
- Laisser croire que le commerce a commandé le site.
- Mettre la maquette en avant sur les réseaux sans son accord.
> « J'ai utilisé des photos d'illustration. Si le résultat vous plaît, on les remplacera par les vôtres. »
! Si le commerçant vous demande de retirer sa maquette, faites-le le jour même.` },
  { id: "p6-atelier", title: "Atelier : personnaliser une maquette en vingt minutes", minutes: 13, body: `
## Avant de générer
P: Si vous aviez une page à vous, qu'est-ce qu'on y verrait en premier ?
C: Mes couleurs. Les gens viennent pour ça, le balayage surtout.
P: Et qu'est-ce qu'on vous demande tout le temps au téléphone ?
C: Le prix d'un balayage sur cheveux longs. Dix fois par semaine.
P: On l'écrit « à partir de », alors, avec la durée du rendez-vous ?
C: Oui, et précisez que c'est sur devis si les cheveux sont déjà colorés.
~ Deux réponses, et la maquette est à moitié faite : une photo de couleur en tête, un tarif « à partir de » bien visible.
## Les vingt minutes
1. **Cinq minutes** : comparez trois styles pour ce métier et choisissez celui qui ressemble au lieu.
2. **Cinq minutes** : nom, titre et présentation, avec **ses** mots.
3. **Cinq minutes** : prestations. Retirez tout ce qui n'est pas sûr.
4. **Trois minutes** : couleur et photo principale.
5. **Deux minutes** : relecture sur téléphone.
## Selon le métier
- **Restaurant** : la carte avant l'histoire de la maison.
- **Artisan** : le téléphone et la zone d'intervention en haut de la page.
- **Hôtel** : les chambres et le bouton de réservation.
- **Photographe** : les images d'abord, le texte ensuite.
## Les erreurs à éviter
x Montrer un modèle à peine modifié, avec les tarifs d'exemple, sans le dire.
x Choisir l'animation la plus spectaculaire pour un notaire.
x Écrire « Bienvenue sur notre site » en titre.
x Passer deux heures sur la maquette d'un prospect qui n'a encore rien dit.`,
    exercise: { task: "Un menuisier de Valence vous a dit : « Les gens croient que je fais seulement des meubles, alors que je fais surtout des escaliers. » Écrivez le titre principal, le sous-titre et les trois premières prestations de sa maquette.", answer: `
- **Titre** : « Escaliers sur mesure à Valence »
- **Sous-titre** : « Conception, fabrication à l'atelier et pose, en bois massif. »
- **Prestations** : escaliers sur mesure ; rénovation d'escaliers ; agencement et meubles.
Son problème devient le titre. Les meubles restent, mais en troisième position. « En bois massif » est une hypothèse : faites-la confirmer avant de lui montrer la page.`, },
    practice: { text: "Reprenez une de vos démos et appliquez ces cinq étapes.", href: "/app/sites", label: "Ouvrir mes démos" } },

  { id: "p7-differences", title: "Site, réseaux, plateforme, référencement : expliquer simplement", minutes: 9, body: `
Le commerçant mélange souvent tout. Une image vaut mieux qu'une définition.
## Trois outils, trois rôles
- **Les réseaux sociaux** sont la conversation : on y parle à ceux qui vous suivent.
- **La plateforme** est le comptoir de réservation : pratique, mais partagé avec d'autres.
- **Le site** est la boutique : à votre nom, avec vos règles.
> « Instagram, c'est la vitrine qui change chaque jour. Le site, c'est l'adresse où l'on trouve toujours tout. »
## Le référencement en trois phrases
> « Quand quelqu'un cherche votre métier dans votre ville, Google montre des fiches et des sites. Un site clair, rapide et relié à votre fiche l'aide à vous comprendre. Personne ne peut garantir votre position, mais sans page, il a moins à montrer. »
## Ce que la page apporte, en mots de tous les jours
- « On trouve vos horaires sans vous appeler. »
- « Le bouton mène à votre réservation actuelle. »
- « Le client voit vos tarifs avant de venir. »
- « Ça s'ouvre bien sur un téléphone. »
! Laissez de côté HTTPS, hébergement et balises, sauf s'il pose la question. Répondez alors en une phrase.` },
  { id: "p7-atelier", title: "Atelier : un rendez-vous complet", minutes: 14, body: `
P: Bonjour Inès. La dernière fois, vous me disiez qu'on vous appelle sans arrêt pour les tarifs. C'est toujours le cas ?
C: Encore trois fois ce matin.
P: Alors regardez. Je vous laisse faire défiler, c'est votre téléphone.
~ Elle rappelle le problème, puis se tait. Le silence dure dix secondes, et c'est normal.
C: Ah, c'est joli. Mais je ne fais plus les ongles.
P: On les retire. Vous mettriez quoi à la place ?
~ Une correction n'est pas une critique : Inès est en train de s'approprier la page.
C: Les soins du visage. C'est ce que je veux développer.
P: En premier, alors. Autre chose que vous changeriez ?
C: Non, c'est bien. Et ça coûte combien ?
P: Le site complet est à [votre prix]. Ça comprend les textes, vos photos, la mise en ligne et deux séries de corrections. Le nom de domaine est à votre nom, il se paie à part chaque année.
~ Le prix, ce qu'il comprend, ce qu'il ne comprend pas. Puis elle se tait à nouveau.
C: D'accord. Et si je veux changer un tarif après ?
P: Vous m'écrivez, c'est prévu dans le suivi. Je vous envoie le devis ce soir avec tout ça par écrit. Je vous appelle jeudi à 10 h pour vos questions ?
C: Jeudi, parfait.
## Les erreurs à éviter
x Garder le téléphone en main et commenter chaque section.
x Défendre un choix graphique contre son avis.
x Justifier le prix avant qu'il ait réagi.
x Partir sans avoir fixé la suite.`,
    exercise: { task: "Le commerçant vous demande : « Et vous me garantissez que je serai premier sur Google ? » Répondez honnêtement, sans perdre l'intérêt de la conversation.", answer: `
> « Non, et méfiez-vous de ceux qui le garantissent : c'est Google qui décide. Ce que je peux faire, c'est une page claire, rapide, avec votre métier et votre ville, reliée à votre fiche Google. Aujourd'hui, quand on cherche votre nom, vous aimez ce qu'on trouve ? »
- Le « non » arrive tout de suite.
- Vous dites ce que vous ferez concrètement.
- La question ramène à ce que vous maîtrisez : ce qu'on voit en cherchant son nom.` } },

  { id: "p8-atelier", title: "Atelier : une mise en ligne sans mauvaise surprise", minutes: 12, body: `
P: J'ai vos textes et vos photos. Il me reste une question : qui gère votre nom de domaine ?
C: Aucune idée. C'est mon ancien prestataire, je crois.
P: Pas de souci. Vous recevez une facture chaque année pour l'adresse ?
C: Oui, une vingtaine d'euros. Je retrouve le mail.
~ Personne ne sait ce qu'est un registraire. Tout le monde sait retrouver une facture.
P: Parfait. Et vos e-mails, contact@… c'est la même adresse ?
C: Oui, on l'utilise tous les jours.
P: Alors je note : on ne touche pas à la messagerie. Je change uniquement l'adresse du site, et je vous envoie un e-mail de test juste après.
~ Elle annonce le contrôle avant de commencer. Le client saura quoi vérifier.
## Le jour de la mise en ligne
1. Capture de la zone DNS actuelle.
2. Validation écrite des tarifs et des horaires.
3. Ajout des lignes données par Websolt.
4. Contrôle du site avec et sans « www ».
5. E-mail de test au client, et réponse de sa part.
## Les erreurs à éviter
x Mettre en ligne un vendredi soir.
x Supprimer toute la zone DNS « pour repartir au propre ».
x Accepter une validation orale des tarifs.
x Annoncer une heure précise : la mise à jour peut prendre jusqu'à 48 heures.`,
    exercise: { task: "Une heure après la mise en ligne, le client appelle : « Je ne reçois plus aucun e-mail ! » Quelles sont vos trois premières actions, dans l'ordre ?", answer: `
1. **Rassurer et cadrer** : « Je regarde tout de suite. Depuis quelle heure ? »
2. **Comparer** la zone DNS actuelle avec votre capture, en commençant par les lignes MX et TXT.
3. **Remettre** exactement les lignes manquantes, puis lui envoyer un e-mail de test.
Prévenez-le que le retour à la normale peut prendre un peu de temps. Sans capture de départ, retrouvez les valeurs chez le fournisseur de sa messagerie. C'est pour ce moment-là qu'on fait la capture.` } },

  { id: "p9-atelier", title: "Atelier : du client satisfait à la recommandation", minutes: 10, body: `
P: Bonjour Karim, ça fait un mois que votre site est en ligne. Vos clients vous en parlent ?
C: Un ou deux, oui. Il y en a un qui est venu parce qu'il avait vu les tarifs.
P: Ça me fait plaisir. J'ai remarqué que vos horaires d'été n'y sont pas encore. Je les ajoute ?
~ Elle arrive avec quelque chose d'utile, pas avec une demande.
C: Ah oui, on ferme le lundi en août.
P: C'est noté, ce sera en ligne ce soir. Vous qui connaissez du monde dans la rue : il y a quelqu'un à qui un site rendrait service ?
C: Le fleuriste, peut-être. Il se plaint tout le temps du téléphone.
P: Je peux lui dire que je viens de votre part ?
C: Oui, dites-lui que c'est Karim.
~ Un nom, une raison et une autorisation : le prochain appel est presque gagné.
## Les erreurs à éviter
x Ne donner de nouvelles que pour encaisser.
x Demander « des contacts » au lieu d'une personne.
x Citer un client sans son accord.
x Promettre des modifications illimitées pour vendre un suivi.`,
    exercise: { task: "Rédigez en quatre lignes l'offre de suivi mensuel que vous proposeriez à un restaurateur. Laissez votre prix en blanc.", answer: `
> « Suivi mensuel : [votre prix] par mois. Jusqu'à trois modifications par mois : carte, horaires, photos ou texte. Réponse sous deux jours ouvrés. Une nouvelle page ou un nouveau visuel fait l'objet d'un devis. Vous pouvez arrêter avec un mois de préavis ; le nom de domaine reste à vous. »
Vérifiez que vous avez écrit : **la quantité**, **le délai**, **ce qui est en plus** et **comment on arrête**. S'il en manque un, c'est là que naîtra le désaccord.` } },

  { id: "p10-chiffres", title: "Lire ses chiffres sans se raconter d'histoires", minutes: 8, body: `
Vos résultats dépendent de quatre passages.
1. **Appels → conversations** : combien de personnes vous répondent vraiment.
2. **Conversations → rendez-vous** : la qualité de l'accroche et des questions.
3. **Rendez-vous → devis** : l'intérêt créé par la maquette.
4. **Devis → signatures** : le prix, la clarté et la relance.
## Trouver le passage qui bloque
- Peu de réponses : changez d'**horaire** ou de liste.
- Des conversations, mais pas de rendez-vous : travaillez l'**accroche** et la demande de date.
- Des rendez-vous, mais pas de devis : la **maquette** ne ressemble pas assez au commerce.
- Des devis sans signature : regardez vos **relances**, avant de toucher au prix.
! Dix appels ne prouvent rien. Attendez au moins une cinquantaine d'appels sur un même métier avant de conclure.
Ne changez qu'**une chose à la fois**. Sinon, vous ne saurez jamais ce qui a marché.`,
    practice: { text: "Repérez le passage le plus faible dans votre tableau de bord.", href: "/app/tableau", label: "Ouvrir mon tableau de bord" } },
  { id: "p10-progres", title: "Progresser chaque semaine", minutes: 7, body: `
## Après chaque appel : trente secondes
- Qu'est-ce qui l'a fait parler ?
- À quel moment s'est-il refermé ?
- Qu'est-ce que je dirai autrement au prochain ?
## Le vendredi : vingt minutes
1. Relisez vos notes de la semaine.
2. Écrivez l'objection qui vous a le plus gêné.
3. Préparez une réponse et dites-la dix fois à voix haute.
4. Choisissez **un seul** point à travailler la semaine suivante.
## S'entraîner à deux
L'un joue le commerçant, l'autre appelle. Cinq minutes, puis on échange. Le « commerçant » doit rester crédible : ni facile, ni impossible.
## Tenir dans la durée
- Un refus porte sur l'offre et le moment, pas sur vous.
- Commencez la journée par l'appel que vous repoussez.
- Arrêtez-vous après une bonne conversation : vous reprendrez avec plaisir.
! N'enregistrez jamais un appel sans l'accord clair de votre interlocuteur, même pour vous entraîner. Vos notes suffisent.` },
  { id: "p10-atelier", title: "Atelier : analyser une semaine", minutes: 12, body: `
Voici la semaine fictive de Sofiane, qui appelle des artisans.
- 60 appels passés, dont 48 entre 14 h et 16 h.
- 14 conversations.
- 9 personnes ont dit « envoyez-moi un e-mail ».
- 1 rendez-vous, obtenu à 7 h 45.
P: J'ai fait soixante appels et j'ai un seul rendez-vous. Mon prix doit être trop élevé.
C: Tu as donné ton prix à combien de personnes ?
P: À deux, en fait.
~ Le prix ne peut pas expliquer la perte des douze autres conversations.
C: Et les neuf e-mails, tu les as rappelés ?
P: Non, j'attendais qu'ils répondent.
~ Le blocage est là : l'intérêt existe, mais aucune date n'est fixée.
## Les erreurs à éviter
x Conclure sur une impression au lieu de compter.
x Baisser son prix quand le problème vient de l'horaire.
x Tout changer d'un coup : liste, script et tarif.
x Comparer sa première semaine à celle d'un collègue expérimenté.`,
    exercise: { task: "Donnez à Sofiane deux décisions pour la semaine prochaine, et dites comment il saura si elles ont fonctionné.", answer: `
1. **Déplacer ses appels** entre 7 h 15 et 8 h 30, et à midi : les artisans sont sur un chantier l'après-midi. Il comparera le nombre de conversations pour 60 appels.
2. **Répondre à « envoyez-moi un e-mail » par une date** : « Je vous l'envoie, et je vous appelle jeudi à 7 h 45. » Il comptera les rappels fixés, puis les rendez-vous obtenus.
S'il ne devait en choisir qu'une, la seconde : elle concerne neuf personnes déjà intéressées. Il doit d'ailleurs rappeler ces neuf-là dès lundi.` } },
];
