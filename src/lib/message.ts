import type { Prospect } from "./types";

/** Message de prospection de départ, entièrement modifiable par l'utilisateur. */
export function defaultMessage(p: Pick<Prospect, "name" | "website" | "city">, link: string | null) {
  const lien = link ?? "[lien de la démo — publiez-la d'abord]";
  const accroche = p.website
    ? `En regardant votre présence en ligne, je me suis dit que votre site actuel méritait un coup de neuf, surtout sur mobile.`
    : `En cherchant ${p.name} en ligne, je n'ai pas trouvé de site internet à votre nom.`;
  return `Bonjour,

${accroche} J'ai donc préparé, sans engagement, une maquette de site vitrine pour ${p.name} :

${lien}

Elle s'affiche sur téléphone comme sur ordinateur. Les textes, photos et horaires sont modifiables : je peux l'ajuster avec vous en quelques minutes.

Seriez-vous disponible cette semaine pour un court appel ?

Bien cordialement,
[Votre prénom] — [votre téléphone]`;
}
