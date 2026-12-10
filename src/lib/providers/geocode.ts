import "server-only";
import { norm, type Country } from "../countries";
import { DEMO_CITIES } from "../demo-data";

export interface GeoCity {
  name: string;
  lat: number;
  lng: number;
  postalCodes: string[];
}

const DAY = 60 * 60 * 24;
const DOWN = "La recherche de villes est momentanément indisponible. Réessayez dans un instant.";

async function getJson<T>(url: string, headers?: Record<string, string>): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(7000), next: { revalidate: 30 * DAY } });
      if (res.ok) return (await res.json()) as T;
      console.warn(`[villes] ${new URL(url).host} a répondu ${res.status}`);
    } catch (e) {
      console.warn(`[villes] ${new URL(url).host} : ${(e as Error).message}`);
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  throw new Error(DOWN);
}

/**
 * Trouve n'importe quelle ville d'un pays.
 * France : toutes les communes via l'API publique geo.api.gouv.fr.
 * Autres pays : OpenStreetMap (Nominatim), une requête par recherche, mise en cache 30 jours.
 */
export async function geocodeCity(ville: string, country: Country | null, countryText = ""): Promise<GeoCity | null> {
  const q = ville.trim().slice(0, 60);
  if (!q) return null;
  const n = norm(q);

  // Villes repères : réponse immédiate, sans appel extérieur.
  if (country?.code === "fr") {
    const known = DEMO_CITIES.find((c) => norm(c.name) === n || c.postalCodes.includes(q));
    if (known) return known;
  } else if (country) {
    const known = country.cities.find(([name]) => norm(name) === n);
    if (known) return { name: known[0], lat: known[1], lng: known[2], postalCodes: [] };
  }

  if (country?.code === "fr") return geocodeCommune(q);

  const params = new URLSearchParams({ format: "jsonv2", limit: "1", addressdetails: "1", featureType: "settlement", "accept-language": "fr" });
  if (country) {
    params.set("q", q);
    params.set("countrycodes", country.code);
  } else {
    params.set("q", `${q}, ${countryText.trim().slice(0, 40)}`);
  }
  const [first] = await getJson<{ lat: string; lon: string; name?: string; display_name?: string; address?: { postcode?: string } }[]>(
    `https://nominatim.openstreetmap.org/search?${params}`,
    { "User-Agent": "recherche-villes/1.0" },
  );
  if (!first) return null;
  const lat = Number(first.lat);
  const lng = Number(first.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const name = (first.name || first.display_name?.split(",")[0] || q).slice(0, 80);
  return { name, lat, lng, postalCodes: first.address?.postcode ? [first.address.postcode.slice(0, 10)] : [] };
}

/** Commune française (nom ou code postal) avec tous ses codes postaux, via geo.api.gouv.fr. */
export async function geocodeCommune(q: string): Promise<GeoCity | null> {
  const fields = "fields=nom,centre,codesPostaux&limit=1";
  const url = /^\d{5}$/.test(q)
    ? `https://geo.api.gouv.fr/communes?codePostal=${q}&${fields}`
    : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&boost=population&${fields}`;
  const [first] = await getJson<{ nom: string; centre?: { coordinates: [number, number] }; codesPostaux?: string[] }[]>(url);
  if (!first?.centre) return null;
  const [lng, lat] = first.centre.coordinates;
  return { name: first.nom, lat, lng, postalCodes: first.codesPostaux ?? [] };
}
