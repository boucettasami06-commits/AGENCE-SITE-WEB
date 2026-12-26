import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { SITE_HEADER } from "@/lib/domain-shared";
import { appUrl } from "@/lib/site-url";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Hôtes de la plateforme elle-même ; tout autre hôte est le nom de domaine d'un client. */
function isPlatformHost(host: string) {
  const h = host.split(":")[0].toLowerCase();
  const own = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
  return !h || h === "localhost" || h === "127.0.0.1" || h.endsWith(".vercel.app") || h === own || h === `www.${own}` || h === process.env.VERCEL_PROJECT_PRODUCTION_URL;
}

type DomainHit = { slug: string; connected: boolean } | null;

/** Site rattaché à ce nom de domaine : lu dans la base, ou auprès de l'application quand elle tourne sans base. */
async function siteForDomain(request: NextRequest, domain: string): Promise<DomainHit> {
  try {
    if (SUPABASE_URL && SUPABASE_KEY) {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/site_for_domain`, {
        method: "POST",
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_domain: domain }),
        signal: AbortSignal.timeout(5000),
      });
      const rows = res.ok ? ((await res.json()) as { slug: string; connected: boolean }[] | null) : null;
      return rows?.[0] ?? null;
    }
    const res = await fetch(`http://127.0.0.1:${request.nextUrl.port || process.env.PORT || 3000}/api/domaine/site?d=${encodeURIComponent(domain)}`, { signal: AbortSignal.timeout(5000) });
    return res.ok ? ((await res.json()) as DomainHit) : null;
  } catch {
    /* base injoignable : page introuvable plutôt qu'une erreur */
    return null;
  }
}

/** Dernière demande de vérification par domaine, pour ne pas en lancer une à chaque visite. */
const nudged = new Map<string, number>();

/** Nom de domaine d'un client : on sert son site à la racine. */
async function customDomain(request: NextRequest, event: NextFetchEvent, host: string) {
  const name = host.split(":")[0].toLowerCase();
  const domain = name.replace(/^www\./, "");
  const hit = await siteForDomain(request, domain);
  const slug = hit?.slug ?? null;
  const url = request.nextUrl.clone();
  if (!slug || !/^[a-z0-9-]{3,80}$/.test(slug)) {
    url.pathname = "/domaine-introuvable";
    return NextResponse.rewrite(url, { status: 404 });
  }
  // « www » renvoie vers l'adresse principale du site.
  if (name !== domain) {
    url.hostname = domain;
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  // Première visite d'un domaine pas encore confirmé : sa vérification est relancée sans attendre le passage quotidien.
  if (!hit?.connected && SUPABASE_URL && Date.now() - (nudged.get(domain) ?? 0) > 60_000) {
    if (nudged.size > 500) nudged.clear();
    nudged.set(domain, Date.now());
    event.waitUntil(fetch(`${appUrl()}/api/domaines/verifier?d=${encodeURIComponent(domain)}`, { signal: AbortSignal.timeout(30000) }).catch(() => null));
  }
  if (url.pathname === "/robots.txt") {
    return new NextResponse(`User-agent: *\nAllow: /\nSitemap: https://${domain}/sitemap.xml\n`, { headers: { "Content-Type": "text/plain" } });
  }
  if (url.pathname === "/sitemap.xml") {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://${domain}/</loc></url></urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml" } });
  }
  // Formulaire et compteur du site : servis tels quels par l'application.
  if (url.pathname === "/api/demande" || url.pathname === "/api/vue") return NextResponse.next();
  // Pages légales du site.
  if (url.pathname === "/mentions-legales" || url.pathname === "/confidentialite") {
    url.pathname = `/s/${slug}${url.pathname}`;
    return NextResponse.rewrite(url, { headers: { [SITE_HEADER]: slug } });
  }
  // Toute autre adresse ramène à l'accueil.
  if (url.pathname !== "/") {
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/s/${slug}`;
  // L'en-tête dit quel site répond : la vérification du raccordement s'appuie dessus.
  return NextResponse.rewrite(url, { headers: { [SITE_HEADER]: slug } });
}

const SESSION_PATHS = /^\/(app(\/|$)|connexion$|demo$|rejoindre\/)/;

/** Sert les noms de domaine des clients, et rafraîchit la session Supabase avant chaque page de l'application. */
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const host = request.headers.get("host") ?? "";
  if (!isPlatformHost(host)) return customDomain(request, event, host);
  if (!SUPABASE_URL || !SUPABASE_KEY) return NextResponse.next();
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
