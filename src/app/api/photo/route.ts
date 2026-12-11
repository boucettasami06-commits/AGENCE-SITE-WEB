import { NextResponse, type NextRequest } from "next/server";
import { resolvePhoto } from "@/lib/providers/google-photos";

/** Photo de la fiche Google d'un commerce : redirige vers l'image, sans exposer la clé. */
export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("n") ?? "";
  const uri = await resolvePhoto(name, 1600).catch(() => null);
  if (!uri) return new NextResponse(null, { status: 404 });
  return NextResponse.redirect(uri, { status: 302, headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
}
