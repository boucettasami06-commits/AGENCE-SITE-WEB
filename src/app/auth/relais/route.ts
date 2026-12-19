import { NextResponse, type NextRequest } from "next/server";
import { appUrl } from "@/lib/site-url";

/**
 * Relais du retour de Google. Le service d'authentification ne renvoie que vers les adresses qu'il connaît :
 * quand la connexion part de l'adresse publique du site et que celle-ci n'y est pas encore déclarée, le retour
 * passe par ici, puis repart vers l'adresse publique, qui détient le témoin nécessaire pour ouvrir la session.
 * Le relais ne renvoie que vers l'adresse publique configurée, jamais vers une adresse fournie par la requête.
 */
export function GET(request: NextRequest) {
  const target = new URL("/auth/callback", appUrl());
  for (const key of ["code", "error", "error_code", "error_description", "next"]) {
    const value = request.nextUrl.searchParams.get(key);
    if (value) target.searchParams.set(key, value.slice(0, 2000));
  }
  return NextResponse.redirect(target);
}
