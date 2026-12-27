import { randomBytes } from "node:crypto";
import { type NextRequest } from "next/server";
import { z } from "zod";
import { assertSiteOpen } from "@/lib/billing/server";
import { errorText } from "@/lib/errors";
import { crawlIO } from "@/lib/providers/site-crawl";
import { allow } from "@/lib/rate-limit";
import { getRepo } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";

export const maxDuration = 60;

const Input = z.object({ siteId: z.string().regex(/^[0-9a-f-]{36}$/), urls: z.array(z.string().regex(/^https:\/\/[^\s"'<>]+$/).max(500)).min(1).max(12) });
const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Nature réelle d'une image, d'après ses premiers octets (jamais d'après son nom). */
function kindOf(bytes: Uint8Array): "jpg" | "png" | "webp" | null {
  const magic = [...bytes.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return magic.startsWith("ffd8ff") ? "jpg" : magic.startsWith("89504e47") ? "png" : magic.startsWith("52494646") && magic.slice(16, 24) === "57454250" ? "webp" : null;
}

/**
 * Copie dans l'espace de l'utilisateur les photos retenues lors de l'import d'un site : le nouveau site ne dépend
 * plus de l'ancien pour ses images. Chaque adresse est vérifiée (site public uniquement), chaque fichier contrôlé
 * (vraie image JPEG, PNG ou WebP, 6 Mo au plus). Une photo illisible est simplement laissée de côté.
 */
export async function POST(request: NextRequest) {
  const { session, repo } = await getRepo();
  if (session.demo) return Response.json({ error: "L'import de photos est réservé aux comptes." }, { status: 403 });
  const parsed = Input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Requête invalide." }, { status: 400 });
  const { siteId, urls } = parsed.data;
  const site = await repo.getSite(siteId);
  if (!site) return Response.json({ error: "Site introuvable." }, { status: 404 });
  try {
    await assertSiteOpen(repo, session, site);
  } catch (e) {
    return Response.json({ error: errorText(e) }, { status: 403 });
  }
  if (!(await allow("importPhotos", session.ownerId))) return Response.json({ error: "Trop d'imports de photos en peu de temps. Réessayez dans une heure." }, { status: 429 });
  // Espace sans stockage (serveur local) : les photos restent à leur adresse d'origine.
  if (session.backend !== "supabase") return Response.json({ photos: urls.map((from) => ({ from, url: from })), failed: 0 });

  const io = crawlIO();
  const db = await supabaseServer();
  const copy = async (from: string) => {
    const bytes = await io.bytes(from, 6 * 1024 * 1024);
    const ext = bytes && kindOf(bytes);
    if (!bytes || !ext) return null;
    const path = `${session.ownerId}/${siteId}/${randomBytes(8).toString("hex")}.${ext}`;
    const up = await db.storage.from("site-photos").upload(path, bytes, { contentType: MIME[ext], cacheControl: "31536000", upsert: false });
    return up.error ? null : { from, url: db.storage.from("site-photos").getPublicUrl(path).data.publicUrl };
  };
  const photos: { from: string; url: string }[] = [];
  // Quatre à la fois : rapide sans charger le site d'origine.
  for (let i = 0; i < urls.length; i += 4) for (const r of await Promise.all(urls.slice(i, i + 4).map((u) => copy(u).catch(() => null)))) if (r) photos.push(r);
  return Response.json({ photos, failed: urls.length - photos.length });
}
