import "server-only";
import type { SiteContent } from "../types";

/**
 * Aperçu non exploitable d'un site verrouillé (compte sans abonnement) : la mise en page et les couleurs
 * du site généré sont conservées, mais chaque texte est remplacé par un faux texte de même longueur
 * et chaque photo par une miniature de quelques pixels. Rien de ce qui est envoyé au navigateur
 * ne permet de reconstituer le site ; l'écran l'affiche en plus flouté.
 */

const FILLER = "loremipsumdolorsitametconsecteturadipiscingelitseddoeiusmodtemporincididunt";
/** Champs toujours textuels, même en un seul mot (nom, téléphone, e-mail…). */
const TEXT_KEYS = new Set([
  "businessName", "activity", "title", "intro", "ctaLabel", "name", "text", "description", "phone", "email",
  "address", "postalCode", "city", "price", "label", "kicker", "tagline", "note", "caption", "alt", "subtitle",
  "question", "answer", "role", "quote", "author", "concept",
]);
const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='3'%3E%3Crect width='4' height='3' fill='%23888'/%3E%3C/svg%3E";
const PEXELS = /^https:\/\/images\.pexels\.com\/photos\/\d+\/[^?\s]+/;
const LOCAL_IMAGE = /^\/[\w\-/.%]+\.(?:jpe?g|png|webp|avif)$/i;

function scramble(s: string): string {
  let k = 0;
  return s.replace(/[\p{L}\p{N}]/gu, (ch) => {
    if (/\p{N}/u.test(ch)) return "0";
    const f = FILLER[k++ % FILLER.length];
    return ch === ch.toUpperCase() && ch !== ch.toLowerCase() ? f.toUpperCase() : f;
  });
}

/** Photo réduite à 32 px de large : assez pour l'ambiance de l'aperçu, inutilisable en l'état. */
function tinyImage(src: string): string {
  const pexels = src.match(PEXELS);
  if (pexels || LOCAL_IMAGE.test(src)) return `/_next/image?url=${encodeURIComponent(pexels ? pexels[0] : src)}&w=32&q=75`;
  return PLACEHOLDER;
}

const looksLikeImage = (s: string) => PEXELS.test(s) || LOCAL_IMAGE.test(s) || /^https?:\/\/\S+$/.test(s) || s.startsWith("data:image/");

function walk(value: unknown, key: string): unknown {
  if (typeof value === "string") {
    if (!value) return value;
    if (looksLikeImage(value)) return tinyImage(value);
    if (TEXT_KEYS.has(key) || /\s/.test(value)) return scramble(value);
    return value; // identifiants de mise en page (police, variante, mode…)
  }
  if (Array.isArray(value)) return value.map((v) => walk(v, key));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, walk(v, k)]));
  }
  return value;
}

/** Contenu d'aperçu : null pour un site conçu en HTML libre (seule une image d'ambiance est montrée). */
export function redactContent(content: SiteContent): SiteContent | null {
  if (content.html) return null;
  const { html: _html, qa: _qa, concept: _concept, ...rest } = content;
  void _html; void _qa; void _concept;
  return { ...(walk(rest, "") as SiteContent), preview: true };
}
