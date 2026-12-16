import "server-only";
import type { DocParty, Prospect } from "../types";

/**
 * Complète les coordonnées d'un client à partir de sources publiques :
 * registre des entreprises (France : SIRET et adresse du siège) puis adresse d'après la position (OpenStreetMap).
 * En cas d'échec, on garde simplement ce que l'on avait.
 */

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
const tokens = (s: string) => new Set(norm(s).split(/[^a-z0-9]+/).filter((t) => t.length > 2));

async function json<T>(url: string, agent: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": agent, Accept: "application/json" }, signal: AbortSignal.timeout(5000), cache: "no-store" });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

interface Etab {
  siret?: string;
  adresse?: string;
  code_postal?: string;
  libelle_commune?: string;
  nom_commercial?: string | null;
  liste_enseignes?: string[] | null;
}
interface Unit {
  nom_complet?: string;
  nom_raison_sociale?: string | null;
  siege?: Etab;
  matching_etablissements?: Etab[];
}

const title = (s: string) => s.toLowerCase().replace(/(^|[\s'-])([a-zà-ÿ])/g, (_, a: string, b: string) => a + b.toUpperCase());

async function fromRegistry(name: string, postalCode: string): Promise<Partial<DocParty> | null> {
  const params = new URLSearchParams({ q: name, code_postal: postalCode, per_page: "5", page: "1", include: "siege,matching_etablissements", minimal: "true" });
  const data = await json<{ results?: Unit[] }>(`https://recherche-entreprises.api.gouv.fr/search?${params}`, "recherche-commerces/1.0");
  const wanted = tokens(name);
  if (!wanted.size) return null;
  for (const u of data?.results ?? []) {
    const etabs = [...(u.matching_etablissements ?? []), ...(u.siege ? [u.siege] : [])].filter((e) => e.code_postal === postalCode && e.siret);
    for (const e of etabs) {
      const names = tokens([u.nom_complet, u.nom_raison_sociale, e.nom_commercial, ...(e.liste_enseignes ?? [])].filter(Boolean).join(" "));
      // Tous les mots du nom du commerce doivent se retrouver dans le registre : sinon on ne prend rien.
      if (![...wanted].every((t) => names.has(t))) continue;
      const street = (e.adresse ?? "").split(postalCode)[0].trim();
      return { siret: e.siret, address: street ? title(street) : undefined, city: e.libelle_commune ? title(e.libelle_commune) : undefined };
    }
  }
  return null;
}

async function fromPosition(lat: number, lng: number): Promise<Partial<DocParty> | null> {
  const params = new URLSearchParams({ format: "jsonv2", lat: String(lat), lon: String(lng), zoom: "18", addressdetails: "1", "accept-language": "fr" });
  const data = await json<{ address?: Record<string, string> }>(`https://nominatim.openstreetmap.org/reverse?${params}`, "recherche-villes/1.0");
  const a = data?.address;
  if (!a) return null;
  const road = a.road ?? a.pedestrian ?? a.square ?? a.footway ?? "";
  if (!road) return null;
  // Pays francophones d'Europe : numéro après la rue en Suisse, avant ailleurs.
  const address = a.house_number ? (a.country_code === "ch" ? `${road} ${a.house_number}` : `${a.house_number} ${road}`) : road;
  return { address, postalCode: a.postcode, city: a.city ?? a.town ?? a.village ?? a.municipality };
}

export async function clientFromProspect(p: Prospect): Promise<DocParty> {
  const c: DocParty = {
    name: p.name,
    address: p.address,
    postalCode: p.postalCode,
    city: p.city,
    email: p.email ?? "",
    phone: p.phone ?? "",
    siret: p.externalId?.startsWith("sirene-") ? p.externalId.slice(7) : "",
  };
  if (p.fictitious) return c;
  if ((!c.address || !c.postalCode) && p.lat !== null && p.lng !== null) {
    const g = await fromPosition(p.lat, p.lng);
    if (g) {
      c.address ||= g.address ?? "";
      c.postalCode ||= g.postalCode ?? "";
      c.city ||= g.city ?? "";
    }
  }
  if (!c.siret && /^\d{5}$/.test(c.postalCode)) {
    const r = await fromRegistry(p.name, c.postalCode);
    if (r) {
      c.siret = r.siret ?? "";
      c.address ||= r.address ?? "";
      c.city ||= r.city ?? "";
    }
  }
  return c;
}
