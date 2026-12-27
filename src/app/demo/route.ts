import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnabled } from "@/lib/config";
import { cleanName, openDemoSession } from "@/lib/demo-session";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";
import { DEMO_COOKIE, getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";

/** « Essayer avec des données de démo » : ouvre directement l'application. */
export async function GET(request: NextRequest) {
  // Jamais de session créée par un préchargement : seulement sur un vrai clic.
  const h = request.headers;
  if (h.get("next-router-prefetch") || h.get("purpose") === "prefetch" || h.get("sec-purpose")?.includes("prefetch")) {
    return new NextResponse(null, { status: 204 });
  }
  let target = new URL("/app/explorer", request.url);
  const city = request.nextUrl.searchParams.get("ville");
  if (city) target.searchParams.set("q", city.slice(0, 40));
  // Arrivée depuis la galerie de modèles : on ouvre directement la création du site avec le modèle choisi.
  const metier = request.nextUrl.searchParams.get("metier") ?? "";
  if (/^[a-z0-9-]{2,40}$/.test(metier)) {
    const style = request.nextUrl.searchParams.get("style") ?? "";
    target = new URL("/app/modeles/utiliser", request.url);
    target.searchParams.set("metier", metier);
    target.searchParams.set("style", /^(signature|studio|immersif)$/.test(style) ? style : "signature");
    const modele = request.nextUrl.searchParams.get("modele") ?? "";
    if (/^[a-z0-9-]{2,60}$/.test(modele)) target.searchParams.set("modele", modele);
  }

  // Réponse « en équipe » au questionnaire : l'équipe est créée à l'ouverture de l'espace.
  const prenom = cleanName(request.nextUrl.searchParams.get("prenom"), 40);
  const equipe = cleanName(request.nextUrl.searchParams.get("equipe"), 60);

  if (supabaseEnabled()) {
    const db = await supabaseServer();
    if (!(await getSession())) {
      // Chaque ouverture crée un espace en base : plafond par adresse.
      if (!(await allow("demo", ipMark(clientIp(request.headers))))) {
        const busy = new URL("/connexion", request.url);
        busy.searchParams.set("erreur", "trop");
        return NextResponse.redirect(busy, 303);
      }
      if (!(await openDemoSession(db))) {
        const fail = new URL("/connexion", request.url);
        fail.searchParams.set("erreur", "anonyme");
        return NextResponse.redirect(fail, 303);
      }
    }
    if (prenom) {
      const created = await db.rpc("create_team", { p_name: equipe || `Équipe de ${prenom}`, p_member_name: prenom });
      if (!created.error) return NextResponse.redirect(new URL("/app/equipe?bienvenue=1", request.url), 303);
    }
    return NextResponse.redirect(target, 303);
  }

  if (await getSession()) return NextResponse.redirect(target, 303);

  (await cookies()).set(DEMO_COOKIE, randomUUID(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return NextResponse.redirect(target, 303);
}
