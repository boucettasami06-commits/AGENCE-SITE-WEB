import "server-only";
import { config } from "../config";
import type { Prospect } from "../types";

/**
 * Photos de la fiche Google d'un commerce (Places API). Actif seulement si GOOGLE_PLACES_API_KEY est configurée.
 * On ne stocke que la référence de la photo : l'image est servie par /api/photo, la clé reste côté serveur.
 */

const PHOTO_NAME = /^places\/[\w-]+\/photos\/[\w-]+$/;

export const googlePhotosEnabled = () => Boolean(config.googlePlacesKey);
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
  return res.ok ? ((await res.json()) as PlacePhotos) : null;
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
  if (!res.ok) return null;
  const data = (await res.json()) as { places?: PlacePhotos[] };
  return data.places?.[0] ?? null;
}

/** Adresses des photos de la fiche Google du commerce, paysage d'abord (4 au plus). Vide si indisponible. */
export async function businessPhotos(
  p: Pick<Prospect, "externalId" | "name" | "address" | "postalCode" | "city" | "lat" | "lng" | "fictitious">,
): Promise<string[]> {
  if (!googlePhotosEnabled() || p.fictitious) return [];
  try {
    const place = p.externalId?.startsWith("google-") ? await byId(p.externalId.slice(7)) : await byText(p);
    const photos = (place?.photos ?? []).filter((x) => isPhotoName(x.name));
    const landscape = (x: { widthPx?: number; heightPx?: number }) => ((x.widthPx ?? 0) >= (x.heightPx ?? 0) ? 1 : 0);
    return [...photos].sort((a, b) => landscape(b) - landscape(a)).slice(0, 4).map((x) => photoUrl(x.name));
  } catch {
    return [];
  }
}

/** Adresse temporaire de l'image chez Google, pour la redirection de /api/photo. */
export async function resolvePhoto(name: string, width: number) {
  if (!googlePhotosEnabled() || !isPhotoName(name)) return null;
  const res = await fetch(`https://places.googleapis.com/v1/${name}/media?maxWidthPx=${width}&skipHttpRedirect=true`, {
    signal: AbortSignal.timeout(6000),
    headers: { "X-Goog-Api-Key": config.googlePlacesKey },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { photoUri?: string };
  return data.photoUri?.startsWith("https://") ? data.photoUri : null;
}
