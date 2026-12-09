import "server-only";
import { config } from "../config";
import { distanceKm } from "../geo";
import { guessTrade, isAllTrades } from "../trades";
import type { Business, Trade } from "../types";
import { auditSite } from "./audit";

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

async function textSearch(textQuery: string, center: { lat: number; lng: number } | null, radiusKm: number) {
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
      pageSize: 20,
      ...(center && {
        regionCode: "FR",
        locationBias: {
          circle: {
            center: { latitude: center.lat, longitude: center.lng },
            radius: Math.min(radiusKm * 1000, 50000),
          },
        },
      }),
    }),
  });
  if (!res.ok) throw new Error(`Google Places a répondu ${res.status}`);
  const data = (await res.json()) as { places?: Place[] };
  return data.places ?? [];
}

/**
 * `query` : une ville ou un code postal français (recherche dans un rayon),
 * ou à défaut n'importe quel lieu — pays, région, ville étrangère — transmis tel quel à Google.
 * `trade` : texte libre (« barbier », « pizzeria »…) ou vide pour tous les métiers.
 */
export async function searchGoogle(query: string, radiusKm: number, trade: string) {
  const town = await geocodeFrance(query).catch(() => null);
  const terms: { t: Trade | null; q: string }[] = isAllTrades(trade)
    ? (Object.keys(QUERIES) as Trade[]).flatMap((t) => QUERIES[t].map((q) => ({ t, q })))
    : guessTrade(trade) && ["restaurant", "coiffure", "artisan"].includes(trade)
      ? QUERIES[trade as Trade].map((q) => ({ t: trade as Trade, q }))
      : [{ t: guessTrade(trade), q: trade }];
  const place = town?.label ?? query.trim();
  const jobs = terms.map(async ({ t, q }) => ({ t, q, places: await textSearch(`${q} ${place}`, town, radiusKm) }));
  const seen = new Set<string>();
  const results: Business[] = [];
  const found = await Promise.all(jobs);
  // Sans ville française reconnue, le centre est celui des résultats.
  const pts = found.flatMap((f) => f.places).filter((p) => p.location);
  if (!town && !pts.length) return null;
  const center = town ?? {
    lat: pts.reduce((n, p) => n + p.location!.latitude, 0) / pts.length,
    lng: pts.reduce((n, p) => n + p.location!.longitude, 0) / pts.length,
    label: query.trim(),
  };
  for (const { t, q, places } of found) {
    for (const p of places) {
      if (!p.location || seen.has(p.id)) continue;
      seen.add(p.id);
      const point = { lat: p.location.latitude, lng: p.location.longitude };
      const d = distanceKm(center, point);
      if (town && d > radiusKm) continue;
      const address = p.formattedAddress ?? "";
      const cp = address.match(/\b\d{5}\b/)?.[0] ?? "";
      const city = cp ? address.split(cp)[1]?.split(",")[0]?.trim() || center.label : center.label;
      const activity = p.primaryTypeDisplayName?.text ?? q;
      results.push({
        externalId: `google-${p.id}`,
        source: "google",
        fictitious: false,
        name: p.displayName?.text ?? "Sans nom",
        activity,
        trade: t ?? guessTrade(activity) ?? "artisan",
        address: address.split(",")[0] ?? address,
        postalCode: cp,
        city,
        phone: p.nationalPhoneNumber ?? null,
        website: p.websiteUri ?? null,
        siteStatus: p.websiteUri ? "correct" : "aucun",
        siteIssues: [],
        ...point,
        distanceKm: Number(d.toFixed(1)),
        sourceLabel: "Google Places",
      });
    }
  }
  results.sort((a, b) => a.distanceKm - b.distanceKm);
  // Analyse de la page d'accueil des commerces qui ont un site (30 au plus).
  await Promise.all(
    results
      .filter((r) => r.website)
      .slice(0, 30)
      .map(async (r) => Object.assign(r, await auditSite(r.website!))),
  );
  return { center, scope: town ? ("ville" as const) : ("pays" as const), results };
}
