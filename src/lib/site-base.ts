import "server-only";
import { headers } from "next/headers";
import type { PublishedSite } from "./types";

/** Début des adresses d'un site : vide sur son nom de domaine, « /s/adresse » sur la plateforme. */
export async function siteBase(site: Pick<PublishedSite, "slug" | "domain">): Promise<string> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(":")[0].replace(/^www\./, "").toLowerCase();
  return site.domain && host === site.domain ? "" : `/s/${site.slug}`;
}
