import { NextResponse, type NextRequest } from "next/server";
import { realProviderEnabled } from "@/lib/config";
import { DEMO_CITIES } from "@/lib/demo-data";
import { searchBusinesses } from "@/lib/providers";
import { getSession } from "@/lib/session";
import type { DataSource, TradeFilter } from "@/lib/types";

const TRADES: TradeFilter[] = ["tous", "restaurant", "coiffure", "artisan"];
const RADII = [2, 5, 10, 20];

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });

  const sp = request.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  const radius = RADII.includes(Number(sp.get("rayon"))) ? Number(sp.get("rayon")) : 5;
  const trade = (TRADES.includes(sp.get("metier") as TradeFilter) ? sp.get("metier") : "tous") as TradeFilter;
  let source: DataSource = sp.get("source") === "google" ? "google" : "demo";
  // Les espaces de démo restent sur les données fictives.
  if (source === "google" && (session.demo && session.backend === "supabase" || !realProviderEnabled())) source = "demo";

  if (!q) return NextResponse.json({ error: "Indiquez une ville ou un code postal." }, { status: 400 });
  try {
    const result = await searchBusinesses(source, q, radius, trade);
    if (!result) {
      const hint =
        source === "demo"
          ? `Ville non couverte par les données de démo. Essayez : ${DEMO_CITIES.map((c) => c.name).join(", ")}.`
          : "Ville ou code postal introuvable.";
      return NextResponse.json({ error: hint }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Recherche impossible" }, { status: 502 });
  }
}
