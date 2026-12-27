import "server-only";
import { config } from "../config";
import { meter } from "../costs/meter";
import { googlePaused, googlePhotosOn, googleReserve, pauseGoogle } from "./google-phones";
import type { Prospect } from "../types";

/**
 * Photos de la fiche Google d'un commerce (Places API). Payant : actif seulement si la clé est configurée ET si un
 * administrateur a activé Google Places puis les photos. Chaque appel passe par les plafonds du mois et est compté.
 * On ne stocke que la référence de la photo : l'image est servie par /api/photo, la clé reste côté serveur.
 */

const PHOTO_NAME = /^places\/[\w-]+\/photos\/[\w-]+$/;

export const photoUrl = (name: string) => `/api/photo?n=${encodeURIComponent(name)}`;
export const isPhotoName = (name: string) => PHOTO_NAME.test(name);

interface PlacePhotos {
  id?: string;
  photos?: { name: string; widthPx?: number; heightPx?: number }[];
}

async function byId(id: string): Promise<PlacePhotos | null> {
  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
    signal: AbortSignal.timeout(6000),
    headers: { "X-Goog-Api-Key": config.googlePlacesKey, "X-Goog-FieldMask": "id,photos" },
  });
  if (!res.ok) {
    failed(res.status);
    throw new Error(`Google Places a répondu ${res.status}`);
  }
  return (await res.json()) as PlacePhotos;
}

async function byText(p: Pick<Prospect, "name" | "address" | "postalCode" | "city" | "lat" | "lng">): Promise<PlacePhotos | null> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    signal: AbortSignal.timeout(6000),
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": config.googlePlacesKey,
      "X-Goog-FieldMask": "places.id,places.photos",
    },
    body: JSON.stringify({
      textQuery: [p.name, p.address, p.postalCode, p.city].filter(Boolean).join(" "),
      languageCode: "fr",
      pageSize: 1,
      ...(p.lat !== null && p.lng !== null && {
        locationBias: { circle: { center: { latitude: p.lat, longitude: p.lng }, radius: 400 } },
      }),
    }),
  });
  if (!res.ok) {
    failed(res.status);
    throw new Error(`Google Places a répondu ${res.status}`);
  }
  const data = (await res.json()) as { places?: PlacePhotos[] };
  return data.places?.[0] ?? null;
}

/** Un refus (clé, facturation) ou une limite de Google suspend tous les appels dix minutes. */
const failed = (status: number) => {
  if (status === 429 || status === 403 || status === 400 || status === 401) pauseGoogle();
};

/** Adresses des photos de la fiche Google du commerce, paysage d'abord (4 au plus). Vide si indisponible ou non activé. */
export async function businessPhotos(
  p: Pick<Prospect, "externalId" | "name" | "address" | "postalCode" | "city" | "lat" | "lng" | "fictitious">,
  ownerId: string | null,
): Promise<string[]> {
  if (p.fictitious || googlePaused() || !(await googlePhotosOn())) return [];
  const placeId = p.externalId?.startsWith("google-") ? p.externalId.slice(7) : null;
  const sku = placeId ? "place_details_pro" : "text_search_pro";
  if (!(await googleReserve(ownerId, sku, "photos", 1))) return [];
  try {
    const place = placeId ? await byId(placeId) : await byText(p);
    const photos = (place?.photos ?? []).filter((x) => isPhotoName(x.name));
    if (photos.length) await meter(ownerId, "google_places", sku, "photos", { hits: 1 });
    const landscape = (x: { widthPx?: number; heightPx?: number }) => ((x.widthPx ?? 0) >= (x.heightPx ?? 0) ? 1 : 0);
    return [...photos].sort((a, b) => landscape(b) - landscape(a)).slice(0, 4).map((x) => photoUrl(x.name));
  } catch {
    await meter(ownerId, "google_places", sku, "photos", { errors: 1 });
    return [];
  }
}

/** Adresse temporaire de l'image chez Google, pour la redirection de /api/photo (vue par les visiteurs : plafond global seul). */
export async function resolvePhoto(name: string, width: number) {
  if (!isPhotoName(name) || googlePaused() || !(await googlePhotosOn())) return null;
  if (!(await googleReserve(null, "place_photo", "photos", 1))) return null;
  const res = await fetch(`https://places.googleapis.com/v1/${name}/media?maxWidthPx=${width}&skipHttpRedirect=true`, {
    signal: AbortSignal.timeout(6000),
    headers: { "X-Goog-Api-Key": config.googlePlacesKey },
  }).catch(() => null);
  if (!res?.ok) {
    if (res) failed(res.status);
    await meter(null, "google_places", "place_photo", "photos", { errors: 1 });
    return null;
  }
  const data = (await res.json()) as { photoUri?: string };
  return data.photoUri?.startsWith("https://") ? data.photoUri : null;
}
