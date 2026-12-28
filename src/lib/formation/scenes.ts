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
];
