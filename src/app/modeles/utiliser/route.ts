import { NextResponse, type NextRequest } from "next/server";
import { isPublic, isVariant } from "@/lib/catalog";

/**
 * « Utiliser ce modèle » depuis la galerie publique : ouvre l'espace de travail (session existante,
 * ou espace de démo sans inscription) sur la création d'un site avec le métier et le style choisis.
 */
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const metier = q.get("metier") ?? "";
  const style = q.get("style") ?? "";
  if (!isPublic(metier)) return NextResponse.redirect(new URL("/modeles", request.url), 303);
  const to = new URL("/demo", request.url);
  to.searchParams.set("metier", metier);
  to.searchParams.set("style", isVariant(style) ? style : "signature");
  return NextResponse.redirect(to, 303);
}
