import "server-only";
import { realProviderEnabled } from "../config";
import { findCountry } from "../countries";
import { demoAround, demoCountry, fictionPhonePrefix, type DemoCity } from "../demo-data";
import type { Business, DataSource } from "../types";
import { geocodeCity } from "./geocode";
import { meter } from "../costs/meter";
import { GoogleError, searchGoogle } from "./google";
import { googleReserve, pauseGoogle } from "./google-phones";
import { listAudit } from "./audit";
import { geocodeCommune } from "./geocode";
import { searchOsm } from "./osm";
import { SIRENE_KEEP, isNew, km, searchSirene } from "./sirene";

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
  /** Pays entier : couverture du registre réellement lue (lots de pages). */
  coverage?: { lot: number; pagesRead: number; pagesTotal: number; registry: number; more: boolean };
}

const isFrance = (v: string) => /^(france|fr)?$/i.test(v.trim());

export async function searchBusinesses(
  source: DataSource,
  ville: string,
  pays: string,
  radiusKm: number,
  trade: string,
  /** false : réponse immédiate, sans le complément (téléphones, sites) qui demande d'interroger d'autres serveurs. */
  full = true,
  /** Pays entier : lot de pages du registre à lire. */
  lot = 1,
  /** Compte au nom duquel Google Places (payant) peut être interrogé ; absent : jamais. */
  googleFor: string | null = null,
): Promise<SearchResult | null> {
  if (source === "google") {
    if (!realProviderEnabled() || !googleFor) throw new Error("Aucun fournisseur de données réel n'est configuré.");
    const query = ville ? (isFrance(pays) ? ville : `${ville}, ${pays}`) : pays || "France";
    // Chaque terme cherché est une requête payante : réservée dans les plafonds du mois, puis comptée.
    let granted = -1;
    try {
      const r = await searchGoogle(query, radiusKm, trade, async (n) => (granted = await googleReserve(googleFor, "text_search_enterprise", "explorateur", n)));
      if (r) {
        await meter(googleFor, "google_places", "text_search_enterprise", "explorateur", { hits: Math.max(granted, 0) });
        return { source, ...r };
      }
      if (granted !== 0) return null;
    } catch (e) {
      await meter(googleFor, "google_places", "text_search_enterprise", "explorateur", { errors: Math.max(granted, 0) });
      if (e instanceof GoogleError && e.kind !== "panne") pauseGoogle();
    }
    // Plafond atteint ou Google indisponible : la recherche gratuite prend le relais, la prospection n'est jamais bloquée.
    source = "osm";
  }

  const country = findCountry(pays);
  if (source === "osm") {
    if (!country) return null;
    if (country.code === "fr") return searchFrance(ville, country, trade, full, lot);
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

/** Tant que cette heure n'est pas passée, on ne sollicite plus OpenStreetMap en complément (il vient d'échouer). */
let osmDownUntil = 0;

const GENERIC = new Set(["salon", "coiffure", "coiffeur", "barber", "barbier", "restaurant", "pizzeria", "pizza", "chez", "cafe", "institut", "beaute", "garage", "boulangerie", "sarl", "eurl", "sas", "the", "les", "des"]);
const tokens = (name: string) =>
  name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !GENERIC.has(w));

/**
 * France : le registre officiel (SIRENE) donne tous les établissements ;
 * OpenStreetMap complète avec les téléphones et sites web quand il répond.
 */
async function searchFrance(ville: string, country: NonNullable<ReturnType<typeof findCountry>>, trade: string, full: boolean, lot = 1): Promise<SearchResult | null> {
  const city = ville ? await geocodeCommune(ville.trim().slice(0, 60)) : null;
  if (ville && !city) return null;
  const [sirene, osm] = await Promise.all([
    searchSirene(city, trade, !full && Boolean(city), lot),
    full && city && Date.now() > osmDownUntil
      ? searchOsm({ city, country, radiusKm: 10 }, trade, true).catch(() => {
          // Les serveurs OpenStreetMap ne répondent pas : inutile de faire attendre les recherches suivantes.
          osmDownUntil = Date.now() + 3 * 60 * 1000;
          return null;
        })
      : null,
  ]);
  const results = sirene.results;
  if (city && osm) {
    const codes = new Set(city.postalCodes);
    const reach = results.length ? results[results.length - 1].distanceKm : 3;
    const taken = new Set<Business>();
    for (const o of osm.results) {
      const near = results.filter((r) => Math.abs(r.lat - o.lat) < 0.0015 && Math.abs(r.lng - o.lng) < 0.0022 && km(r, o) < 0.12);
      const words = tokens(o.name);
      const match = near.find((r) => !taken.has(r) && tokens(r.name).some((w) => words.includes(w)));
      if (match) {
        taken.add(match);
        match.phone = o.phone;
        match.website = o.website;
        // Réseaux, horaires et marque d'OpenStreetMap, sans perdre les faits du registre ; on garde la référence OpenStreetMap pour relire ses horaires.
        match.presence = { ...match.presence, ...o.presence, org: o.presence?.org || match.presence?.org ? { ...match.presence?.org, ...o.presence?.org, checkedAt: new Date().toISOString() } : undefined, osmRef: o.externalId };
        if (!match.presence.org) delete match.presence.org;
        match.siteStatus = o.website ? "correct" : "aucun";
        if (o.activity === "Barbier") match.activity = o.activity;
        if (o.phone || o.website) match.sourceLabel = "Registre SIRENE + OpenStreetMap";
      } else if (!near.some((r) => km(r, o) < 0.025) && (o.postalCode ? codes.has(o.postalCode) : o.distanceKm <= reach)) {
        results.push(o);
      }
    }
    results.sort((a, b) => a.distanceKm - b.distanceKm);
  }
  // Les plus proches d'abord, dans la limite d'affichage — mais un commerce qui vient d'ouvrir n'est jamais écarté.
  const kept = [...results.slice(0, SIRENE_KEEP), ...results.slice(SIRENE_KEEP).filter((r) => isNew(r.openedAt))];
  if (full) await Promise.all(
    kept
      .filter((r) => r.website)
      .slice(0, 30)
      .map(async (r) => {
        const { sitePhone, ...audit } = await listAudit(r.website!);
        Object.assign(r, audit);
        // Pas de numéro connu : celui que le commerce affiche sur son propre site.
        if (!r.phone && sitePhone) r.phone = sitePhone;
      }),
  );
  const center = city
    ? { lat: city.lat, lng: city.lng, label: city.name }
    : { lat: 46.6, lng: 2.4, label: country.name };
  return {
    source: "sirene",
    center,
    scope: city ? "ville" : "pays",
    where: city ? undefined : country.where,
    total: Math.max(sirene.total, results.length),
    results: kept,
    ...(sirene.coverage && { coverage: sirene.coverage }),
  };
}
