import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Hôtes de la plateforme elle-même ; tout autre hôte est le nom de domaine d'un client. */
function isPlatformHost(host: string) {
  const h = host.split(":")[0].toLowerCase();
  const own = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
  return !h || h === "localhost" || h === "127.0.0.1" || h.endsWith(".vercel.app") || h === own || h === process.env.VERCEL_PROJECT_PRODUCTION_URL;
}

/** Nom de domaine d'un client : on sert son site à la racine. */
async function customDomain(request: NextRequest, host: string) {
  const domain = host.split(":")[0].toLowerCase();
  let slug: string | null = null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/site_slug_for_domain`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY!, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_domain: domain }),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) slug = (await res.json()) as string | null;
  } catch {
    /* base injoignable : page introuvable plutôt qu'une erreur */
  }
  const url = request.nextUrl.clone();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    url.pathname = "/domaine-introuvable";
    return NextResponse.rewrite(url, { status: 404 });
  }
  if (url.pathname === "/robots.txt") {
    return new NextResponse(`User-agent: *\nAllow: /\nSitemap: https://${domain}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain" } });
  }
  if (url.pathname === "/sitemap.xml") {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://${domain}/</loc></url></urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml" } });
  }
  // Une seule page par site : toute autre adresse ramène à l'accueil.
  if (url.pathname !== "/") {
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/s/${slug}`;
  return NextResponse.rewrite(url);
}

const SESSION_PATHS = /^\/(app(\/|$)|connexion$|demo$|rejoindre\/)/;

/** Sert les noms de domaine des clients, et rafraîchit la session Supabase avant chaque page de l'application. */
export async function proxy(request: NextRequest) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return NextResponse.next();
  const host = request.headers.get("host") ?? "";
  if (!isPlatformHost(host)) return customDomain(request, host);
  if (!SESSION_PATHS.test(request.nextUrl.pathname)) return NextResponse.next();

  let response = NextResponse.next({ request });
  const db = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  await db.auth.getUser();
  return response;
}

export const config = {
  // Tout sauf les fichiers statiques (qui doivent aussi se charger sur le nom de domaine d'un client).
  matcher: ["/((?!_next/|photos/|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|avif|ico|css|js|woff2?)$).*)"],
};
