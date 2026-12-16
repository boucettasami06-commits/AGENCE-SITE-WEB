/**
 * Messages d'erreur destinés à l'utilisateur.
 *
 * En production, le texte d'une erreur levée côté serveur n'est pas transmis au navigateur (il est remplacé par un
 * message technique). Seule l'empreinte (« digest ») de l'erreur traverse : on y range donc le message à afficher.
 *   - côté serveur : `throw userError("Adresse e-mail invalide.")`
 *   - côté écran :   `errorText(e, "Enregistrement impossible.")`
 */
const MARK = "msg:";

export function userError(message: string): Error {
  return Object.assign(new Error(message), { digest: MARK + message });
}

/** Le message à afficher pour une erreur reçue d'une action : celui prévu pour l'utilisateur, sinon le texte de secours. */
export function errorText(e: unknown, fallback = "Une erreur est survenue. Réessayez dans un instant."): string {
  const digest = (e as { digest?: unknown } | null)?.digest;
  if (typeof digest === "string" && digest.startsWith(MARK)) return digest.slice(MARK.length);
  const message = e instanceof Error ? e.message : "";
  // Un message technique (erreur réduite, rendu serveur) n'est jamais montré tel quel.
  if (!message || /minified react error|server components render|digest property|an error occurred|failed to fetch|unexpected response/i.test(message)) return fallback;
  return message;
}
