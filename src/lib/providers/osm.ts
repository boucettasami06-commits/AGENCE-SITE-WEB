import "server-only";
import type { Country } from "../countries";
import { isAllTrades } from "../trades";
import type { Business, Trade } from "../types";
import { auditSite } from "./audit";

/**
 * Commerces réels issus d'OpenStreetMap (API Overpass, sans clé).
 * La base est tenue par des contributeurs : elle est très fournie mais pas
 * exhaustive, et un commerce sans site renseigné peut tout de même en avoir un.
 */

const MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
/** Nombre de commerces renvoyés au plus (les plus proches du centre). */
const KEEP = 3000;
const FETCH_MAX = 25000;
const BUSY = "La base de commerces est momentanément saturée. Réessayez dans un instant.";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

const CRAFTS = "plumber|electrician|carpenter|joiner|painter|locksmith|hvac|tiler|roofer|builder|bricklayer|plasterer|glaziery|gardener|stonemason|floorer|insulation|handyman";
const FOOD = "restaurant|fast_food|cafe|bar|pub";
const food = (cuisine: string, name: string) => [
  `[amenity~"^(${FOOD})$"][cuisine~"${cuisine}",i]`,
  `[amenity~"^(${FOOD})$"][name~"${name}",i]`,
];

/** Mot saisi → filtres OpenStreetMap. Le premier motif reconnu l'emporte. */
const RULES: [RegExp, string[]][] = [
  [/barb/, ['[shop=hairdresser][name~"barb",i]', '[shop=hairdresser][hairdresser~"barber",i]', "[shop=barber]"]],
  [/coiff|hair|salon/, ["[shop=hairdresser]"]],
  [/esthet|beaut|ongl|manucur/, ["[shop=beauty]"]],
  [/pizz/, food("pizza", "pizz")],
  [/crep/, food("crepe", "cr[eêé]p")],
  [/kebab/, food("kebab", "kebab")],
  [/burger/, food("burger", "burger")],
  [/sushi|japon/, food("sushi|japanese", "sushi")],
  [/bistro|brasserie/, [`[amenity~"^(${FOOD})$"][name~"bistro|brasserie",i]`]],
  [/boulang|patiss/, ['[shop~"^(bakery|pastry)$"]']],
  [/traiteur/, ["[craft=caterer]", "[shop=deli]"]],
  [/snack|fast/, ["[amenity=fast_food]"]],
  [/^cafes?$|salon de the/, ["[amenity=cafe]"]],
  [/^bars?$|^pubs?$/, ['[amenity~"^(bar|pub)$"]']],
  [/restau|resto|cuisine|table/, ["[amenity=restaurant]"]],
  [/plomb/, ["[craft=plumber]"]],
  [/electric/, ["[craft=electrician]"]],
  [/menuis/, ['[craft~"^(joiner|carpenter)$"]']],
  [/charpent/, ["[craft=carpenter]"]],
  [/peint/, ["[craft=painter]"]],
  [/serrur/, ["[craft=locksmith]"]],
  [/chauffag|climat/, ["[craft=hvac]"]],
  [/carrel/, ["[craft=tiler]"]],
  [/couvreur|toiture/, ["[craft=roofer]"]],
  [/macon|batiment|renov/, ['[craft~"^(builder|bricklayer|stonemason)$"]']],
  [/artisan|depann/, [`[craft~"^(${CRAFTS})$"]`]],
  [/fleur/, ["[shop=florist]"]],
  [/tatou|tattoo|piercing/, ['[shop~"^(tattoo|piercing)$"]']],
  [/massag|spa/, ['[shop=massage]', '[leisure=spa]']],
  [/pressing|laverie/, ['[shop~"^(dry_cleaning|laundry)$"]']],
  [/epicer|superette/, ['[shop~"^(convenience|greengrocer)$"]']],
  [/immobil/, ["[office=estate_agent]", "[shop=estate_agent]"]],
  [/photograph/, ["[craft=photographer]", "[shop=photo]"]],
  [/bijou/, ["[shop=jewelry]"]],
  [/librair/, ["[shop=books]"]],
  [/veterin/, ["[amenity=veterinary]"]],
  [/dentist/, ["[amenity=dentist]"]],
  [/paysag|jardin/, ['[craft=gardener]']],
  [/auto.?ecole/, ["[amenity=driving_school]"]],
  [/bouch|charcut/, ["[shop=butcher]"]],
  [/garag|mecan/, ["[shop=car_repair]"]],
  [/pharmac/, ["[amenity=pharmacy]"]],
  [/optic/, ["[shop=optician]"]],
  [/vetement|pret a porter/, ["[shop=clothes]"]],
  [/^(boutiques?|commerces?|magasins?)$/, ["[shop]"]],
];
const ALL = ["[shop]", "[craft]", `[amenity~"^(${FOOD})$"]`];

const ACCENTS: Record<string, string> = { a: "[aàâä]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", c: "[cç]" };

function filtersFor(trade: string): { filters: string[]; broad: boolean } {
  if (isAllTrades(trade)) return { filters: ALL, broad: true };
  const t = norm(trade);
  const rule = RULES.find(([re]) => re.test(t));
  if (rule) return { filters: rule[1], broad: rule[1][0] === "[shop]" };
  // Mot inconnu : on le cherche dans le nom des commerces.
  const word = t.replace(/[^a-z0-9 ]/g, "").replace(/s$/, "").slice(0, 30);
  if (word.length < 3) return { filters: ALL, broad: true };
  const re = word.replace(/[aeiouc]/g, (ch) => ACCENTS[ch]);
  return { filters: [`[name~"${re}",i][~"^(shop|craft|amenity|office)$"~"."]`], broad: false };
}

const LABELS: Record<string, string> = {
  hairdresser: "Salon de coiffure", barber: "Barbier", beauty: "Institut de beauté",
  restaurant: "Restaurant", fast_food: "Restauration rapide", cafe: "Café", bar: "Bar", pub: "Bar",
  bakery: "Boulangerie", pastry: "Pâtisserie", deli: "Traiteur", caterer: "Traiteur", butcher: "Boucherie",
  plumber: "Plombier", electrician: "Électricien", carpenter: "Charpentier", joiner: "Menuisier", painter: "Peintre",
  locksmith: "Serrurier", hvac: "Chauffagiste", tiler: "Carreleur", roofer: "Couvreur", builder: "Maçon",
  bricklayer: "Maçon", stonemason: "Tailleur de pierre", plasterer: "Plâtrier", glaziery: "Vitrier", gardener: "Paysagiste",
  florist: "Fleuriste", car_repair: "Garage", pharmacy: "Pharmacie", optician: "Opticien", clothes: "Boutique de vêtements",
  shoes: "Chaussures", jewelry: "Bijouterie", supermarket: "Supermarché", convenience: "Épicerie", greengrocer: "Primeur",
  books: "Librairie", tattoo: "Tatoueur", piercing: "Piercing", spa: "Spa", veterinary: "Vétérinaire", dentist: "Dentiste", driving_school: "Auto-école", photo: "Photographe", massage: "Salon de massage", dry_cleaning: "Pressing", laundry: "Laverie",
  bicycle: "Magasin de vélos", estate_agent: "Agence immobilière", insurance: "Assurance", photographer: "Photographe",
};
const CUISINES: [RegExp, string][] = [[/pizza/, "Pizzeria"], [/crepe/, "Crêperie"], [/kebab/, "Kebab"], [/burger/, "Burger"], [/sushi/, "Restaurant japonais"]];

type Tags = Record<string, string>;

function activityOf(t: Tags): string {
  const kind = t.shop ?? t.craft ?? t.amenity ?? t.office ?? t.leisure ?? "";
  if (kind === "hairdresser" && (/barb/i.test(t.name ?? "") || /barber/i.test(t.hairdresser ?? ""))) return "Barbier";
  if (t.amenity && t.cuisine) {
    const c = CUISINES.find(([re]) => re.test(t.cuisine));
    if (c) return c[1];
  }
  return LABELS[kind] ?? (t.craft ? "Artisan" : t.shop ? "Commerce" : "Établissement");
}

/** Modèle de site proposé pour ce commerce. */
function tradeOf(t: Tags): Trade {
  if (t.shop === "hairdresser" || t.shop === "barber" || t.shop === "beauty") return "coiffure";
  if (/^(restaurant|fast_food|cafe|bar|pub)$/.test(t.amenity ?? "") || /^(bakery|pastry|deli|butcher)$/.test(t.shop ?? "") || t.craft === "caterer") return "restaurant";
  return "artisan";
}

function websiteOf(t: Tags): string | null {
  const raw = (t.website ?? t["contact:website"] ?? t.url ?? t["contact:facebook"] ?? "").split(";")[0].trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  return /^[\w-]+(\.[\w-]+)+/.test(raw) ? `https://${raw}` : null;
}

interface Element {
  type: "node" | "way" | "relation" | "count";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Tags;
}

async function overpass(query: string, seconds: number): Promise<Element[]> {
  const deadline = Date.now() + (seconds + 45) * 1000;
  // Deux tours sur les serveurs : ils refusent parfois une requête quand ils sont chargés.
  for (let attempt = 0; attempt < MIRRORS.length * 2; attempt++) {
    const base = MIRRORS[attempt % MIRRORS.length];
    const left = deadline - Date.now();
    if (left < 5000) break;
    try {
      const res = await fetch(base, {
        method: "POST",
        headers: { "User-Agent": "recherche-commerces/1.0", Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(Math.min((seconds + 8) * 1000, left)),
        cache: "no-store",
      });
      if (!res.ok) {
        console.warn(`[osm] ${new URL(base).host} a répondu ${res.status}`);
        if (attempt >= MIRRORS.length - 1) await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      const data = (await res.json()) as { elements?: Element[]; remark?: string };
      if (data.remark && /timed out|out of memory/i.test(data.remark)) {
        throw Object.assign(new Error("Zone trop vaste pour cette recherche : indiquez une ville."), { final: true });
      }
      return data.elements ?? [];
    } catch (e) {
      if ((e as { final?: boolean }).final) throw e;
      console.warn(`[osm] ${new URL(base).host} : ${(e as Error).message}`);
    }
  }
  throw new Error(BUSY);
}

const toRad = (d: number) => (d * Math.PI) / 180;
function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const h = Math.sin(toRad(b.lat - a.lat) / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export interface OsmArea {
  /** Ville trouvée : recherche dans un rayon. Sinon, tout le pays. */
  city: { name: string; lat: number; lng: number } | null;
  country: Country;
  radiusKm: number;
}

export async function searchOsm(area: OsmArea, trade: string) {
  const { filters, broad } = filtersFor(trade);
  const { city, country } = area;
  if (!city && broad) {
    throw new Error("Pour un pays entier, précisez un type de commerce (ex. barbier) ou indiquez une ville.");
  }
  const seconds = city ? 30 : 50;
  const zone = city ? `(around:${Math.round(area.radiusKm * 1000)},${city.lat},${city.lng})` : "(area.a)";
  const query =
    `[out:json][timeout:${seconds}];` +
    (city ? "" : `area["ISO3166-1"="${country.code.toUpperCase()}"][admin_level=2]->.a;`) +
    `(${filters.map((f) => `nwr[name]${f}${zone};`).join("")})->.r;.r out count;.r out center tags ${city ? FETCH_MAX : KEEP};`;
  const elements = await overpass(query, seconds);

  let total = 0;
  const seen = new Set<string>();
  const results: Business[] = [];
  for (const el of elements) {
    if (el.type === "count") {
      total = Number(el.tags?.total ?? 0);
      continue;
    }
    const t = el.tags;
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    if (!t?.name || lat == null || lng == null) continue;
    const id = `osm-${el.type[0]}${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const activity = activityOf(t);
    const website = websiteOf(t);
    const phone = (t.phone ?? t["contact:phone"] ?? t["contact:mobile"] ?? "").split(";")[0].trim() || null;
    results.push({
      externalId: id,
      source: "osm",
      fictitious: false,
      name: t.name.slice(0, 120),
      activity,
      trade: tradeOf(t),
      address: [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ").slice(0, 160),
      postalCode: t["addr:postcode"] ?? "",
      city: t["addr:city"] ?? city?.name ?? "",
      phone,
      website,
      siteStatus: website ? "correct" : "aucun",
      siteIssues: [],
      lat,
      lng,
      distanceKm: city ? Number(km(city, { lat, lng }).toFixed(1)) : 0,
      sourceLabel: "OpenStreetMap",
    });
  }

  if (city) results.sort((a, b) => a.distanceKm - b.distanceKm);
  const kept = results.slice(0, KEEP);
  // Analyse de la page d'accueil des premiers commerces qui ont un site.
  await Promise.all(
    kept
      .filter((r) => r.website)
      .slice(0, 30)
      .map(async (r) => Object.assign(r, await auditSite(r.website!))),
  );
  const center = city
    ? { lat: city.lat, lng: city.lng, label: city.name }
    : {
        lat: kept.length ? kept.reduce((n, r) => n + r.lat, 0) / kept.length : country.cities[0]?.[1] ?? 46.6,
        lng: kept.length ? kept.reduce((n, r) => n + r.lng, 0) / kept.length : country.cities[0]?.[2] ?? 2.4,
        label: country.name,
      };
  return {
    center,
    scope: city ? ("ville" as const) : ("pays" as const),
    where: city ? undefined : country.where,
    total: Math.max(total, kept.length),
    results: kept,
  };
}
