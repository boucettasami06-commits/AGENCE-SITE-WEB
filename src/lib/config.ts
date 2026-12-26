import "server-only";

/** Drapeaux de configuration, lus uniquement côté serveur. */
export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  businessProvider: (process.env.BUSINESS_PROVIDER ?? "").toLowerCase(),
  googlePlacesKey: process.env.GOOGLE_PLACES_API_KEY ?? "",
  /** Adresse e-mail de contact de l'équipe Websolt (bouton « Contacter notre équipe »). */
  contactEmail: (process.env.CONTACT_EMAIL ?? "").trim(),
  anthropicKey: process.env.ANTHROPIC_API_KEY ?? "",
  demoAccountSecret: process.env.DEMO_ACCOUNT_SECRET ?? "",
};

export const supabaseEnabled = () => Boolean(config.supabaseUrl && config.supabaseKey);
/**
 * Google Places (payant) : éteint, même si une clé existe. Les fiches n'utilisent que des sources gratuites.
 * Pour l'activer un jour : GOOGLE_PLACES_API_KEY et GOOGLE_PLACES_ENABLED=1.
 */
export const googlePhoneEnabled = () => Boolean(config.googlePlacesKey) && process.env.GOOGLE_PLACES_ENABLED === "1";
/** Recherches Google de numéros permises par compte et par mois (pour maîtriser la facture). */
export const GOOGLE_PHONE_MONTHLY_CAP = Number(process.env.GOOGLE_PHONE_MONTHLY_CAP ?? 300) || 300;

export const realProviderEnabled = () =>
  config.businessProvider === "google" && Boolean(config.googlePlacesKey);
export const aiEnabled = () => Boolean(config.anthropicKey);
/** Conceptions par l'IA autorisées par compte et par mois (modifications comprises). */
export const aiMonthlyQuota = () => {
  const n = Number(process.env.AI_MONTHLY_QUOTA);
  return Number.isInteger(n) && n >= 0 ? n : 20;
};
