import type { Module } from "./types";

/** Leçons et questions de base, réparties dans les modules du parcours par parcours.ts. */
export const SOCLE: Module[] = [
  {
    id: "m1", title: "Poser les bases", about: "Comprendre ce que vous vendez, à qui, et organiser vos semaines", icon: "🧭",
    lessons: [
      { id: "m1-1", title: "Ce que vous vendez vraiment", minutes: 6, body: `
Un commerçant n'achète pas « un site ». Il achète ce que le site change pour lui.
- **Être trouvé** par quelqu'un qui ne le connaît pas encore.
- **Rassurer** : photos, prix, horaires et adresse au même endroit.
- **Gagner du temps** : moins d'appels pour demander les horaires ou les tarifs.
- **Être chez lui** : une adresse à son nom, qui ne dépend pas d'un réseau social.
## La bonne façon de le dire
> « Quand quelqu'un cherche votre nom, il trouve aujourd'hui une page qui n'est pas à vous. Je vous propose la vôtre. »
! Ne promettez ni un nombre de clients, ni une première place sur Google. Personne ne peut le garantir, et une promesse non tenue vous coûte la recommandation.` },
      { id: "m1-2", title: "Le parcours complet, de la recherche à l'encaissement", minutes: 6, body: `
1. **Repérer** des commerces dans l'explorateur.
2. **Trier** : garder ceux qui ont une vraie raison d'acheter.
3. **Créer une démo** à leur nom.
4. **Appeler ou passer**, puis envoyer le lien.
5. **Montrer** la démo et écouter les réactions.
6. **Envoyer un devis** clair.
7. **Livrer** : contenus validés, nom de domaine, mise en ligne.
8. **Suivre** : modifications, maintenance, recommandation.
La plupart des ventes se perdent entre les étapes 4 et 6, faute de relance. C'est pour cela que chaque prospect doit toujours avoir une **prochaine étape datée**.`, practice: { text: "Ouvrez votre liste et repérez les prospects sans prochaine étape.", href: "/app/prospects", label: "Ouvrir mes prospects" } },
      { id: "m1-3", title: "Choisir un métier et une zone", minutes: 5, body: `
Commencer par « tous les commerces de France » est le meilleur moyen de ne vendre à personne. Choisissez **un métier et une ville**.
## Pourquoi se spécialiser
- Votre discours devient précis : vous parlez de fauteuils au barbier, de service au restaurateur.
- Votre première vente sert d'exemple à la suivante.
- Les commerçants d'un même métier se connaissent.
## Comment choisir
- Un métier que vous comprenez, comme client ou par votre entourage.
- Une zone où vous pouvez vous déplacer.
- Assez de commerces sans site : vérifiez-le dans l'explorateur avant de vous décider.`, practice: { text: "Comparez deux métiers dans votre ville et comptez les commerces sans site.", href: "/app/explorer", label: "Ouvrir l'explorateur" } },
      { id: "m1-4", title: "Fixer un objectif et une routine", minutes: 6, body: `
Un objectif utile se traduit en gestes quotidiens. Partez du montant visé, divisez par votre prix moyen : vous avez le nombre de ventes. La page Objectifs remonte ensuite jusqu'aux appels nécessaires.
## Une semaine type
- **Deux créneaux d'appels** par jour, hors des heures d'affluence de vos clients.
- **Un moment pour les démos**, en dehors des créneaux d'appels.
- **Un point le vendredi** : relances oubliées, devis sans réponse, résultats de la semaine.
! Mesurez les appels passés, pas les heures travaillées. C'est la seule partie que vous maîtrisez entièrement.`, practice: { text: "Fixez votre objectif du mois et lisez le plan proposé.", href: "/app/objectifs", label: "Fixer mon objectif" } },
    ],
    quiz: [
      { q: "Quelle promesse ne faut-il jamais faire ?", choices: ["Une page claire avec ses horaires et ses tarifs", "Une première place sur Google", "Une adresse à son nom"], good: 1, why: "Google décide seul de son classement : personne ne peut le garantir." },
      { q: "Que doit toujours avoir un prospect en cours ?", choices: ["Une prochaine étape datée", "Trois démos différentes", "Une remise prévue"], good: 0, why: "Sans date de relance, la plupart des ventes s'oublient." },
      { q: "Pourquoi commencer par un seul métier ?", choices: ["Parce que les autres n'achètent pas", "Pour payer moins de jetons", "Pour parler avec précision et s'appuyer sur une première vente"], good: 2, why: "Un discours précis inspire confiance, et un exemple du même métier convainc." },
      { q: "Quelle mesure suivre chaque jour ?", choices: ["Les heures passées", "Les appels passés", "Les visites de votre propre site"], good: 1, why: "Le nombre d'appels dépend uniquement de vous." },
    ],
  },
  {
    id: "m2", title: "Trouver les bons commerces", about: "Chercher, qualifier et préparer une liste qui vaut la peine d'être appelée", icon: "🔎",
    lessons: [
      { id: "m2-1", title: "Lire un résultat de recherche", minutes: 6, body: `
Chaque commerce est classé selon sa présence en ligne.
- **Sans site internet** : rien trouvé. C'est la cible la plus simple à convaincre.
- **Avec site, à améliorer** : des défauts précis sont listés sur la fiche. Servez-vous-en comme sujet de conversation.
- **Avec site, rien à signaler** : passez votre tour.
- **Site possible, à confirmer** : vérifiez vous-même avant d'appeler.
! L'analyse est automatique. Cherchez toujours le nom du commerce sur Google avant de dire « vous n'avez pas de site » : l'erreur coûte votre crédibilité en une phrase.`, practice: { text: "Faites une recherche et ouvrez trois fiches « Sans site ».", href: "/app/explorer", label: "Chercher des commerces" } },
      { id: "m2-2", title: "Reconnaître un bon prospect", minutes: 6, body: `
Un bon prospect a **un besoin, un moyen de payer et une personne qui décide**.
## Signes encourageants
- Beaucoup d'avis, mais aucune page à son nom.
- Des photos récentes sur les réseaux : il investit déjà du temps dans son image.
- Une ouverture récente ou un déménagement.
- Des prestations à montrer : coupes, plats, chantiers, chambres.
## Signes de prudence
- Une franchise ou une chaîne : la décision se prend ailleurs.
- Une activité à l'arrêt ou une fermeture annoncée.
- Un site récent et bien fait.`, practice: { text: "Passez vos meilleurs commerces en priorité haute.", href: "/app/prospects", label: "Trier mes prospects" } },
      { id: "m2-3", title: "Préparer sa fiche en trois minutes", minutes: 5, body: `
Avant chaque appel, cherchez trois choses, pas plus.
1. **Un compliment vrai** : une réalisation, un avis, une spécialité.
2. **Un manque observable** : horaires introuvables, carte en photo floue, aucun tarif.
3. **Le bon interlocuteur** : le prénom du gérant, souvent cité dans les réponses aux avis.
Notez-les sur la fiche. Pendant l'appel, vous n'aurez pas le temps de chercher.
> « J'ai vu votre terrasse refaite cet été, et j'ai cherché la carte en ligne sans la trouver. »` },
      { id: "m2-4", title: "Prospecter dans les règles", minutes: 6, body: `
Vous contactez des **professionnels**, au sujet de leur activité. Les règles ne sont pas celles des particuliers, mais il y en a.
- Présentez-vous et dites pour qui vous appelez.
- Dites d'où viennent ses coordonnées si on vous le demande : des sources publiques.
- Acceptez un refus tout de suite et passez la fiche en « Refusé ».
- Pas d'envois en masse, pas de messages répétés.
## Selon le pays
En France, la CNIL explique le droit d'opposition des professionnels et le consentement exigé pour appeler des particuliers. En Suisse, la loi contre la concurrence déloyale s'applique, et une mention « ne souhaite pas de publicité » dans l'annuaire se respecte. Ailleurs, renseignez-vous localement.
! Un numéro de portable peut être personnel. Dans le doute, préférez le numéro affiché par le commerce, ou la visite.` },
    ],
    quiz: [
      { q: "Un commerce est classé « Sans site ». Que faites-vous avant d'appeler ?", choices: ["J'appelle tout de suite", "Je vérifie son nom sur Google", "Je lui envoie un devis"], good: 1, why: "L'analyse automatique peut se tromper : dix secondes évitent une erreur gênante." },
      { q: "Quel commerce est le meilleur prospect ?", choices: ["Une boutique franchisée", "Un restaurant bien noté, sans page à son nom", "Un commerce au site refait cette année"], good: 1, why: "Il a une réputation à montrer et un manque réel, et il décide lui-même." },
      { q: "Que préparer avant un appel ?", choices: ["Un compliment vrai, un manque, un interlocuteur", "Un argumentaire de deux pages", "Une remise"], good: 0, why: "Trois informations suffisent pour une accroche personnelle." },
      { q: "Le commerçant refuse d'être recontacté. Vous…", choices: ["rappelez dans un mois", "changez de numéro", "notez son refus et ne rappelez pas"], good: 2, why: "Le droit d'opposition se respecte immédiatement." },
    ],
  },
  {
    id: "m3", title: "Créer une démo qui donne envie", about: "Choisir le style, soigner le contenu et préparer le lien", icon: "🎨",
    lessons: [
      { id: "m3-1", title: "Pour qui créer une démo", minutes: 5, body: `
Une démo utilise un jeton : réservez-la aux commerces qui en valent la peine.
- **Avant l'appel**, pour vos meilleurs prospects : elle vous donne une raison d'appeler.
- **Après l'appel**, pour les autres : elle répond à un intérêt déjà exprimé.
Modifier ou publier une démo ne coûte rien. Prenez donc le temps de l'améliorer au lieu d'en générer une seconde.` },
      { id: "m3-2", title: "Choisir le style selon le commerce", minutes: 6, body: `
- **Signature** : sobre et élégant. Institut, restaurant gastronomique, cabinet, artisan établi.
- **Studio** : éditorial et rythmé. Barbier, boutique, créatif, café.
- **Immersif** : mise en scène en mouvement. Commerces très visuels, avec de belles photos.
Demandez-vous à quoi ressemble **le lieu**, pas ce que vous aimez. Un commerçant doit se reconnaître en trois secondes.
! Avec Starter, votre premier site fixe le style de l'offre : comparez les trois dans la galerie avant de générer.`, practice: { text: "Comparez les trois styles pour un même métier.", href: "/app/modeles", label: "Ouvrir la galerie" } },
      { id: "m3-3", title: "Les cinq réglages qui changent tout", minutes: 7, body: `
1. **Le nom exact**, avec ses majuscules et ses accents.
2. **La photo principale** : une vraie photo du commerce, nette et lumineuse, avec l'accord de son propriétaire.
3. **Le titre** : ce qu'il fait et où. « Barbier à Vevey » vaut mieux que « Bienvenue ».
4. **Les prestations** : retirez celles qu'il ne propose pas. Une erreur se voit plus que dix bonnes lignes.
5. **La couleur** : reprenez celle de la devanture.
! Les prix et horaires du modèle sont des exemples. Si vous ne connaissez pas les vrais, dites-le en montrant la démo : « Ces tarifs sont là pour l'exemple. »` },
      { id: "m3-4", title: "Publier et préparer l'envoi", minutes: 4, body: `
1. Regardez l'aperçu **mobile** : c'est là que le commerçant ouvrira le lien.
2. Cliquez sur « Publier la démo », puis ouvrez le lien vous-même.
3. Copiez le message préparé et raccourcissez-le.
> « Bonjour Karim, comme promis, voici à quoi pourrait ressembler votre page : [lien]. Les tarifs sont des exemples. Je vous appelle jeudi à 10 h pour avoir votre avis ? »
Terminez toujours par une date. Un lien envoyé sans rendez-vous est un lien oublié.`, practice: { text: "Ouvrez une de vos démos sur votre téléphone.", href: "/app/sites", label: "Voir mes démos" } },
    ],
    quiz: [
      { q: "Qu'est-ce qui utilise un jeton ?", choices: ["Générer un site", "Changer une photo", "Publier la démo"], good: 0, why: "Modifier et publier ne coûtent rien." },
      { q: "Sur quoi vous basez-vous pour choisir le style ?", choices: ["Vos goûts", "Le lieu et la clientèle du commerce", "Le plus animé"], good: 1, why: "Le commerçant doit reconnaître son univers." },
      { q: "Les prix affichés dans une nouvelle démo sont…", choices: ["ceux du commerce", "vérifiés par Google", "des exemples à remplacer"], good: 2, why: "Ils viennent du modèle : il faut le dire et les faire valider." },
      { q: "Comment terminer le message qui accompagne le lien ?", choices: ["« Dites-moi si ça vous intéresse »", "Par une date et une heure de rappel", "Par le prix"], good: 1, why: "Une suite datée évite que le lien soit oublié." },
    ],
  },
  {
    id: "m4", title: "Réussir l'appel", about: "Accroche, questions, conclusion : une conversation, pas un discours", icon: "📞",
    lessons: [
      { id: "m4-1", title: "Le but de l'appel", minutes: 4, body: `
Le premier appel ne sert **pas** à vendre un site. Il sert à obtenir une suite : montrer la démo, en personne ou en visio, à une date précise.
Gardez cet objectif en tête : si l'on vous demande le prix trop tôt, vous savez où ramener la conversation.
## Se préparer
- Debout, un verre d'eau, la fiche ouverte.
- Le compliment et le manque notés.
- Deux créneaux de rendez-vous à proposer.` },
      { id: "m4-2", title: "Les vingt premières secondes", minutes: 7, body: `
1. **Bonjour + prénom** : « Bonjour, je cherche Karim. »
2. **Qui vous êtes**, en une phrase.
3. **Pourquoi lui** : votre compliment ou votre constat.
4. **Une permission** : « Vous avez deux minutes ? »
> « Bonjour Karim, ici Léa. Je crée des sites pour les barbiers de la région. J'ai vu vos dégradés sur Instagram, et j'ai préparé quelque chose à votre nom. Vous avez deux minutes ? »
## À éviter
- « Je ne vous dérange pas ? » : la réponse est déjà dans la question.
- Réciter le script : gardez les idées, changez les mots.`, practice: { text: "Lisez l'accroche de votre métier à voix haute, trois fois.", href: "/app/scripts", label: "Ouvrir les scripts" } },
      { id: "m4-3", title: "Poser des questions et se taire", minutes: 6, body: `
Celui qui pose les questions conduit la conversation. Trois suffisent.
- « Comment vos nouveaux clients vous trouvent-ils aujourd'hui ? »
- « Qu'est-ce qu'on vous demande le plus souvent au téléphone ? »
- « Si vous aviez une page à vous, qu'est-ce qu'on y verrait en premier ? »
Puis **taisez-vous** et notez ses mots exacts. Vous les réutiliserez dans la démo et dans le devis.
> « Vous me disiez qu'on vous appelle dix fois par jour pour les horaires : ils sont ici, en haut de la page. »` },
      { id: "m4-4", title: "Conclure et noter", minutes: 5, body: `
Proposez deux créneaux, jamais une question ouverte.
> « Je vous montre ça en dix minutes : jeudi à 10 h, ou vendredi en début d'après-midi ? »
Reformulez : date, heure, lieu, qui sera présent. Puis enregistrez l'appel **avant** de passer au suivant : résultat, note, prochaine étape.
## Messagerie
Laissez un message court, avec votre prénom, la raison et l'heure de votre prochain appel. Rappelez à l'heure dite.`, practice: { text: "Lancez une session et enregistrez cinq appels.", href: "/app/appels", label: "Démarrer mes appels" } },
    ],
    quiz: [
      { q: "Quel est le but du premier appel ?", choices: ["Vendre le site", "Obtenir un rendez-vous pour montrer la démo", "Donner tous les tarifs"], good: 1, why: "Le site se vend quand il se voit." },
      { q: "Quelle phrase éviter ?", choices: ["« Vous avez deux minutes ? »", "« J'ai vu vos réalisations »", "« Je ne vous dérange pas ? »"], good: 2, why: "Elle invite à répondre « si »." },
      { q: "Après avoir posé une question, vous…", choices: ["répondez à sa place s'il hésite", "attendez et notez ses mots", "enchaînez sur le prix"], good: 1, why: "Ses mots deviennent vos meilleurs arguments." },
      { q: "Comment proposer un rendez-vous ?", choices: ["Deux créneaux précis", "« Quand vous voulez »", "Par e-mail plus tard"], good: 0, why: "Choisir entre deux dates est plus facile que chercher une date." },
    ],
  },
  {
    id: "m5", title: "Répondre aux objections", about: "Comprendre ce qui se cache derrière un « non » et y répondre calmement", icon: "🛡️",
    lessons: [
      { id: "m5-1", title: "Une objection est une question", minutes: 5, body: `
« C'est trop cher » veut souvent dire « je ne vois pas encore ce que j'y gagne ». Une objection montre que la personne écoute.
## La méthode en quatre temps
1. **Écoutez** jusqu'au bout.
2. **Accueillez** : « Je comprends. »
3. **Questionnez** : « Trop cher par rapport à quoi ? »
4. **Répondez** en une phrase, puis revenez à la suite.
! Répondre trop vite, c'est répondre à côté. La troisième étape est celle que tout le monde saute.` },
      { id: "m5-2", title: "« J'ai déjà Instagram » ou « J'ai déjà une plateforme »", minutes: 6, body: `
Ne critiquez jamais son outil : il l'a choisi, et il lui sert.
> « Gardez-le, c'est là que vos clients vous suivent. Le site sert aux autres : ceux qui cherchent un barbier dans la ville et ne vous connaissent pas encore. »
Montrez ensuite, ne débattez pas : ouvrez la démo et cliquez sur le bouton qui mène à **sa** réservation actuelle. Il voit que rien n'est remplacé.` },
      { id: "m5-3", title: "Parler du prix sans se dévaloriser", minutes: 7, body: `
Annoncez le prix simplement, puis arrêtez de parler. Le silence après le prix est normal.
> « Le site complet est à [votre prix], avec la mise en ligne et les modifications de départ. »
## S'il trouve cela cher
1. « Par rapport à quoi ? »
2. Rappelez ce qui est compris.
3. Proposez **moins de contenu**, ou un paiement en deux fois.
! Une remise accordée sans contrepartie dit que le premier prix était faux. Échangez-la toujours contre quelque chose : une signature cette semaine, une recommandation, un contenu en moins.` },
      { id: "m5-4", title: "Reconnaître un vrai non", minutes: 4, body: `
Un non clair est une bonne nouvelle : il libère votre temps.
- **« Pas maintenant »** : demandez quand, et planifiez la date.
- **« Je vais réfléchir »** : « Sur quel point précisément ? »
- **« Non merci »** répété : remerciez, notez « Refusé », passez au suivant.
Restez agréable. Un commerçant qui a dit non poliment peut vous recommander à son voisin.`, practice: { text: "Entraînez-vous avec les mises en situation.", href: "/app/formation?vue=situations", label: "M'entraîner" } },
    ],
    quiz: [
      { q: "Première réaction face à « c'est trop cher » ?", choices: ["Baisser le prix", "Demander par rapport à quoi", "Lister toutes les fonctions comprises"], good: 1, why: "Il faut comprendre l'objection avant d'y répondre." },
      { q: "Le commerçant tient à sa page Instagram. Vous…", choices: ["expliquez que les réseaux sont dépassés", "lui proposez de l'arrêter", "montrez que le site la complète"], good: 2, why: "Critiquer son outil, c'est critiquer son choix." },
      { q: "Quand accorder une remise ?", choices: ["En échange d'une contrepartie", "Dès qu'on la demande", "Avant d'annoncer le prix"], good: 0, why: "Sans contrepartie, elle retire de la valeur à votre travail." },
      { q: "« Je vais réfléchir. » Vous répondez…", choices: ["« D'accord, à bientôt »", "« Sur quel point précisément ? »", "« L'offre expire ce soir, pensez-y »"], good: 1, why: "La question fait apparaître la vraie hésitation, sans pression." },
    ],
  },
  {
    id: "m6", title: "Montrer, proposer, signer", about: "Le rendez-vous, le devis, l'accord et l'acompte", icon: "✍️",
    lessons: [
      { id: "m6-1", title: "Conduire un rendez-vous de quinze minutes", minutes: 7, body: `
1. **Deux minutes** : rappelez ce qu'il vous a dit au téléphone.
2. **Cinq minutes** : montrez la démo sur **son** téléphone. Laissez-le faire défiler.
3. **Trois minutes** : « Qu'est-ce que vous changeriez ? »
4. **Trois minutes** : ce qui est compris, le délai, le prix.
5. **Deux minutes** : la décision et la suite.
! « Qu'est-ce que vous changeriez ? » est la meilleure question de la vente. Quelqu'un qui corrige un site s'y projette déjà.` },
      { id: "m6-2", title: "Fixer son prix", minutes: 6, body: `
Additionnez votre temps, vos frais et votre marge, puis comparez avec les offres de votre région. Pensez à ce qu'on oublie : corrections, déplacements, relances, nom de domaine.
## Trois lignes simples
- **La création** : le site, les textes et photos fournis, un nombre de corrections.
- **Le nom de domaine** : à son nom, payé chaque année.
- **Le suivi** : au mois ou à la demande.
Écrivez ce qui n'est **pas** compris. C'est la ligne qui évite les disputes.` },
      { id: "m6-3", title: "Envoyer un devis qui se signe", minutes: 6, body: `
1. Envoyez-le **le jour même**, tant que la démo est fraîche.
2. Reprenez ses mots dans la description.
3. Vérifiez les coordonnées, la TVA et la durée de validité.
4. Indiquez l'acompte et le délai de livraison.
5. Annoncez votre appel : « Je vous appelle mardi pour vos questions. »
Le client peut donner son accord depuis le lien. Pour un montant important, faites aussi signer le document.
! Devis et factures sont inclus à partir de l'offre Pro, et rédigés en euros.`, practice: { text: "Complétez vos coordonnées avant votre premier devis.", href: "/app/entreprise", label: "Mes coordonnées" } },
      { id: "m6-4", title: "Relancer sans insister", minutes: 5, body: `
- **Deux jours après** : « Vous avez pu regarder ? Une question ? »
- **Une semaine après** : apportez du neuf, une correction faite ou une photo ajoutée.
- **Trois semaines après** : « Je ferme votre dossier vendredi, sauf si vous préférez qu'on en reparle. »
Chaque relance apporte une information ou pose une question. « Je me permets de vous relancer » n'apporte rien.
Après trois relances sans réponse, arrêtez et notez une reprise plus lointaine.`, practice: { text: "Planifiez une relance pour chaque devis en attente.", href: "/app/aujourdhui", label: "Voir ma journée" } },
    ],
    quiz: [
      { q: "Sur quel écran montrer la démo ?", choices: ["Le vôtre", "Le téléphone du commerçant", "Une capture imprimée"], good: 1, why: "C'est là que ses clients la verront, et il prend le site en main." },
      { q: "Quelle ligne du devis évite le plus de litiges ?", choices: ["Le slogan", "Ce qui n'est pas compris", "Votre logo"], good: 1, why: "Les limites écrites évitent les demandes sans fin." },
      { q: "Quand envoyer le devis ?", choices: ["Le jour même", "Le mois suivant", "Quand il le réclame"], good: 0, why: "L'envie baisse vite après la démonstration." },
      { q: "Une bonne relance…", choices: ["répète le premier message", "apporte du neuf ou pose une question", "met la pression"], good: 1, why: "Donnez une raison de répondre." },
    ],
  },
  {
    id: "m7", title: "Livrer et mettre en ligne", about: "Contenus, nom de domaine, DNS, e-mails et Google, sans rien casser", icon: "🚀",
    lessons: [
      { id: "m7-1", title: "Récupérer les contenus", minutes: 5, body: `
Demandez tout en une seule fois, avec une date.
- Textes ou points clés, prix et horaires exacts.
- Dix photos nettes, dont il a les droits.
- Raison sociale, adresse, SIRET ou numéro d'entreprise, responsable de la publication.
- L'accès au nom de domaine, s'il en a un.
> « Dès que j'ai ces éléments, votre site est en ligne en [votre délai]. »
S'il tarde, proposez de passer prendre les photos vous-même : c'est souvent plus rapide que trois relances.` },
      { id: "m7-2", title: "Comprendre domaine, DNS et hébergement", minutes: 7, body: `
Pensez à un magasin.
- **Le nom de domaine** est l'enseigne : monrestaurant.fr. Il se loue à l'année.
- **L'hébergement** est le local où se trouve le site. Pour les sites Websolt, il est déjà fourni.
- **Le DNS** est le plan qui dit où se trouve le local.
- **Le https** est la serrure : il se met en place automatiquement.
Mettre un site en ligne, c'est écrire la bonne adresse sur le plan. Le site, lui, ne bouge pas.
! Le domaine doit être enregistré **au nom du client**. S'il est au vôtre, vous serez responsable de son renouvellement, et un désaccord peut le priver de son adresse.` },
      { id: "m7-3", title: "Connecter un domaine sans couper les e-mails", minutes: 7, body: `
1. Faites une **capture de la zone DNS** avant de toucher à quoi que ce soit.
2. Dans Websolt, saisissez le domaine : les lignes à créer s'affichent.
3. Chez le fournisseur, ajoutez uniquement ces lignes.
4. Retirez l'ancien enregistrement A ou CNAME **du même nom**.
5. Ne touchez **jamais** aux lignes MX et TXT, ni aux serveurs de noms.
6. Vérifiez, puis patientez : de quelques minutes à 48 heures.
7. Envoyez un e-mail au client pour vérifier que sa messagerie fonctionne.
! Les lignes MX transportent ses e-mails. Les supprimer, c'est couper sa messagerie.`, practice: { text: "Retrouvez la section « Nom de domaine » d'un client.", href: "/app/clients", label: "Ouvrir mes clients" } },
      { id: "m7-4", title: "La liste avant livraison", minutes: 5, body: `
- Le numéro affiché sonne chez lui.
- Horaires et prix validés **par écrit**.
- Plus aucun texte d'exemple.
- Photos autorisées.
- Mentions légales complètes.
- Essai sur un iPhone, un Android et un ordinateur.
- Adresse testée avec et sans « www ».
- Un message de test envoyé depuis le formulaire.
Remettez ensuite un court message récapitulatif : l'adresse, ce qui est compris, comment vous joindre.` },
      { id: "m7-5", title: "Être trouvé sur Google", minutes: 6, body: `
Une fois en ligne, le site doit être découvert : quelques jours à plusieurs semaines.
1. Créez ou complétez la **fiche d'établissement Google** du commerce, avec lui, et ajoutez l'adresse du site.
2. Utilisez partout le même nom, la même adresse, le même téléphone.
3. Mettez le lien sur Instagram, Facebook et ses cartes.
4. Encouragez les **vrais** clients à laisser un avis.
! N'achetez jamais d'avis et n'en écrivez pas à la place des clients : c'est interdit et cela peut faire suspendre la fiche.` },
    ],
    quiz: [
      { q: "Au nom de qui enregistrer le domaine ?", choices: ["Le vôtre", "Celui du client", "Celui de Websolt"], good: 1, why: "Il doit rester propriétaire de son adresse." },
      { q: "Quelles lignes DNS ne faut-il pas toucher ?", choices: ["MX et TXT", "A et CNAME du site", "Aucune, on peut tout effacer"], good: 0, why: "Elles font fonctionner et protègent les e-mails." },
      { q: "Que faire avant de modifier une zone DNS ?", choices: ["Tout supprimer", "Une capture de l'existant", "Changer les serveurs de noms"], good: 1, why: "Elle permet de revenir en arrière." },
      { q: "Le domaine n'est pas connecté au bout d'une heure. Vous…", choices: ["recommencez tout", "changez de fournisseur", "vérifiez les lignes et patientez"], good: 2, why: "La mise à jour peut prendre jusqu'à 48 heures." },
    ],
  },
  {
    id: "m8", title: "Garder ses clients et grandir", about: "Suivi, recommandation, organisation et travail en équipe", icon: "🌱",
    lessons: [
      { id: "m8-1", title: "Le mois qui suit la livraison", minutes: 5, body: `
- **Une semaine après** : « Vos clients vous en ont parlé ? »
- **Un mois après** : une petite amélioration offerte, comme une nouvelle photo.
- **À chaque saison** : horaires, carte, fermetures.
Un client suivi renouvelle et vous recommande. Un client oublié pense que vous avez disparu.`, practice: { text: "Créez un rappel « nouvelles du site » pour chaque client.", href: "/app/calendrier", label: "Ouvrir le calendrier" } },
      { id: "m8-2", title: "Vendre un suivi honnête", minutes: 5, body: `
Un suivi mensuel se vend bien quand il est **précis**. Écrivez :
- le nombre de modifications comprises ;
- votre délai de réponse ;
- ce qui est facturé à part ;
- comment il s'arrête, et ce que devient le site.
! Les sites sont hébergés par Websolt. Dites-le au client, et prévenez-le avant tout arrêt de votre abonnement.` },
      { id: "m8-3", title: "Demander une recommandation", minutes: 4, body: `
Le bon moment : quand il vous fait un compliment.
> « Ça me fait plaisir. Vous connaissez un commerçant à qui ça rendrait service ? »
Demandez **un nom**, pas « des contacts ». Et demandez l'autorisation de dire que vous venez de sa part.
Avec son accord, montrez son site à vos prochains prospects du même métier : c'est votre meilleur argument.` },
      { id: "m8-4", title: "Travailler à plusieurs", minutes: 5, body: `
- Donnez à chacun **une zone ou un métier**, pour ne jamais appeler deux fois le même commerce.
- Attribuez chaque prospect à une personne.
- Écrivez les notes comme si un collègue devait reprendre le dossier demain.
- Faites un point court chaque semaine : ce qui bloque, ce qui a marché.
Fixez les commissions par écrit avant de commencer, et demandez conseil sur le statut des personnes qui travaillent avec vous.`, practice: { text: "Invitez votre équipe et répartissez les prospects.", href: "/app/equipe", label: "Ouvrir l'équipe" } },
    ],
    quiz: [
      { q: "Quand demander une recommandation ?", choices: ["Avant la livraison", "Après un compliment", "Dans la facture"], good: 1, why: "Il vient de dire pourquoi il est content." },
      { q: "Un suivi mensuel doit préciser…", choices: ["le nombre de modifications comprises", "que tout est illimité", "le nom de l'hébergeur seulement"], good: 0, why: "Sans limite écrite, il devient ingérable." },
      { q: "Comment éviter d'appeler deux fois le même commerce ?", choices: ["En appelant plus vite", "En répartissant zones et prospects", "En supprimant les fiches"], good: 1, why: "Une personne par prospect, une zone par personne." },
      { q: "Pourquoi recontacter un client un mois après ?", choices: ["Pour vérifier et entretenir la relation", "Pour augmenter le prix", "Ce n'est pas utile"], good: 0, why: "Un client suivi reste et recommande." },
    ],
  },
];
