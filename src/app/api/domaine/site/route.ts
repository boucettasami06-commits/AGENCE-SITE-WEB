import { NextResponse, type NextRequest } from "next/server";
import { getSiteForDomain } from "@/lib/session";

/**
 * Site servi sur un nom de domaine. Le proxy l'interroge quand la base n'est pas jointe directement
 * (installation locale) : la réponse ne contient que ce que le domaine affiche déjà publiquement.
 */
export async function GET(request: NextRequest) {
  const host = (request.nextUrl.searchParams.get("d") ?? "").toLowerCase().replace(/^www\./, "");
  const site = await getSiteForDomain(host).catch(() => null);
  return NextResponse.json(site, { headers: { "Cache-Control": "no-store" } });
}
