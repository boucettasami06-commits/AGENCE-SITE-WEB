import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/app/", "/api/", "/demo", "/connexion", "/rejoindre/"] }],
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
