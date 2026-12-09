import "server-only";
import { realProviderEnabled } from "../config";
import { searchDemo } from "../demo-data";
import type { Business, DataSource } from "../types";
import { searchGoogle } from "./google";

export interface SearchResult {
  source: DataSource;
  center: { lat: number; lng: number; label: string };
  /** « ville » : recherche dans un rayon ; « pays » : zone large. */
  scope: "ville" | "pays";
  results: Business[];
}

export async function searchBusinesses(
  source: DataSource,
  query: string,
  radiusKm: number,
  trade: string,
): Promise<SearchResult | null> {
  if (source === "google") {
    if (!realProviderEnabled()) throw new Error("Aucun fournisseur de données réel n'est configuré.");
    const r = await searchGoogle(query, radiusKm, trade);
    return r && { source, ...r };
  }
  const r = searchDemo(query, radiusKm, trade);
  return r && { source, ...r };
}
