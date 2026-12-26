import { NextResponse, type NextRequest } from "next/server";
import { domainState, type DomainState } from "@/lib/domain-check";
import { cleanDomain } from "@/lib/domains";
import { slugify } from "@/lib/geo";
import { allow, clientIp, ipMark, TOO_MANY } from "@/lib/rate-limit";

const EXTENSIONS = [".fr", ".com", ".net"];
/** Autres extensions courantes, proposées sur le même nom. */
const MORE = [".eu", ".shop", ".online"];
/** Variantes du nom, proposées en .fr et .com quand le nom exact est pris. */
const VARIANTS = (b: string) => [`${b}-officiel`, `mon-${b}`, `${b}-pro`, `${b}-france`];

type Row = { domain: string; state: DomainState };

/**
 * Disponibilité d'un nom de domaine en .fr, .com et .net, et propositions de noms libres
 * (autres extensions, variantes du nom). Toutes les réponses viennent des registres : rien n'est inventé.
 */
export async function GET(request: NextRequest) {
  const raw = (request.nextUrl.searchParams.get("d") ?? "").trim().toLowerCase().slice(0, 80);
  if (!raw) return NextResponse.json({ error: "Indiquez un nom de domaine." }, { status: 400 });
  if (!(await allow("domaine", ipMark(clientIp(request.headers))))) return NextResponse.json({ error: TOO_MANY }, { status: 429, headers: { "Retry-After": "600" } });
  // « Boulangerie Dupont » → boulangerie-dupont ; « boulangerie-dupont.fr » est gardé tel quel.
  const typed = raw.includes(".") && !raw.includes(" ") ? cleanDomain(raw) : null;
  const base = typed ? typed.slice(0, typed.indexOf(".")) : slugify(raw.replace(/\.[a-z]{2,}$/, ""));
  if (!base || base.length < 2 || base.length > 63) return NextResponse.json({ error: "Ce nom n'est pas valide : lettres, chiffres et tirets seulement." }, { status: 400 });

  const names = [...new Set([...(typed ? [typed] : []), ...EXTENSIONS.map((e) => base + e)])].slice(0, 4);
  const ideas = [
    ...MORE.map((e) => base + e),
    ...VARIANTS(base).filter((v) => v.length <= 63).flatMap((v) => [`${v}.fr`, `${v}.com`]),
  ].filter((d) => !names.includes(d));

  const check = (domain: string): Promise<Row> => domainState(domain).then((state) => ({ domain, state }));
  const [results, others] = await Promise.all([Promise.all(names.map(check)), Promise.all(ideas.map(check))]);
  // Propositions : seulement les noms que les registres donnent libres.
  const suggestions = others.filter((r) => r.state === "libre").slice(0, 6);
  return NextResponse.json({ results, suggestions }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } });
}
