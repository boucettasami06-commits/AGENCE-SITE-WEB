import "server-only";
import { config } from "../config";
import { distanceKm } from "../geo";
import { guessTrade, isAllTrades } from "../trades";
import type { Business, Trade } from "../types";
import { listAudit } from "./audit";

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
      .map(async (r) => Object.assign(r, await listAudit(r.website!))),
  );
  return { center, scope: town ? ("ville" as const) : ("pays" as const), results };
}

/** Mots trop courants dans les noms de commerces pour confirmer qu'il s'agit du bon. */
const GENERIC = new Set(["restaurant", "salon", "coiffure", "coiffeur", "barbier", "barber", "boulangerie", "pizzeria", "cafe", "bar", "chez", "les", "des", "aux", "sarl", "sas", "sasu", "eurl", "ets", "etablissements", "maison", "atelier", "institut", "beaute", "garage", "plomberie", "electricite", "and", "the"]);
const words = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);

/**
 * Numéro d'un commerce précis, d'après sa fiche Google (une seule requête Text Search).
 * Le résultat n'est retenu que si son nom ou son adresse correspond bien au commerce cherché.
 */
export async function findPlacePhone(b: { name: string; address?: string; postalCode?: string; city: string; lat?: number | null; lng?: number | null }) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": config.googlePlacesKey,
      "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri",
    },
    body: JSON.stringify({
      textQuery: [b.name, b.address, b.postalCode, b.city].filter(Boolean).join(" "),
      languageCode: "fr",
      pageSize: 3,
      ...(b.lat != null && b.lng != null && { locationBias: { circle: { center: { latitude: b.lat, longitude: b.lng }, radius: 3000 } } }),
    }),
  });
  if (!res.ok) throw new Error(`Google Places a répondu ${res.status}`);
  const places = ((await res.json()) as { places?: Place[] }).places ?? [];
  const match = matchPlace(places, b);
  return match ? { phone: match.nationalPhoneNumber ?? null, website: match.websiteUri ?? null } : null;
}

const STREET = new Set(["rue", "avenue", "boulevard", "place", "chemin", "route", "impasse", "allee", "quai", "cours", "square", "zone", "lotissement", "rond", "point", "passage", "faubourg", "des", "les", "aux", "bis", "ter"]);

/**
 * Le résultat Google qui correspond vraiment au commerce, jamais un voisin au nom proche :
 * - il se trouve dans la même commune (code postal, sinon nom de la ville) ;
 * - et son nom porte tous les mots distinctifs du commerce, ou bien l'un d'eux à la même adresse (rue, et numéro s'il est connu).
 * Dans le doute, aucun résultat n'est retenu : mieux vaut « numéro à trouver » qu'un mauvais numéro.
 */
export function matchPlace<T extends { displayName?: { text?: string }; formattedAddress?: string }>(places: T[], b: { name: string; address?: string; postalCode?: string; city: string }): T | undefined {
  const own = [...new Set(words(b.name).filter((w) => !GENERIC.has(w)))];
  const town = words(b.city);
  const street = words(b.address ?? "").filter((w) => w.length >= 4 && !/^\d/.test(w) && !STREET.has(w));
  const number = /^\s*(\d{1,4})\b/.exec(b.address ?? "")?.[1];
  return places.find((p) => {
    const name = words(p.displayName?.text ?? "");
    const addr = p.formattedAddress ?? "";
    const addrWords = words(addr);
    const inTown = b.postalCode ? new RegExp(`(^|\\D)${b.postalCode.trim()}(\\D|$)`).test(addr) : town.length > 0 && town.every((w) => addrWords.includes(w));
    if (!inTown) return false;
    const theirs = /(^|\D)(\d{1,4})(\s|,|bis|ter)/.exec(addr)?.[2];
    const sameStreet = street.length > 0 && street.some((w) => addrWords.includes(w)) && (!number || !theirs || number === theirs);
    if (!own.length) return sameStreet && words(b.name).some((w) => name.includes(w));
    return own.every((w) => name.includes(w)) || (sameStreet && own.some((w) => name.includes(w)));
  });
}

type GooglePeriod = { open?: { day?: number; hour?: number; minute?: number }; close?: { day?: number; hour?: number; minute?: number } };
interface PlaceProfile {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  utcOffsetMinutes?: number;
  primaryTypeDisplayName?: { text?: string };
  editorialSummary?: { text?: string };
  regularOpeningHours?: { periods?: GooglePeriod[]; weekdayDescriptions?: string[] };
  currentOpeningHours?: { periods?: GooglePeriod[]; openNow?: boolean; specialDays?: { date?: { year: number; month: number; day: number } }[] };
  photos?: { name: string; widthPx?: number; heightPx?: number; authorAttributions?: { displayName?: string; uri?: string }[] }[];
}

const PROFILE_FIELDS = "id,displayName,formattedAddress,nationalPhoneNumber,websiteUri,googleMapsUri,rating,userRatingCount,businessStatus,utcOffsetMinutes,primaryTypeDisplayName,editorialSummary,regularOpeningHours,currentOpeningHours,photos";

/**
 * Fiche Google complète d'un établissement (note, avis, horaires réguliers et exceptionnels, photos).
 * Une seule requête ; rien n'est conservé hormis l'identifiant du lieu, comme le permettent les conditions de Google.
 */
export async function placeProfile(b: { placeId?: string | null; name: string; address?: string; postalCode?: string; city: string; lat?: number | null; lng?: number | null }): Promise<PlaceProfile | null> {
  const headers = { "Content-Type": "application/json", "X-Goog-Api-Key": config.googlePlacesKey };
  if (b.placeId) {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(b.placeId)}?languageCode=fr`, { signal: AbortSignal.timeout(10000), headers: { ...headers, "X-Goog-FieldMask": PROFILE_FIELDS } });
    if (res.ok) return (await res.json()) as PlaceProfile;
    if (res.status !== 404) throw new Error(`Google Places a répondu ${res.status}`);
  }
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: { ...headers, "X-Goog-FieldMask": PROFILE_FIELDS.split(",").map((f) => `places.${f}`).join(",") },
    body: JSON.stringify({
      textQuery: [b.name, b.address, b.postalCode, b.city].filter(Boolean).join(" "),
      languageCode: "fr",
      pageSize: 3,
      ...(b.lat != null && b.lng != null && { locationBias: { circle: { center: { latitude: b.lat, longitude: b.lng }, radius: 3000 } } }),
    }),
  });
  if (!res.ok) throw new Error(`Google Places a répondu ${res.status}`);
  return matchPlace(((await res.json()) as { places?: PlaceProfile[] }).places ?? [], b) ?? null;
}
