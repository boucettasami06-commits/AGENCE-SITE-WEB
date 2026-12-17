import type { Prospect } from "./types";

/** « Lyon 3e Arrondissement » → « Lyon » ; « PARIS 11 » → « Paris ». */
function cityName(city: string) {
  const c = city.replace(/\s+\d+(er|e|ème|eme)?(\s+arrondissement)?$/i, "").trim();
  return c ? c.replace(/(^|[\s'-])(\p{L})(\p{L}*)/gu, (_, a: string, b: string, d: string) => a + b.toUpperCase() + d.toLowerCase()) : "";
}

/** La ville sous laquelle un prospect est rangé : celle de la recherche d'où il vient, sinon celle de son adresse. */
export const zoneOf = (p: Pick<Prospect, "zone" | "city">) => (p.zone?.trim() || cityName(p.city) || "Sans ville");
