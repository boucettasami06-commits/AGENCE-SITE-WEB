import { NextResponse, type NextRequest } from "next/server";
import { resolvePhoto } from "@/lib/providers/google-photos";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";

/** Photo de la fiche Google d'un commerce : redirige vers l'image, sans exposer la clé. */
export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("n") ?? "";
  // Chaque photo non mise en cache est facturée par Google : plafond par adresse.
  if (!(await allow("photo", ipMark(clientIp(request.headers))))) return new NextResponse(null, { status: 429, headers: { "Retry-After": "600" } });
  const uri = await resolvePhoto(name, 1600).catch(() => null);
  if (!uri) return new NextResponse(null, { status: 404 });
  return NextResponse.redirect(uri, { status: 302, headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" } });
}
