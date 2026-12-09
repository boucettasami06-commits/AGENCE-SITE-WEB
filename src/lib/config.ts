import "server-only";

/** Drapeaux de configuration, lus uniquement côté serveur. */
export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  businessProvider: (process.env.BUSINESS_PROVIDER ?? "").toLowerCase(),
  googlePlacesKey: process.env.GOOGLE_PLACES_API_KEY ?? "",
  anthropicKey: process.env.ANTHROPIC_API_KEY ?? "",
  demoAccountSecret: process.env.DEMO_ACCOUNT_SECRET ?? "",
};

export const supabaseEnabled = () => Boolean(config.supabaseUrl && config.supabaseKey);
export const realProviderEnabled = () =>
  config.businessProvider === "google" && Boolean(config.googlePlacesKey);
export const aiEnabled = () => Boolean(config.anthropicKey);
