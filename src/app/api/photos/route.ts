import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getRepo } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/webp": "webp", "image/png": "png" };
const MAX_PER_SITE = 12;

/**
 * Ajoute une photo du commerce à un site. L'image est déjà réduite par le navigateur avant l'envoi ;
 * elle est rangée dans le dossier de l'utilisateur, et la réponse donne son adresse publique.
 */
export async function POST(request: NextRequest) {
  const { session, repo } = await getRepo();
  if (session.backend !== "supabase") return NextResponse.json({ error: "L'ajout de photos n'est pas disponible dans cet espace." }, { status: 501 });
  // Les espaces de démonstration sont ouverts à tous : pas de fichiers envoyés depuis ceux-ci.
  if (session.demo && process.env.ALLOW_DEMO_UPLOADS !== "1") {
    return NextResponse.json({ error: "L'ajout de photos est réservé aux comptes : créez le vôtre pour utiliser les photos de vos commerces." }, { status: 403 });
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  const siteId = String(form?.get("siteId") ?? "");
  if (!(file instanceof File) || !/^[0-9a-f-]{36}$/.test(siteId)) return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Format non pris en charge : utilisez une image JPEG, PNG ou WebP." }, { status: 415 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Image trop lourde (4 Mo au plus)." }, { status: 413 });
  const site = await repo.getSite(siteId);
  if (!site) return NextResponse.json({ error: "Site introuvable." }, { status: 404 });
  if ((site.content.photos.own?.length ?? 0) >= MAX_PER_SITE) return NextResponse.json({ error: `${MAX_PER_SITE} photos au plus par site : retirez-en une pour en ajouter.` }, { status: 409 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  // Vérification du contenu réel (pas seulement du type annoncé).
  const magic = [...bytes.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const real = magic.startsWith("ffd8ff") ? "jpg" : magic.startsWith("89504e47") ? "png" : magic.startsWith("52494646") && magic.slice(16, 24) === "57454250" ? "webp" : null;
  if (real !== ext) return NextResponse.json({ error: "Ce fichier n'est pas une image valide." }, { status: 415 });

  const db = await supabaseServer();
  const path = `${session.ownerId}/${siteId}/${randomBytes(8).toString("hex")}.${ext}`;
  const up = await db.storage.from("site-photos").upload(path, bytes, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (up.error) return NextResponse.json({ error: "L'image n'a pas pu être enregistrée. Réessayez." }, { status: 502 });
  return NextResponse.json({ url: db.storage.from("site-photos").getPublicUrl(path).data.publicUrl });
}
