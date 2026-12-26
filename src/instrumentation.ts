import type { Instrumentation } from "next";

/**
 * Toute erreur du serveur (page, action, route) est inscrite au journal des pannes, en plus des journaux de l'hébergeur.
 * Les messages destinés à l'utilisateur (« msg:… ») et les redirections ne sont pas des pannes.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  const digest = typeof err === "object" && err !== null && "digest" in err ? String((err as { digest?: unknown }).digest ?? "") : "";
  if (digest.startsWith("msg:") || digest.startsWith("NEXT_")) return;
  const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  const { logAppError } = await import("./lib/error-log");
  await logAppError("serveur", context.routePath || request.path, message, digest || null);
};
