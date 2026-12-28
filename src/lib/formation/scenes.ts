import type { Scene } from "./types";

/** Mises en situation à choix : un prospect fictif parle, on choisit sa réponse. 2 = bonne, 1 = passable, 0 = à éviter. */
export const SCENES: Scene[] = [
  { id: "s1", title: "Le barbier qui a déjà sa réservation en ligne", who: "Karim, trois fauteuils, pressé entre deux clients", steps: [
    { says: "J'ai déjà ma page de réservation, mes clients l'utilisent. Pourquoi je paierais un site en plus ?", choices: [
      { text: "Votre plateforme prend une commission, vous devriez la quitter.", points: 0, note: "Vous critiquez son choix, sans savoir ce qu'il paie." },
      { text: "Gardez-la, elle marche. Le site s'adresse à ceux qui ne vous connaissent pas encore, et il renvoie vers votre réservation.", points: 2, note: "Vous respectez son outil et vous montrez le complément." },
      { text: "Parce qu'aujourd'hui, tout le monde a un site.", points: 1, note: "Vrai ou non, cela ne dit pas ce qu'il y gagne." }] },
    { says: "Mouais. Et ça me rapporte quoi, concrètement ?", choices: [
      { text: "Au moins dix nouveaux clients par mois.", points: 0, note: "Une promesse que vous ne pouvez pas tenir." },
      { text: "Je ne peux pas vous promettre un chiffre. Par contre, comment vos nouveaux clients vous trouvent-ils aujourd'hui ?", points: 2, note: "Honnête, et vous reprenez la conversation avec une question." },
      { text: "Une meilleure image.", points: 1, note: "Juste, mais vague. Reliez-le à sa situation." }] },
    { says: "Par le bouche-à-oreille, surtout. Bon, j'ai un client qui arrive.", choices: [
      { text: "Je vous rappelle un de ces jours.", points: 0, note: "Sans date, l'échange est perdu." },
      { text: "Je vous envoie de la documentation.", points: 1, note: "Il ne la lira sans doute pas. Il vous faut un rendez-vous." },
      { text: "J'ai préparé votre page. Je vous la montre en dix minutes : jeudi 10 h ou vendredi 14 h ?", points: 2, note: "Court, concret, deux créneaux." }] } ] },
  { id: "s2", title: "La restauratrice qui trouve ça trop cher", who: "Sofia, bistrot de quartier, a aimé la démo", steps: [
    { says: "C'est joli, mais c'est trop cher pour moi.", choices: [
      { text: "Je peux vous faire moins 30 %.", points: 0, note: "Vous dites que votre premier prix était faux." },
      { text: "Je comprends. Trop cher par rapport à quoi ?", points: 2, note: "Vous cherchez la vraie raison." },
      { text: "La qualité a un prix.", points: 0, note: "Elle peut le prendre comme un reproche." }] },
    { says: "Un cousin peut me le faire pour presque rien.", choices: [
      { text: "Il va mal le faire.", points: 0, note: "Vous attaquez quelqu'un de sa famille." },
      { text: "Très bien ! Il s'occupera aussi du domaine, des mises à jour et de la carte quand elle change ?", points: 2, note: "Vous montrez ce que contient votre prix, sans critiquer." },
      { text: "D'accord, bonne chance alors.", points: 1, note: "Poli, mais vous abandonnez trop tôt." }] },
    { says: "C'est vrai que la carte change souvent… Mais je ne peux pas tout payer d'un coup.", choices: [
      { text: "On peut commencer par une version plus simple, ou régler en deux fois. Qu'est-ce qui vous arrange ?", points: 2, note: "Vous adaptez le contenu ou le paiement, pas la valeur." },
      { text: "Je vous enlève la moitié si vous signez ce soir.", points: 0, note: "Pression et remise : la confiance disparaît." },
      { text: "Rappelez-moi quand vous pourrez.", points: 1, note: "Fixez plutôt vous-même une date." }] } ] },
  { id: "s3", title: "L'artisan méfiant", who: "Bernard, plombier, a déjà été déçu par une agence", steps: [
    { says: "Les agences, j'ai donné. J'ai payé, et je n'ai jamais rien vu.", choices: [
      { text: "Nous, on est différents.", points: 1, note: "Tout le monde le dit. Montrez-le." },
      { text: "Je comprends que vous soyez prudent. Qu'est-ce qui s'était mal passé ?", points: 2, note: "Vous l'écoutez : ses réponses vous diront comment le rassurer." },
      { text: "C'est de votre faute, il fallait un contrat.", points: 0, note: "Conversation terminée." }] },
    { says: "Ils ont disparu après l'acompte. Et mon nom de domaine était à leur nom.", choices: [
      { text: "Avec moi, le domaine est à votre nom, et vous voyez le site avant de payer quoi que ce soit.", points: 2, note: "Deux garanties précises, qui répondent à ses deux problèmes." },
      { text: "Ça n'arrivera pas, promis.", points: 1, note: "Une promesse sans preuve ne suffit pas à quelqu'un de déçu." },
      { text: "On verra le domaine plus tard.", points: 0, note: "C'est justement ce qui l'inquiète." }] },
    { says: "Et si je ne suis pas content ?", choices: [
      { text: "Vous serez content.", points: 0, note: "Vous évitez la question." },
      { text: "Le devis indique les corrections comprises et ce qui se passe si on s'arrête. On le lit ensemble ?", points: 2, note: "Vous répondez par écrit, et vous avancez vers le devis." },
      { text: "On s'arrangera.", points: 1, note: "Gentil, mais flou." }] } ] },
  { id: "s4", title: "L'institut qui veut réfléchir", who: "Camille, institut de beauté, devis envoyé il y a trois jours", steps: [
    { says: "J'ai vu votre devis. Je vais réfléchir.", choices: [
      { text: "Pas de souci, prenez votre temps.", points: 1, note: "Agréable, mais vous ne savez pas ce qui bloque." },
      { text: "Bien sûr. Il y a un point précis qui vous fait hésiter ?", points: 2, note: "La vraie hésitation peut sortir." },
      { text: "Le prix augmente demain.", points: 0, note: "Une fausse urgence se voit et se paie." }] },
    { says: "J'ai peur de ne pas avoir le temps de m'en occuper.", choices: [
      { text: "Je m'occupe des textes et de la mise en ligne. Il me faut vos photos et vingt minutes pour valider.", points: 2, note: "Précis, et l'effort demandé est petit." },
      { text: "C'est très rapide, vous verrez.", points: 1, note: "Dites combien de temps, et pour quoi faire." },
      { text: "Tout le monde manque de temps.", points: 0, note: "Vous minimisez son problème." }] },
    { says: "D'accord. Et ensuite, on fait comment ?", choices: [
      { text: "Je vous laisse me rappeler.", points: 0, note: "Elle est prête : ne lui rendez pas le travail." },
      { text: "Vous validez le devis depuis le lien, et je passe mardi pour les photos. 9 h vous va ?", points: 2, note: "Une action, une date." },
      { text: "Je vous renvoie un e-mail récapitulatif.", points: 1, note: "Utile, mais après avoir fixé la suite." }] } ] },
  { id: "s5", title: "Le prospect froid", who: "Gérard, garagiste, répond par oui ou par non", steps: [
    { says: "Ouais ?", choices: [
      { text: "Bonjour, je représente une agence spécialisée dans la transformation numérique des PME.", points: 0, note: "Il a déjà décroché de la conversation. Aucun mot ne le concerne." },
      { text: "Bonjour Gérard, ici Léa. J'ai voulu savoir si vous faisiez les boîtes automatiques, et je n'ai pas trouvé l'info. Vous les faites ?", points: 2, note: "Une vraie question sur son métier : il peut répondre sans effort." },
      { text: "Bonjour, je ne vous dérange pas ?", points: 0, note: "Il répondra « si »." }] },
    { says: "On les fait, oui.", choices: [
      { text: "Et on vous appelle souvent juste pour savoir ce que vous faites ou pas ?", points: 2, note: "Vous restez sur son quotidien, et la question ouvre un problème réel." },
      { text: "Super ! Alors il vous faut un site.", points: 0, note: "Conclusion trop rapide : il n'a encore rien dit." },
      { text: "D'accord. Vous avez combien d'employés ?", points: 1, note: "Une question, mais elle ne mène nulle part." }] },
    { says: "Ça arrive. Et alors ?", choices: [
      { text: "Alors j'ai préparé une page à votre nom avec vos prestations. Cinq minutes au garage, demain 8 h ou jeudi 17 h ?", points: 2, note: "Direct, comme lui, avec deux créneaux." },
      { text: "Je pourrais vous expliquer longuement tous les avantages d'un site.", points: 0, note: "Il vient de vous demander d'aller droit au but." },
      { text: "Je vous envoie une brochure ?", points: 1, note: "Il ne l'ouvrira pas. Allez jusqu'au rendez-vous." }] } ] },
  { id: "s6", title: "Le prix, tout de suite", who: "Élodie, traiteur, va droit au but", steps: [
    { says: "Oui, bon, c'est combien ?", choices: [
      { text: "On verra ça plus tard.", points: 0, note: "Elle a l'impression que vous cachez quelque chose." },
      { text: "Un site comme le vôtre est à partir de [votre prix], mise en ligne comprise. Pour être précise, j'ai une question : on vous demande surtout des devis ou des commandes ?", points: 2, note: "Une réponse franche, puis une question qui rouvre la discussion." },
      { text: "C'est vraiment très abordable.", points: 1, note: "Vous évitez le chiffre, et elle le remarque." }] },
    { says: "Des devis. Mais je trouve ça déjà cher.", choices: [
      { text: "Une demande de devis, chez vous, ça représente quel montant en moyenne ?", points: 2, note: "Elle compare maintenant avec son propre chiffre d'affaires, sans promesse de votre part." },
      { text: "Je peux descendre un peu.", points: 0, note: "Vous baissez avant même qu'elle ait vu quelque chose." },
      { text: "La concurrence est plus chère.", points: 1, note: "Peut-être, mais cela ne dit rien de son besoin." }] },
    { says: "Un mariage, c'est vite deux mille euros.", choices: [
      { text: "Donc il vous suffit d'un mariage, c'est garanti.", points: 0, note: "Rien n'est garanti. Vous perdez votre crédibilité." },
      { text: "Je comprends mieux. Je vous montre comment vos menus et la demande de devis se présenteraient ? Mercredi 10 h ou vendredi 15 h ?", points: 2, note: "Aucune promesse : vous montrez, et vous fixez une date." },
      { text: "Alors le prix n'est plus un problème.", points: 1, note: "Un peu victorieux. Laissez-la arriver seule à cette conclusion." }] } ] },
  { id: "s7", title: "Celui qui a déjà un site", who: "Laurent, hôtel de douze chambres, site refait en 2021", steps: [
    { says: "On a déjà un site, merci.", choices: [
      { text: "Je l'ai vu, il est dépassé.", points: 0, note: "Il l'a peut-être choisi lui-même." },
      { text: "Je l'ai regardé, les photos sont belles. Il vous amène des réservations directes ?", points: 2, note: "Un compliment vrai, puis la question qui compte pour un hôtelier." },
      { text: "Vous avez de la chance.", points: 1, note: "Aimable, mais la conversation s'arrête là." }] },
    { says: "Pas tellement. Les gens passent par les plateformes.", choices: [
      { text: "Quittez les plateformes, vous économiserez les commissions.", points: 0, note: "Elles remplissent son hôtel. Le conseil serait risqué." },
      { text: "C'est le problème de tous les hôtels.", points: 1, note: "Vous banalisez. Cherchez ce qui bloque chez lui." },
      { text: "Sur mon téléphone, je n'ai pas trouvé le bouton pour réserver. C'est voulu ?", points: 2, note: "Un constat précis, qu'il peut vérifier pendant l'appel." }] },
    { says: "Ah bon ? Attendez… effectivement, il est tout en bas.", choices: [
      { text: "Je peux vous montrer une autre présentation de votre page, avec ce bouton en haut. Dix minutes mardi à 11 h, après les départs ?", points: 2, note: "La suite répond exactement au constat, à une heure adaptée." },
      { text: "Vous voyez, il faut tout refaire.", points: 0, note: "Une conclusion démesurée par rapport au problème." },
      { text: "Pensez à le remonter.", points: 1, note: "Un bon conseil, mais vous vous arrêtez avant la proposition." }] } ] },
  { id: "s8", title: "Celle qui accepte vite", who: "Aïcha, fleuriste, enthousiaste dès la première minute", steps: [
    { says: "Oh oui, un site, j'en rêve ! On fait comment ?", choices: [
      { text: "Je vous explique d'abord tous les avantages.", points: 0, note: "Elle a dit oui. Chaque argument de plus est un risque." },
      { text: "Avec plaisir ! Qu'est-ce que vous aimeriez qu'on y voie en premier ?", points: 2, note: "Vous profitez de l'élan pour préparer une bonne maquette." },
      { text: "Signez, et je commence.", points: 0, note: "Elle n'a rien vu et ne connaît pas le prix." }] },
    { says: "Mes bouquets de mariée. Je peux vous envoyer cinquante photos !", choices: [
      { text: "Les dix plus belles suffisent. Vous me les envoyez ce soir ?", points: 2, note: "Une petite tâche, une échéance proche." },
      { text: "Envoyez tout, je trierai.", points: 1, note: "Généreux, mais vous prenez son travail et les photos arriveront tard." },
      { text: "Pas besoin, j'en ai déjà.", points: 0, note: "Ses créations sont justement ce qui compte." }] },
    { says: "Parfait. Et ça coûte combien, au fait ?", choices: [
      { text: "Ne vous inquiétez pas pour ça.", points: 0, note: "C'est exactement ce qui inquiète." },
      { text: "[Votre prix], mise en ligne comprise. Je vous montre la page jeudi à 14 h, et vous décidez après l'avoir vue.", points: 2, note: "Un prix clair, une date, et la liberté de décider." },
      { text: "Je vous dirai ça avec le devis.", points: 1, note: "Acceptable, mais un ordre de grandeur évite une mauvaise surprise." }] } ] },
  { id: "s9", title: "Un refus à respecter", who: "Michel, menuisier, part à la retraite dans six mois", steps: [
    { says: "Un site ? Je ferme en juin, je prends ma retraite.", choices: [
      { text: "Six mois, ça laisse le temps d'en profiter !", points: 0, note: "Vous vendez quelque chose dont il n'a pas besoin." },
      { text: "Félicitations ! Quelqu'un reprend l'atelier ?", points: 2, note: "Humain, et la question peut ouvrir une autre piste." },
      { text: "Ah, dommage. Au revoir.", points: 1, note: "Correct, mais un peu sec." }] },
    { says: "Non, mon fils fait autre chose. Donc non merci.", choices: [
      { text: "Et si vous proposiez un site à votre fils ?", points: 0, note: "Il a dit non. Vous insistez." },
      { text: "Je comprends tout à fait. Je le note, vous ne serez pas rappelé.", points: 2, note: "Le refus est clair : vous le respectez et vous le dites." },
      { text: "Je vous rappelle en juin, au cas où ?", points: 0, note: "Vous n'avez aucune raison de le rappeler." }] },
    { says: "C'est gentil. Vous savez, mon voisin électricien cherchait quelqu'un.", choices: [
      { text: "Merci beaucoup ! Je peux lui dire que j'appelle de votre part ?", points: 2, note: "Une recommandation obtenue grâce à un refus bien accepté." },
      { text: "Donnez-moi aussi d'autres noms.", points: 0, note: "Il vous rend service : ne transformez pas cela en collecte." },
      { text: "Je regarderai.", points: 1, note: "Vous passez à côté de son autorisation." }] } ] },
];
