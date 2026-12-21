import { NextResponse, type NextRequest } from "next/server";
import { activityLabelsFor } from "@/lib/providers/sirene";
import { getRepo } from "@/lib/session";

/** Index des commerces repérés en France : page suivante (pays entier, filtré par métier). */
export async function GET(request: NextRequest) {
  const { session, repo } = await getRepo().catch(() => ({ session: null, repo: null }));
  if (!session || !repo) return NextResponse.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });
  const sp = request.nextUrl.searchParams;
  const trade = (sp.get("metier") ?? "").trim().slice(0, 40);
  const offset = Math.max(0, Math.min(1_000_000, Math.floor(Number(sp.get("offset")) || 0)));
  const activities = activityLabelsFor(trade);
  if (!activities) return NextResponse.json({ items: [], total: 0 });
  try {
    const page = await repo.listDiscoveries({ country: "fr", activities, offset, limit: 1000 });
    return NextResponse.json(page);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Lecture impossible" }, { status: 502 });
  }
}
