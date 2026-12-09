import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnabled } from "@/lib/config";
import { DEMO_COOKIE, getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";

/** « Essayer avec des données de démo » : ouvre directement l'application. */
export async function GET(request: NextRequest) {
  // Jamais de session créée par un préchargement : seulement sur un vrai clic.
  const h = request.headers;
  if (h.get("next-router-prefetch") || h.get("purpose") === "prefetch" || h.get("sec-purpose")?.includes("prefetch")) {
    return new NextResponse(null, { status: 204 });
  }
  const target = new URL("/app/explorer", request.url);
  const city = request.nextUrl.searchParams.get("ville");
  if (city) target.searchParams.set("q", city.slice(0, 40));

  if (await getSession()) return NextResponse.redirect(target, 303);

  if (supabaseEnabled()) {
    const db = await supabaseServer();
    const { error } = await db.auth.signInAnonymously();
    if (error) {
      const fail = new URL("/connexion", request.url);
      fail.searchParams.set("erreur", "anonyme");
      return NextResponse.redirect(fail, 303);
    }
    return NextResponse.redirect(target, 303);
  }

  (await cookies()).set(DEMO_COOKIE, randomUUID(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return NextResponse.redirect(target, 303);
}
