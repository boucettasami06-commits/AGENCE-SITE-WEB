import "server-only";
import { realProviderEnabled } from "../config";
import { findCountry } from "../countries";
import { demoAround, demoCountry, fictionPhonePrefix, type DemoCity } from "../demo-data";
import type { Business, DataSource } from "../types";
import { geocodeCity } from "./geocode";
import { searchGoogle } from "./google";
import { searchOsm } from "./osm";

export interface SearchResult {
  source: DataSource;
  center: { lat: number; lng: number; label: string };
  /** « ville » : recherche autour d'une ville ; « pays » : zone large. */
  scope: "ville" | "pays";
  /** Formule d'affichage pour un pays (« en Suisse », « au Maroc »). */
  where?: string;
  /** Nombre total de commerces trouvés quand tous ne sont pas renvoyés. */
  total?: number;
  results: Business[];
}

const isFrance = (v: string) => /^(france|fr)?$/i.test(v.trim());

export async function searchBusinesses(
  source: DataSource,
  ville: string,
  pays: string,
  radiusKm: number,
  trade: string,
): Promise<SearchResult | null> {
  if (source === "google") {
    if (!realProviderEnabled()) throw new Error("Aucun fournisseur de données réel n'est configuré.");
    const query = ville ? (isFrance(pays) ? ville : `${ville}, ${pays}`) : pays || "France";
    const r = await searchGoogle(query, radiusKm, trade);
    return r && { source, ...r };
  }

  const country = findCountry(pays);
  if (source === "osm") {
    if (!country) return null;
    const city = ville ? await geocodeCity(ville, country, pays) : null;
    if (ville && !city) return null;
    return { source, ...(await searchOsm({ city, country, radiusKm: Math.min(radiusKm, 10) }, trade)) };
  }
  if (!ville) return country ? { source, ...demoCountry(country, radiusKm, trade) } : null;

  const found = await geocodeCity(ville, country, pays);
  if (!found) return null;
  const fr = country?.code === "fr";
  const city: DemoCity = "phonePrefix" in found
    ? (found as DemoCity)
    : {
        ...found,
        phonePrefix: fr ? fictionPhonePrefix(found.postalCodes[0]) : null,
        key: `${country?.code ?? "xx"}/${found.name}/${found.lat.toFixed(2)},${found.lng.toFixed(2)}`,
      };
  return { source, ...demoAround(city, radiusKm, trade) };
}
