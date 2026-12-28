import type { Question } from "./types";
import { Q } from "./questions";

/** Cas pratiques de l'examen final. Lus par le serveur seulement : ils n'apparaissent dans aucun quiz. */
export const CAS: Question[] = [
  Q("Un fleuriste vous dit : « Je n'ai pas besoin de site, mais on m'appelle vingt fois par jour pour la livraison. » Votre meilleure réplique ?", ["« Et si la réponse était écrite quelque part, vous feriez quoi de ce temps ? »", "« Justement, un site règle tout. »", "« Vous devriez embaucher quelqu'un. »"], "Il vient d'énoncer le problème : aidez-le à en mesurer le coût."),
  Q("La maquette plaît. La gérante dit : « Mon mari s'occupe de l'argent. » Que faites-vous ?", ["Vous proposez de la montrer à deux, à une date précise", "Vous lui laissez le devis et vous attendez", "Vous baissez le prix pour qu'elle décide seule"], "La personne qui décide doit voir la maquette, pas seulement le montant."),
  Q("Un garagiste a un site de 2014, illisible sur téléphone. Comment ouvrir la conversation ?", ["« J'ai voulu prendre rendez-vous depuis mon téléphone et je n'ai pas réussi à lire la page. »", "« Votre site est dépassé. »", "« Je peux refaire votre site pour pas cher. »"], "Un fait vécu, sans jugement, qu'il peut vérifier lui-même."),
  Q("Un restaurateur décroche à 12 h 45, la salle est bruyante. Vous…", ["proposez de rappeler à 15 h 30 et raccrochez", "accélérez votre présentation", "demandez deux minutes quand même"], "Respecter son service est votre premier argument."),
  Q("Le client veut son site demain, mais n'a envoyé ni textes ni photos. Vous…", ["donnez un délai qui démarre à la réception des contenus", "promettez demain", "publiez avec les textes d'exemple"], "Le délai dépend de lui : écrivez-le."),
  Q("Un prospect accepte à condition que vous garantissiez dix clients par mois. Vous…", ["refusez la garantie et dites ce que vous pouvez livrer", "acceptez, le résultat viendra", "proposez cinq clients"], "Une promesse impossible à tenir finit en litige."),
  Q("Deux prospecteurs de votre équipe ont appelé le même commerce. Quelle règle met-on en place ?", ["Une personne attribuée par prospect", "Le premier qui signe gagne", "Chacun appelle deux fois"], "L'attribution évite les doublons et l'image désordonnée."),
  Q("Avant de connecter le domaine d'un client qui utilise sa messagerie, vous…", ["copiez la zone DNS et laissez MX et TXT intacts", "remplacez les serveurs de noms", "supprimez les lignes inconnues"], "Le site et la messagerie partagent la même zone."),
  Q("Un client satisfait vous propose d'écrire vous-même son avis Google. Vous…", ["lui envoyez le lien pour qu'il l'écrive", "l'écrivez, puisqu'il est d'accord", "l'écrivez et le lui faites relire"], "Un avis doit venir de la personne qui a vécu l'expérience."),
  Q("Après trois relances polies sans réponse, vous…", ["annoncez que vous arrêtez et notez une reprise lointaine", "passez chez lui tous les matins", "écrivez depuis une autre adresse"], "Vous partez proprement, et la porte reste ouverte."),
];
