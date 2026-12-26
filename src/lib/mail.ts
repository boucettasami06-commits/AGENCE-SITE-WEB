import "server-only";
import { userError } from "./errors";

/**
 * Envoi d'e-mails depuis l'outil (devis, factures). Le service utilisé est Resend, par son interface HTTP.
 * Deux réglages côté serveur l'activent :
 *   RESEND_API_KEY  la clé du compte d'envoi
 *   MAIL_FROM       l'adresse d'expédition, sur un nom de domaine vérifié auprès du service (ex. devis@votre-domaine.fr)
 * Le message porte le nom de l'entreprise et les réponses du client arrivent à l'adresse e-mail de l'entreprise.
 * Sans ces réglages, l'envoi se fait depuis la messagerie de l'utilisateur (lien « mailto: »).
 */
const KEY = process.env.RESEND_API_KEY ?? "";
const FROM = (process.env.MAIL_FROM ?? "").trim();
/** Adresse du service d'envoi (celle de Resend par défaut ; utile pour un relais compatible ou pour les essais). */
const API = process.env.MAIL_API_URL || "https://api.resend.com/emails";

export const mailEnabled = () => Boolean(KEY && /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(FROM));

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Nom affiché de l'expéditeur : jamais de caractère qui casserait l'en-tête. */
const display = (s: string) => s.replace(/["<>\r\n,;]/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);

export interface OutgoingMail {
  to: string;
  subject: string;
  /** Paragraphes du message, en texte simple. */
  paragraphs: string[];
  /** Bouton principal (lien vers le document). */
  button?: { label: string; url: string };
  fromName: string;
  replyTo?: string;
}

export async function sendMail(m: OutgoingMail): Promise<void> {
  if (!mailEnabled()) throw userError("L'envoi d'e-mails n'est pas configuré sur ce serveur.");
  const text = [...m.paragraphs, ...(m.button ? [`${m.button.label} : ${m.button.url}`] : [])].join("\n\n");
  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#fafaf9;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#16181d">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<div style="background:#ffffff;border-radius:12px;border:1px solid #e8e8e6;padding:28px 26px;line-height:1.55;font-size:16px">
<p style="margin:0 0 18px;font-size:18px;font-weight:700">${esc(m.fromName)}</p>
${m.paragraphs.map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("\n")}
${m.button ? `<p style="margin:22px 0 6px"><a href="${esc(m.button.url)}" style="display:inline-block;background:#2a63d6;color:#ffffff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:8px">${esc(m.button.label)}</a></p>
<p style="margin:10px 0 0;font-size:13px;color:#686c76">Si le bouton ne fonctionne pas, copiez ce lien : ${esc(m.button.url)}</p>` : ""}
</div></div></body></html>`;
  const res = await fetch(API, {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${display(m.fromName) || "Devis"} <${FROM}>`,
      to: [m.to],
      subject: m.subject.slice(0, 200),
      text,
      html,
      ...(m.replyTo && { reply_to: m.replyTo }),
    }),
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) {
    console.warn(`[mail] ${res.status} ${(await res.text()).slice(0, 300)}`);
    throw userError("Le message n'a pas pu être envoyé. Réessayez dans un instant, ou utilisez « Copier le lien ».");
  }
}
