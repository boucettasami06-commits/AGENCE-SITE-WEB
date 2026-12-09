import "server-only";
import { config } from "../config";
import { distanceKm } from "../geo";
import type { Business, Trade, TradeFilter } from "../types";

/**
 * Fournisseur réel : Google Places API (New) — Text Search.
 * La clé reste côté serveur (GOOGLE_PLACES_API_KEY). Respectez les conditions
 * d'utilisation de Google (affichage de l'attribution, durée de conservation).
 */

const QUERIES: Record<Trade, string[]> = {
  restaurant: ["restaurant"],
  coiffure: ["salon de coiffure", "barbier"],
  artisan: ["plombier", "électricien", "menuisier"],
};

interface GeoCommune {
  nom: string;
  centre?: { coordinates: [number, number] };
  codesPostaux?: string[];
}

/** Géocodage d'une ville ou d'un code postal via l'API publique geo.api.gouv.fr. */
export async function geocodeFrance(query: string) {
  const q = query.trim();
  const url = /^\d{5}$/.test(q)
    ? `https://geo.api.gouv.fr/communes?codePostal=${q}&fields=nom,centre,codesPostaux&limit=1`
    : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=nom,centre,codesPostaux&boost=population&limit=1`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error("Géocodage indisponible");
  const [first] = (await res.json()) as GeoCommune[];
  if (!first?.centre) return null;
  const [lng, lat] = first.centre.coordinates;
  return { lat, lng, label: first.nom };
}

interface Place {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  location?: { latitude: number; longitude: number };
  primaryTypeDisplayName?: { text: string };
}

async function textSearch(textQuery: string, center: { lat: number; lng: number }, radiusKm: number) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": config.googlePlacesKey,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri,places.location,places.primaryTypeDisplayName",
    },
    body: JSON.stringify({
      textQuery,
      languageCode: "fr",
      regionCode: "FR",
      pageSize: 20,
      locationBias: {
        circle: {
          center: { latitude: center.lat, longitude: center.lng },
          radius: Math.min(radiusKm * 1000, 50000),
        },
      },
    }),
  });
  if (!res.ok) throw new Error(`Google Places a répondu ${res.status}`);
  const data = (await res.json()) as { places?: Place[] };
  return data.places ?? [];
}

export async function searchGoogle(query: string, radiusKm: number, trade: TradeFilter) {
  const center = await geocodeFrance(query);
  if (!center) return null;
  const trades: Trade[] = trade === "tous" ? ["restaurant", "coiffure", "artisan"] : [trade];
  const jobs = trades.flatMap((t) =>
    QUERIES[t].map(async (q) => ({ t, places: await textSearch(`${q} ${center.label}`, center, radiusKm) })),
  );
  const seen = new Set<string>();
  const results: Business[] = [];
  for (const { t, places } of await Promise.all(jobs)) {
    for (const p of places) {
      if (!p.location || seen.has(p.id)) continue;
      seen.add(p.id);
      const point = { lat: p.location.latitude, lng: p.location.longitude };
      const d = distanceKm(center, point);
      if (d > radiusKm) continue;
      const address = p.formattedAddress ?? "";
      const cp = address.match(/\b\d{5}\b/)?.[0] ?? "";
      const city = cp ? address.split(cp)[1]?.split(",")[0]?.trim() || center.label : center.label;
      results.push({
        externalId: `google-${p.id}`,
        source: "google",
        fictitious: false,
        name: p.displayName?.text ?? "Sans nom",
        activity: p.primaryTypeDisplayName?.text ?? QUERIES[t][0],
        trade: t,
        address: address.split(",")[0] ?? address,
        postalCode: cp,
        city,
        phone: p.nationalPhoneNumber ?? null,
        website: p.websiteUri ?? null,
        ...point,
        distanceKm: Number(d.toFixed(1)),
        sourceLabel: "Google Places",
      });
    }
  }
  results.sort((a, b) => a.distanceKm - b.distanceKm);
  return { center, results };
}
