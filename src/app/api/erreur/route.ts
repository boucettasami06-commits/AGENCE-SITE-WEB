import { NextResponse, type NextRequest } from "next/server";
import { logAppError } from "@/lib/error-log";
import { allow, clientIp, ipMark } from "@/lib/rate-limit";

// Frein simple par instance : une page qui boucle sur une erreur ne remplit pas le journal.
const seen = new Map<string, number>();

/** Erreur survenue dans le navigateur (page qui casse à l'affichage) : inscrite au journal des pannes. */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return new NextResponse(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { route?: unknown; message?: unknown; digest?: unknown } | null;
  const route = typeof body?.route === "string" ? body.route.slice(0, 200) : "";
  const message = typeof body?.message === "string" ? body.message.slice(0, 600) : "";
  if (!message) return new NextResponse(null, { status: 204 });
  const now = Date.now();
  const mark = `${route}|${message.slice(0, 80)}`;
  if ((seen.get(mark) ?? 0) > now - 60_000 || seen.size > 300) {
    if (seen.size > 300) seen.clear();
    return new NextResponse(null, { status: 204 });
  }
  seen.set(mark, now);
  if (!(await allow("erreur", ipMark(clientIp(request.headers))))) return new NextResponse(null, { status: 204 });
  await logAppError("navigateur", route, message, typeof body?.digest === "string" ? body.digest : null);
  return new NextResponse(null, { status: 204 });
}
