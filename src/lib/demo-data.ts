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
  phonePrefix: string;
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
];

const NAMES: Record<Trade, string[]> = {
  restaurant: [
    "Le Comptoir des Halles", "La Table d'Odette", "Bistrot Saint-Fiacre", "Pizzeria Nonna Bruna",
    "Crêperie Ty Gwenn", "Le Bouchon des Canuts", "La Cantine de Margaux", "Brasserie du Beffroi",
    "L'Ardoise Gourmande", "Le Petit Zinc", "Chez Paulette & Lucien", "Le Jardin de Sésame",
    "La Marmite Bleue", "Osteria Ventidue", "Le Fourneau d'Émile", "Au Coin du Quai",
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
  const hit = cache.get(city.name);
  if (hit) return hit;
  const rnd = seeded(city.name);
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
        const cp = city.postalCodes[Math.floor(rnd() * city.postalCodes.length)];
        const num = String(Math.floor(rnd() * 90 + 10));
        const num2 = String(Math.floor(rnd() * 90 + 10));
        out.push({
          externalId: `demo-${slugify(city.name)}-${trade}-${i}`,
          source: "demo",
          fictitious: true,
          name,
          activity: activityFor(trade, name, rnd),
          trade,
          address: `${Math.floor(rnd() * 120) + 1} ${STREETS[Math.floor(rnd() * STREETS.length)]}`,
          postalCode: cp,
          city: city.name,
          phone: hasPhone ? `${city.phonePrefix} ${num} ${num2}` : null,
          website: hasSite ? `https://www.${slugify(name)}.example` : null,
          ...siteQuality(hasSite, `${city.name}/${name}`),
          lat: Number(lat.toFixed(5)),
          lng: Number(lng.toFixed(5)),
          sourceLabel: "Démo — commerce fictif",
        });
      });
  });
  cache.set(city.name, out);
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
