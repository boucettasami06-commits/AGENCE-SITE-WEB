import { NextResponse, type NextRequest } from "next/server";
import { domainState } from "@/lib/domain-check";
import { cleanDomain } from "@/lib/domains";
import { slugify } from "@/lib/geo";

const EXTENSIONS = [".fr", ".com", ".net"];

/** Disponibilité d'un nom de domaine et de ses variantes (.fr, .com, .net). */
export async function GET(request: NextRequest) {
  const raw = (request.nextUrl.searchParams.get("d") ?? "").trim().toLowerCase().slice(0, 80);
  if (!raw) return NextResponse.json({ error: "Indiquez un nom de domaine." }, { status: 400 });
  // « Boulangerie Dupont » → boulangerie-dupont ; « boulangerie-dupont.fr » est gardé tel quel.
  const typed = raw.includes(".") && !raw.includes(" ") ? cleanDomain(raw) : null;
  const base = typed ? typed.slice(0, typed.indexOf(".")) : slugify(raw.replace(/\.[a-z]{2,}$/, ""));
  if (!base || base.length < 2 || base.length > 63) return NextResponse.json({ error: "Ce nom n'est pas valide : lettres, chiffres et tirets seulement." }, { status: 400 });
  const names = [...new Set([...(typed ? [typed] : []), ...EXTENSIONS.map((e) => base + e)])].slice(0, 4);
  const results = await Promise.all(names.map(async (domain) => ({ domain, state: await domainState(domain) })));
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } });
}
