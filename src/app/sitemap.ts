import type { MetadataRoute } from "next";
import { supabaseEnabled } from "@/lib/config";
import { appUrl } from "@/lib/site-url";
import { supabasePublic } from "@/lib/supabase/server";

export const revalidate = 3600;

/** Plan du site : la page d'accueil, la galerie de modèles et les sites de clients en ligne sans nom de domaine propre. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const pages: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/modeles`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.7 },
  ];
  if (!supabaseEnabled()) return pages;
  const { data } = await supabasePublic().rpc("live_site_slugs");
  for (const r of (data ?? []) as { slug: string; published_at: string }[]) {
    pages.push({ url: `${base}/s/${r.slug}`, lastModified: r.published_at, changeFrequency: "monthly", priority: 0.6 });
  }
  return pages;
}
