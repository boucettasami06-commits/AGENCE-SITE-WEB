import "server-only";
import type { Country } from "../countries";
import { isAllTrades } from "../trades";
import type { Business, Presence, Trade } from "../types";
import { addPlatform } from "../platforms";
import { auditSite } from "./audit";

/**
 * Commerces réels issus d'OpenStreetMap (API Overpass, sans clé).
 * La base est tenue par des contributeurs : elle est très fournie mais pas
 * exhaustive, et un commerce sans site renseigné peut tout de même en avoir un.
 */

const MIRRORS = [
  "https://overpass.openstreetmap.fr/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
/** Nombre de commerces renvoyés au plus (les plus proches du centre). */
const KEEP = 3000;
const FETCH_MAX = 25000;
const BUSY = "La base de commerces est momentanément saturée. Réessayez dans un instant.";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

type Tags = Record<string, string>;

const CRAFTS = "plumber|electrician|carpenter|joiner|painter|locksmith|hvac|tiler|roofer|builder|bricklayer|plasterer|glaziery|gardener|stonemason|floorer|insulation|handyman";
const FOOD = "restaurant|fast_food|cafe|bar|pub";
const FOODS = `[amenity~"^(${FOOD})$"]`;

interface Rule {
  /** Filtres OpenStreetMap larges (par catégorie). */
  base: string[];
  /** Tri fin fait de notre côté, sur le nom et les étiquettes. */
  test?: (t: Tags) => boolean;
  /** Équivalent du tri fin côté serveur, pour un pays entier. */
  narrow?: string[];
  broad?: boolean;
}

const food = (cuisine: RegExp, name: RegExp, cq: string, nq: string): Rule => ({
  base: [FOODS],
  test: (t) => cuisine.test(t.cuisine ?? "") || name.test(t.name ?? ""),
  narrow: [`${FOODS}[cuisine~"${cq}",i]`, `${FOODS}[name~"${nq}",i]`],
});
const tag = (...base: string[]): Rule => ({ base });

/** Mot saisi → catégories OpenStreetMap. Le premier motif reconnu l'emporte. */
const BODY = /carross|t[oô]lerie|d[eé]bossel/i;
const DETAIL = /detailing|esth[eé]tique auto|lavage/i;
const bodyShop = (t: Tags) => BODY.test(t.name ?? "") || (t["service:vehicle:body_repair"] === "yes" && !/garage/i.test(t.name ?? ""));

const RULES: [RegExp, Rule][] = [
  // Automobile : placés en tête pour ne pas être pris par un motif plus général (« esthétique », « peinture »…).
  [/carross|debossel|tolerie|peinture auto/, {
    base: ["[shop=car_repair]"],
    test: (t) => BODY.test(t.name ?? "") || t["service:vehicle:body_repair"] === "yes" || t["service:vehicle:painting"] === "yes",
    narrow: ['[shop=car_repair][name~"carross|t[oô]lerie|d[eé]bossel",i]', '[shop=car_repair]["service:vehicle:body_repair"=yes]'],
  }],
  [/concession|vente de voiture|voitures? (neuves?|d ?occasion)|showroom auto|mandataire auto/, tag("[shop=car]")],
  [/location de (voiture|vehicule|camion|utilitaire|fourgon)|louer une voiture|loueur|voiture de location/, tag("[amenity=car_rental]")],
  [/detailing|lavage|nettoyage (auto|voiture)|car ?wash|esthetique auto/, tag("[amenity=car_wash]", '[shop~"^(car_repair|car)$"][name~"detailing|esth[eé]tique auto|lavage",i]')],
  [/controle tech/, tag("[amenity=vehicle_inspection]")],
  [/pneu/, tag("[shop=tyres]")],
  [/^motos?$|magasin de motos?|scooter|concession moto/, tag("[shop=motorcycle]")],
  [/pieces? (auto|detachee)/, tag("[shop=car_parts]")],
  [/barb/, {
    base: ["[shop=hairdresser]", "[shop=barber]"],
    test: (t) => t.shop === "barber" || /barb/i.test(t.name ?? "") || /barber/i.test(t.hairdresser ?? ""),
    narrow: ['[shop=hairdresser][name~"barb",i]', '[shop=hairdresser][hairdresser~"barber",i]', "[shop=barber]"],
  }],
  [/coiff|hair|salon/, tag("[shop=hairdresser]", "[shop=barber]")],
  [/esthet|beaut|ongl|manucur/, tag("[shop=beauty]")],
  [/pizz/, food(/pizza/i, /pizz/i, "pizza", "pizz")],
  [/crep/, food(/crepe/i, /cr[eêé]p/i, "crepe", "cr[eêé]p")],
  [/kebab/, food(/kebab/i, /kebab/i, "kebab", "kebab")],
  [/burger/, food(/burger/i, /burger/i, "burger", "burger")],
  [/sushi|japon/, food(/sushi|japanese/i, /sushi/i, "sushi|japanese", "sushi")],
  [/bistro|brasserie/, { base: [FOODS], test: (t) => /bistro|brasserie/i.test(t.name ?? ""), narrow: [`${FOODS}[name~"bistro|brasserie",i]`] }],
  [/boulang|patiss/, tag('[shop~"^(bakery|pastry)$"]')],
  [/traiteur/, tag("[craft=caterer]", "[shop=deli]")],
  [/snack|fast/, tag("[amenity=fast_food]")],
  [/^cafes?$|salon de the/, tag("[amenity=cafe]")],
  [/^bars?$|^pubs?$/, tag('[amenity~"^(bar|pub)$"]')],
  [/restau|resto|cuisine|table/, tag("[amenity=restaurant]")],
  [/plomb/, tag("[craft=plumber]")],
  [/electric/, tag("[craft=electrician]")],
  [/menuis/, tag('[craft~"^(joiner|carpenter)$"]')],
  [/charpent/, tag("[craft=carpenter]")],
  [/peint/, tag("[craft=painter]")],
  [/serrur/, tag("[craft=locksmith]")],
  [/chauffag|climat/, tag("[craft=hvac]")],
  [/carrel/, tag("[craft=tiler]")],
  [/couvreur|toiture/, tag("[craft=roofer]")],
  [/macon|batiment|renov/, tag('[craft~"^(builder|bricklayer|stonemason)$"]')],
  [/artisan|depann/, tag(`[craft~"^(${CRAFTS})$"]`)],
  [/fleur/, tag("[shop=florist]")],
  [/tatou|tattoo|piercing/, tag('[shop~"^(tattoo|piercing)$"]')],
  [/massag|spa/, tag("[shop=massage]", "[leisure=spa]")],
  [/pressing|laverie/, tag('[shop~"^(dry_cleaning|laundry)$"]')],
  [/epicer|superette/, tag('[shop~"^(convenience|greengrocer)$"]')],
  [/immobil/, tag("[office=estate_agent]", "[shop=estate_agent]")],
  [/photograph/, tag("[craft=photographer]", "[shop=photo]")],
  [/bijou/, tag("[shop=jewelry]")],
  [/librair/, tag("[shop=books]")],
  [/veterin/, tag("[amenity=veterinary]")],
  [/dentist/, tag("[amenity=dentist]")],
  [/paysag|jardin/, tag("[craft=gardener]")],
  [/auto.?ecole/, tag("[amenity=driving_school]")],
  [/bouch|charcut/, tag("[shop=butcher]")],
  [/garag|mecan/, tag("[shop=car_repair]")],
  [/pharmac/, tag("[amenity=pharmacy]")],
  [/optic/, tag("[shop=optician]")],
  [/vetement|pret a porter/, tag("[shop=clothes]")],
  [/^(boutiques?|commerces?|magasins?)$/, { base: ["[shop]"], broad: true }],
];
const ALL: Rule = { base: ["[shop]", "[craft]", FOODS], broad: true };

const ACCENTS: Record<string, string> = { a: "[aàâä]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", c: "[cç]" };

function ruleFor(trade: string): Rule {
  if (isAllTrades(trade)) return ALL;
  const t = norm(trade);
  const rule = RULES.find(([re]) => re.test(t));
  if (rule) return rule[1];
  // Mot inconnu : on le cherche dans le nom des commerces.
  const word = t.replace(/[^a-z0-9 ]/g, "").replace(/s$/, "").slice(0, 30);
  if (word.length < 3) return ALL;
  const re = word.replace(/[aeiouc]/g, (ch) => ACCENTS[ch]);
  const js = new RegExp(re, "i");
  return { base: ALL.base, test: (t) => js.test(t.name ?? ""), narrow: [`[~"^(shop|craft|amenity|office)$"~"."][name~"${re}",i]`] };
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
  car: "Concessionnaire", car_rental: "Location de véhicules", car_wash: "Lavage auto", vehicle_inspection: "Contrôle technique",
  tyres: "Pneumatiques", motorcycle: "Magasin de motos", car_parts: "Pièces auto",
};
const CUISINES: [RegExp, string][] = [[/pizza/, "Pizzeria"], [/crepe/, "Crêperie"], [/kebab/, "Kebab"], [/burger/, "Burger"], [/sushi/, "Restaurant japonais"]];

function activityOf(t: Tags): string {
  const kind = t.shop ?? t.craft ?? t.amenity ?? t.office ?? t.leisure ?? "";
  if (kind === "hairdresser" && (/barb/i.test(t.name ?? "") || /barber/i.test(t.hairdresser ?? ""))) return "Barbier";
  // Automobile : une carrosserie ou un atelier de detailing sont rangés sous « garage » dans OpenStreetMap.
  if (kind === "car_repair" || kind === "car") {
    if (DETAIL.test(t.name ?? "")) return "Detailing";
    if (kind === "car_repair" && bodyShop(t)) return "Carrosserie";
  }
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

/** Comptes de réseaux sociaux renseignés dans OpenStreetMap. */
function socialOf(t: Tags) {
  const link = (v: string | undefined, host: string) => {
    const x = (v ?? "").split(";")[0].trim();
    if (!x) return undefined;
    return /^https?:\/\//.test(x) ? x : `https://www.${host}/${x.replace(/^@/, "")}`;
  };
  const out = { instagram: link(t["contact:instagram"] ?? t.instagram, "instagram.com"), facebook: link(t["contact:facebook"] ?? t.facebook, "facebook.com"), tiktok: link(t["contact:tiktok"], "tiktok.com") };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v));
}

/** Réseaux, e-mail, horaires et marque déclarés dans OpenStreetMap, avec leur origine. */
function enrichOf(t: Tags, phone: boolean, website: boolean): Presence {
  const now = new Date().toISOString();
  const out: Presence = socialOf(t);
  const linkedin = (t["contact:linkedin"] ?? "").split(";")[0].trim();
  if (/^https:\/\/([a-z]+\.)?linkedin\.com\//.test(linkedin)) out.linkedin = linkedin;
  const email = (t.email ?? t["contact:email"] ?? "").split(";")[0].trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) out.email = email;
  const hours = (t.opening_hours ?? "").trim();
  if (hours) out.hours = { raw: hours.slice(0, 400), source: "osm", checkedAt: t["check_date:opening_hours"] ?? t.check_date ?? now };
  // Liens de réservation ou de commande déclarés (site, « booking », « reservation:url »…).
  for (const [k, v] of Object.entries(t)) {
    if (!/(^|:)(website|url|booking|reservation)(:|$)/.test(k) || typeof v !== "string") continue;
    for (const one of v.split(";")) {
      const x = one.trim();
      if (/^https?:\/\//i.test(x)) addPlatform(x, out, "osm");
    }
  }
  if (t.brand || t["brand:wikidata"]) out.org = { ...(t.brand && { brand: t.brand.slice(0, 80) }), ...(t["brand:wikidata"] && { brandWikidata: t["brand:wikidata"] }), checkedAt: now };
  const origins: NonNullable<Presence["origins"]> = {};
  for (const k of ["instagram", "facebook", "tiktok", "linkedin", "email"] as const) if (out[k]) origins[k] = "osm";
  if (phone) origins.phone = "osm";
  if (website) origins.website = "osm";
  if (Object.keys(origins).length) out.origins = origins;
  return out;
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

async function overpass(query: string, seconds: number, quick = false): Promise<Element[]> {
  // En complément d'une autre source, on n'attend pas : la liste est déjà affichée, ce complément arrive en arrière-plan (24 secondes au plus).
  const deadline = Date.now() + (quick ? 24 : seconds + 45) * 1000;
  // Deux tours sur les serveurs : ils refusent parfois une requête quand ils sont chargés.
  for (let attempt = 0; attempt < MIRRORS.length * 2; attempt++) {
    const base = MIRRORS[attempt % MIRRORS.length];
    const left = deadline - Date.now();
    if (left < (quick ? 1500 : 5000)) break;
    try {
      const res = await fetch(base, {
        method: "POST",
        headers: { "User-Agent": "recherche-commerces/1.0", Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(Math.min(quick ? 11000 : (seconds + 8) * 1000, left)),
        cache: "no-store",
      });
      if (!res.ok) {
        console.warn(`[osm] ${new URL(base).host} a répondu ${res.status}`);
        if (!quick && attempt >= MIRRORS.length - 1) await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      const text = await res.text();
      if (!text.startsWith("{")) {
        console.warn(`[osm] ${new URL(base).host} : réponse inattendue ${text.replace(/\s+/g, " ").slice(0, 300)}`);
        continue;
      }
      const data = JSON.parse(text) as { elements?: Element[]; remark?: string };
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

const CONTACT_TAGS = ["phone", "contact:phone", "contact:mobile"];

export interface OsmArea {
  /** Ville trouvée : recherche dans un rayon. Sinon, tout le pays. */
  city: { name: string; lat: number; lng: number } | null;
  country: Country;
  radiusKm: number;
}

/** `quick` : une tentative courte et sans analyse des sites (complément d'une autre source). */
export async function searchOsm(area: OsmArea, trade: string, quick = false) {
  const rule = ruleFor(trade);
  const { city, country } = area;
  if (!city && (rule.broad || (rule.base === ALL.base && !rule.narrow))) {
    throw new Error("Pour un pays entier, précisez un type de commerce (ex. barbier) ou indiquez une ville.");
  }
  const seconds = city ? 30 : 50;
  const zone = city ? `(around:${Math.round(area.radiusKm * 1000)},${city.lat},${city.lng})` : "(area.a)";
  // Autour d'une ville : catégories entières, tri fin de notre côté. Pays entier : tri fin côté serveur.
  const base = city ? rule.base : (rule.narrow ?? rule.base);
  // En complément d'une autre source, seuls les commerces qui affichent un moyen de contact nous intéressent :
  // la requête est bien plus légère et aboutit plus souvent.
  const filters = quick ? base.flatMap((f) => CONTACT_TAGS.map((t) => `${f}["${t}"]`)) : base;
  const query =
    `[out:json][timeout:${seconds}];` +
    (city ? "" : `area["ISO3166-1"="${country.code.toUpperCase()}"][admin_level=2]->.a;`) +
    `(${filters.map((f) => `nwr${f}${zone};`).join("")})->.r;` +
    (city ? `.r out center tags ${FETCH_MAX};` : `.r out count;.r out center tags ${KEEP};`);
  const elements = await overpass(query, quick ? 20 : seconds, quick);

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
    if (city && rule.test && !rule.test(t)) continue;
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
      presence: enrichOf(t, Boolean(phone), Boolean(website)),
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
  if (!quick) await Promise.all(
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
    total: city ? results.length : Math.max(total, kept.length),
    results: kept,
  };
}

/**
 * Données ouvertes d'un établissement déjà enregistré (identifiant « osm-n123 »), relues à la demande :
 * horaires, marque, e-mail et réseaux déclarés. Null si l'élément n'existe plus ou si le service ne répond pas.
 */
export async function osmElement(externalId: string): Promise<{ presence: Presence; phone: string | null; website: string | null } | null> {
  const m = /^osm-([nwr])(\d+)$/.exec(externalId);
  if (!m) return null;
  const type = { n: "node", w: "way", r: "relation" }[m[1] as "n" | "w" | "r"];
  try {
    const els = await overpass(`[out:json][timeout:15];${type}(${m[2]});out tags;`, 15, true);
    const t = els[0]?.tags;
    if (!t) return null;
    const phone = (t.phone ?? t["contact:phone"] ?? t["contact:mobile"] ?? "").split(";")[0].trim() || null;
    const website = websiteOf(t);
    return { presence: enrichOf(t, Boolean(phone), Boolean(website)), phone, website };
  } catch {
    return null;
  }
}
