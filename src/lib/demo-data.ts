import { COUNTRIES, type Country } from "./countries";
import { distanceKm, slugify } from "./geo";
import { activityMatches, guessTrade, isAllTrades } from "./trades";
import type { Business, SiteStatus, Trade } from "./types";

/**
 * Jeu de données FICTIF pour le mode démo.
 * Les noms, adresses, numéros et sites sont inventés :
 * - numéros dans les plages réservées à la fiction par l'ARCEP (ex. 04 65 71 xx xx) ;
 * - sites sur le domaine réservé « .example ».
 */

export interface DemoCity {
  name: string;
  lat: number;
  lng: number;
  postalCodes: string[];
  /** Préfixe de numéros réservés à la fiction ; null hors de France (pas de téléphone inventé). */
  phonePrefix: string | null;
  /** Clé unique (pays + ville) pour les villes ajoutées à la volée. */
  key?: string;
}

export const DEMO_CITIES: DemoCity[] = [
  { name: "Lyon", lat: 45.764, lng: 4.8357, postalCodes: ["69001", "69002", "69003", "69004", "69005", "69006", "69007", "69008", "69009"], phonePrefix: "04 65 71" },
  { name: "Bordeaux", lat: 44.8378, lng: -0.5792, postalCodes: ["33000", "33100", "33200", "33300", "33800"], phonePrefix: "05 36 49" },
  { name: "Nantes", lat: 47.2184, lng: -1.5536, postalCodes: ["44000", "44100", "44200", "44300"], phonePrefix: "02 61 91" },
  { name: "Lille", lat: 50.6292, lng: 3.0573, postalCodes: ["59000", "59160", "59260", "59800"], phonePrefix: "03 53 20" },
  { name: "Toulouse", lat: 43.6047, lng: 1.4442, postalCodes: ["31000", "31100", "31200", "31300", "31400", "31500"], phonePrefix: "05 36 49" },
  { name: "Marseille", lat: 43.2965, lng: 5.3698, postalCodes: ["13001", "13002", "13004", "13005", "13006", "13007", "13008"], phonePrefix: "04 65 71" },
  { name: "Strasbourg", lat: 48.5734, lng: 7.7521, postalCodes: ["67000", "67100", "67200"], phonePrefix: "03 53 20" },
  { name: "Rennes", lat: 48.1173, lng: -1.6778, postalCodes: ["35000", "35200", "35700"], phonePrefix: "02 61 91" },
  { name: "Paris", lat: 48.8566, lng: 2.3522, postalCodes: ["75001", "75003", "75009", "75011", "75015", "75018"], phonePrefix: "01 99 00" },
  { name: "Nice", lat: 43.7102, lng: 7.262, postalCodes: ["06000", "06100", "06200", "06300"], phonePrefix: "04 65 71" },
  { name: "Montpellier", lat: 43.6108, lng: 3.8767, postalCodes: ["34000", "34070", "34080", "34090"], phonePrefix: "04 65 71" },
  { name: "Grenoble", lat: 45.1885, lng: 5.7245, postalCodes: ["38000", "38100"], phonePrefix: "04 65 71" },
];

const NAMES: Record<Trade, string[]> = {
  restaurant: [
    "Le Comptoir des Halles", "La Table d'Odette", "Bistrot Saint-Fiacre", "Pizzeria Nonna Bruna",
    "Crêperie Ty Gwenn", "Le Bouchon des Canuts", "La Cantine de Margaux", "Brasserie du Beffroi",
    "L'Ardoise Gourmande", "Le Petit Zinc", "Chez Paulette & Lucien", "Le Jardin de Sésame",
    "La Marmite Bleue", "Osteria Ventidue", "Le Fourneau d'Émile", "Au Coin du Quai", "Maison Kaito",
  ],
  coiffure: [
    "Atelier Ciseaux d'Or", "Salon Mèche Rebelle", "Barbier des Remparts", "L'Instant Coiffure",
    "Studio Boucle & Brush", "Maison Capilla", "Le Fauteuil Club", "Coiffure Lisa M.",
    "Barber Saint-Jean", "Hair Atelier 27", "Salon Les Cerisiers", "Coupe & Couleur Alma",
  ],
  artisan: [
    "Plomberie Ferrand", "Élec' Services Vidal", "Menuiserie Bertin & Fils", "Peinture Lemaire",
    "Serrurerie Arsène", "Atelier Bois Martel", "Dépannage Chauffage Roussel", "Électricité Ménard",
    "Rénov' Durand", "Plombier Chauffagiste Garnier", "Charpente Lacombe", "Carrelage Moreau",
  ],
};

const ACTIVITIES: Record<Trade, string[]> = {
  restaurant: ["Bistrot", "Restaurant traditionnel", "Pizzeria", "Crêperie", "Cuisine du marché", "Brasserie"],
  coiffure: ["Salon de coiffure", "Barbier", "Coiffure mixte"],
  artisan: ["Plombier", "Électricien", "Menuisier", "Peintre en bâtiment", "Serrurier", "Chauffagiste"],
};

function activityFor(trade: Trade, name: string, rnd: () => number) {
  const n = name.toLowerCase();
  if (trade === "restaurant") {
    if (n.includes("pizz") || n.includes("osteria")) return "Pizzeria";
    if (n.includes("crêp")) return "Crêperie";
    if (n.includes("brasserie")) return "Brasserie";
    if (n.includes("bistrot") || n.includes("zinc") || n.includes("bouchon")) return "Bistrot";
    if (n.includes("kaito")) return "Restaurant japonais";
  }
  if (trade === "coiffure" && (n.includes("barb"))) return "Barbier";
  if (trade === "artisan") {
    if (n.includes("plomb")) return "Plombier";
    if (n.includes("élec")) return "Électricien";
    if (n.includes("menuis") || n.includes("bois") || n.includes("charpente")) return "Menuisier";
    if (n.includes("peinture")) return "Peintre en bâtiment";
    if (n.includes("serrur")) return "Serrurier";
    if (n.includes("chauff")) return "Chauffagiste";
    if (n.includes("carrel")) return "Carreleur";
  }
  const list = ACTIVITIES[trade];
  return list[Math.floor(rnd() * list.length)];
}

const STREETS = [
  "rue des Tanneurs", "rue du Marché", "avenue des Tilleuls", "place de la Fontaine", "rue des Orfèvres",
  "quai des Mariniers", "rue de la Poste", "boulevard des Platanes", "rue du Moulin", "impasse des Lilas",
  "rue des Jardins", "cours des Halles", "rue Neuve", "rue du Four", "chemin des Vignes", "rue de l'Église",
];

function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rnd: () => number) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ISSUES = [
  "Introuvable sur la première page de recherche",
  "Non adapté aux téléphones",
  "Design daté",
  "Site lent à charger",
  "Pas de connexion sécurisée (https)",
  "Aucune description pour les moteurs de recherche",
  "Horaires et coordonnées absents",
];

/** Qualité fictive du site d'un commerce de démo (tirage stable, propre à chaque commerce). */
function siteQuality(hasSite: boolean, key: string): { siteStatus: SiteStatus; siteIssues: string[] } {
  if (!hasSite) return { siteStatus: "aucun", siteIssues: [] };
  const rnd = seeded(`site/${key}`);
  if (rnd() < 0.35) return { siteStatus: "correct", siteIssues: [] };
  return { siteStatus: "faible", siteIssues: shuffle(ISSUES, rnd).slice(0, 2 + Math.floor(rnd() * 2)) };
}

const cache = new Map<string, Omit<Business, "distanceKm">[]>();

export function demoBusinessesFor(city: DemoCity): Omit<Business, "distanceKm">[] {
  const key = city.key ?? city.name;
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 500) cache.clear();
  const rnd = seeded(key);
  const counts: Record<Trade, number> = { restaurant: 10, coiffure: 8, artisan: 8 };
  const out: Omit<Business, "distanceKm">[] = [];
  (Object.keys(counts) as Trade[]).forEach((trade) => {
    shuffle(NAMES[trade], rnd)
      .slice(0, counts[trade])
      .forEach((name, i) => {
        const angle = rnd() * Math.PI * 2;
        const dist = Math.sqrt(rnd()) * 13; // km
        const lat = city.lat + (dist / 111) * Math.cos(angle);
        const lng = city.lng + (dist / (111 * Math.cos((city.lat * Math.PI) / 180))) * Math.sin(angle);
        const hasSite = rnd() < 0.5;
        const hasPhone = rnd() > 0.15;
        const cp = city.postalCodes[Math.floor(rnd() * Math.max(1, city.postalCodes.length))] ?? "";
        const num = String(Math.floor(rnd() * 90 + 10));
        const num2 = String(Math.floor(rnd() * 90 + 10));
        out.push({
          externalId: `demo-${slugify(key)}-${trade}-${i}`,
          source: "demo",
          fictitious: true,
          name,
          activity: activityFor(trade, name, rnd),
          trade,
          address: `${Math.floor(rnd() * 120) + 1} ${STREETS[Math.floor(rnd() * STREETS.length)]}`,
          postalCode: cp,
          city: city.name,
          phone: hasPhone && city.phonePrefix ? `${city.phonePrefix} ${num} ${num2}` : null,
          website: hasSite ? `https://www.${slugify(name)}.example` : null,
          ...siteQuality(hasSite, `${key}/${name}`),
          lat: Number(lat.toFixed(5)),
          lng: Number(lng.toFixed(5)),
          sourceLabel: "Démo — commerce fictif",
        });
      });
  });
  cache.set(key, out);
  return out;
}

export function findDemoCity(query: string): DemoCity | null {
  const q = query.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (!q) return null;
  if (/^\d{2,5}$/.test(q)) {
    return (
      DEMO_CITIES.find((c) => c.postalCodes.includes(q)) ??
      DEMO_CITIES.find((c) => c.postalCodes.some((cp) => cp.startsWith(q))) ??
      null
    );
  }
  return DEMO_CITIES.find((c) => c.name.toLowerCase().startsWith(q)) ?? null;
}

/** Filtre par métier en texte libre : activité précise d'abord, famille de métiers sinon. */
function filterByTrade<T extends { activity: string; trade: Trade }>(list: T[], text: string): T[] {
  if (isAllTrades(text)) return list;
  const exact = list.filter((b) => activityMatches(text, b.activity));
  if (exact.length) return exact;
  const trade = guessTrade(text);
  return trade ? list.filter((b) => b.trade === trade) : [];
}

const FRANCE = { lat: 46.6, lng: 2.45, label: "France" };
const isFrance = (q: string) => /^(france|fr|toute la france|partout)$/i.test(q.trim());

export function searchDemo(query: string, radiusKm: number, trade: string) {
  // Pays entier : on rassemble toutes les villes de démo.
  if (isFrance(query)) {
    const all = DEMO_CITIES.flatMap((city) =>
      demoBusinessesFor(city)
        .map((b) => ({ ...b, distanceKm: Number(distanceKm(city, b).toFixed(1)) }))
        .filter((b) => b.distanceKm <= radiusKm),
    );
    const results = filterByTrade(all, trade).sort((a, b) => a.distanceKm - b.distanceKm);
    return { center: FRANCE, scope: "pays" as const, results };
  }
  const city = findDemoCity(query);
  if (!city) return null;
  const near = demoBusinessesFor(city)
    .map((b) => ({ ...b, distanceKm: Number(distanceKm(city, b).toFixed(1)) }))
    .filter((b) => b.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  return { center: { lat: city.lat, lng: city.lng, label: city.name }, scope: "ville" as const, results: filterByTrade(near, trade) };
}

/** Numéros réservés à la fiction par l'ARCEP, selon la zone téléphonique du département. */
const ZONES: [string, string][] = [
  ["01 99 00", "75 77 78 91 92 93 94 95"],
  ["02 61 91", "14 18 22 27 28 29 35 36 37 41 44 45 49 50 53 56 61 72 76 85 97"],
  ["03 53 20", "02 08 10 21 25 39 51 52 54 55 57 58 59 60 62 67 68 70 71 80 88 89 90"],
  ["04 65 71", "01 03 04 05 06 07 11 13 15 20 26 30 34 38 42 43 48 63 66 69 73 74 83 84"],
];
export const fictionPhonePrefix = (postalCode: string | undefined) =>
  ZONES.find(([, deps]) => postalCode && deps.split(" ").includes(postalCode.slice(0, 2)))?.[0] ?? "05 36 49";

/** Commerces fictifs autour d'une ville quelconque (trouvée par le géocodage). */
export function demoAround(city: DemoCity, radiusKm: number, trade: string) {
  const near = demoBusinessesFor(city)
    .map((b) => ({ ...b, distanceKm: Number(distanceKm(city, b).toFixed(1)) }))
    .filter((b) => b.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  return { center: { lat: city.lat, lng: city.lng, label: city.name }, scope: "ville" as const, results: filterByTrade(near, trade) };
}

/** Villes repères d'un pays, pour la vue « pays entier ». */
export function demoCitiesOf(country: Country): DemoCity[] {
  if (country.code === "fr") return DEMO_CITIES;
  return country.cities.map(([name, lat, lng]) => ({ name, lat, lng, postalCodes: [], phonePrefix: null, key: `${country.code}/${name}` }));
}

/** Pays entier : on rassemble ses villes repères. */
export function demoCountry(country: Country, radiusKm: number, trade: string) {
  const cities = demoCitiesOf(country);
  const all = cities.flatMap((city) =>
    demoBusinessesFor(city)
      .map((b) => ({ ...b, distanceKm: Number(distanceKm(city, b).toFixed(1)) }))
      .filter((b) => b.distanceKm <= radiusKm),
  );
  const lat = cities.reduce((n, c) => n + c.lat, 0) / cities.length;
  const lng = cities.reduce((n, c) => n + c.lng, 0) / cities.length;
  const center = country.code === "fr" ? FRANCE : { lat, lng, label: country.name };
  return { center, scope: "pays" as const, where: country.where, results: filterByTrade(all, trade).sort((a, b) => a.distanceKm - b.distanceKm) };
}

export const COUNTRY_NAMES = COUNTRIES.map((c) => c.name);
