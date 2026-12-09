import { randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { config, supabaseEnabled } from "@/lib/config";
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
    let ok = !(await db.auth.signInAnonymously()).error;
    if (!ok && config.demoAccountSecret) {
      // Connexions anonymes désactivées : le serveur crée un compte de démo isolé.
      const password = randomBytes(24).toString("base64url");
      const created = await db.rpc("create_demo_account", { p_secret: config.demoAccountSecret, p_password: password });
      if (!created.error && typeof created.data === "string") {
        ok = !(await db.auth.signInWithPassword({ email: created.data, password })).error;
      }
    }
    if (!ok) {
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
