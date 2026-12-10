/** Adresse publique de la plateforme (sans barre finale). */
export function appUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost:3000";
  const url = /^https?:\/\//.test(raw) ? raw : `${raw.startsWith("localhost") ? "http" : "https"}://${raw}`;
  return url.replace(/\/+$/, "");
}
