import { DEMO_CITIES } from "../demo-data";
import type { Business, Trade } from "../types";

/**
 * Arrivée de prospects simulée, pour les comptes de test de l'environnement bêta.
 * Tous les commerces sont FICTIFS et marqués comme tels (drapeau « fictif », source « démo », mention dans le nom) :
 * numéros dans les plages réservées à la fiction par l'ARCEP, sites sur le domaine réservé « .example »,
 * comptes de réseaux sociaux et pages de réservation au nom impossible (ils ne peuvent pas exister).
 */

/** Cas représentés dans une arrivée. Les quatre premiers sont des prospects exploitables. */
export const ARRIVAL_KINDS = {
  sans: "Sans site internet",
  avec: "Avec site internet",
  reseaux: "Instagram ou Facebook seulement",
  plateforme: "Plateforme de réservation, sans vrai site",
  incomplets: "Fiches incomplètes (sans téléphone)",
  doublons: "Doublons dans l'arrivée",
  deja: "Déjà présents dans le CRM",
} as const;
export type ArrivalKind = keyof typeof ARRIVAL_KINDS;
export const VALID_KINDS: ArrivalKind[] = ["sans", "avec", "reseaux", "plateforme"];
export const EXTRA_KINDS: ArrivalKind[] = ["incomplets", "doublons", "deja"];

export const ARRIVAL_TRADES: Record<Trade, string> = { restaurant: "Restaurants", coiffure: "Coiffure", artisan: "Artisans" };
export const ARRIVAL_CITIES = DEMO_CITIES.map((c) => c.name);
export const ARRIVAL_MAX = 2000;

export interface ArrivalPlan {
  /** Nombre de prospects exploitables et nouveaux à faire arriver. */
  count: number;
  cities: string[];
  trades: Trade[];
  kinds: ArrivalKind[];
}

export interface ArrivalBatch {
  list: Business[];
  /** Ce que l'arrivée contient, par construction. */
  made: Record<ArrivalKind, number>;
  byCity: Record<string, number>;
  byTrade: Record<string, number>;
}

const NAMES: Record<Trade, [string, string][]> = {
  restaurant: [["Bistrot", "Bistrot"], ["Pizzeria", "Pizzeria"], ["Crêperie", "Crêperie"], ["Brasserie", "Brasserie"], ["Table", "Restaurant traditionnel"], ["Cantine", "Cuisine du marché"]],
  coiffure: [["Salon", "Salon de coiffure"], ["Barbier", "Barbier"], ["Atelier Coiffure", "Coiffure mixte"]],
  artisan: [["Plomberie", "Plombier"], ["Électricité", "Électricien"], ["Menuiserie", "Menuisier"], ["Peinture", "Peintre en bâtiment"], ["Serrurerie", "Serrurier"]],
};
const SUFFIX = ["des Tilleuls", "du Marché", "Saint-Fiacre", "des Remparts", "du Quai", "des Halles", "de la Fontaine", "du Moulin", "des Lilas", "du Beffroi", "des Vignes", "de l'Horloge"];
const STREETS = ["rue des Tanneurs", "rue du Marché", "avenue des Tilleuls", "place de la Fontaine", "rue des Orfèvres", "quai des Mariniers", "rue de la Poste", "boulevard des Platanes", "rue du Moulin", "rue des Jardins", "cours des Halles", "rue Neuve"];
const ISSUES = ["Non adapté aux téléphones", "Design daté", "Site lent à charger", "Pas de connexion sécurisée (https)", "Horaires et coordonnées absents"];
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pad = (n: number, l: number) => String(n).padStart(l, "0");

/**
 * Compose une arrivée. « run » rend chaque arrivée unique (identifiants et noms) : deux arrivées différentes ne se
 * recoupent jamais, et rejouer la même (même « run ») ne renvoie que des doublons.
 * « existing » : commerces déjà dans le CRM du compte, renvoyés tels quels pour le cas « déjà présents ».
 */
export function buildArrival(plan: ArrivalPlan, run: string, existing: Business[] = []): ArrivalBatch {
  const count = Math.max(1, Math.min(ARRIVAL_MAX, Math.floor(plan.count) || 0));
  const cities = DEMO_CITIES.filter((c) => plan.cities.includes(c.name));
  const useCities = cities.length ? cities : [DEMO_CITIES[0]];
  const trades = (Object.keys(ARRIVAL_TRADES) as Trade[]).filter((t) => plan.trades.includes(t));
  const useTrades = trades.length ? trades : (["restaurant"] as Trade[]);
  const valid = VALID_KINDS.filter((k) => plan.kinds.includes(k));
  const useValid = valid.length ? valid : (["sans"] as ArrivalKind[]);
  const tag = run.toUpperCase().slice(0, 8);
  const made = Object.fromEntries(Object.keys(ARRIVAL_KINDS).map((k) => [k, 0])) as Record<ArrivalKind, number>;
  const byCity: Record<string, number> = {};
  const byTrade: Record<string, number> = {};

  const one = (i: number, kind: ArrivalKind, complete = true): Business => {
    const city = useCities[i % useCities.length];
    const trade = useTrades[Math.floor(i / useCities.length) % useTrades.length];
    const [word, activity] = NAMES[trade][i % NAMES[trade].length];
    const name = `${word} ${SUFFIX[(i * 7) % SUFFIX.length]} (fictif ${tag}-${pad(i + 1, 4)})`;
    const key = `fictif-websolt-${slug(tag)}-${pad(i + 1, 4)}`;
    // Chaque commerce a sa position, à plus de 200 m des autres : aucun rapprochement par les coordonnées.
    const lat = Number((city.lat + ((i % 40) - 20) * 0.002).toFixed(5));
    const lng = Number((city.lng + (Math.floor(i / 40) - 10) * 0.003).toFixed(5));
    const base: Business = {
      externalId: `demo-beta-${slug(tag)}-${pad(i + 1, 4)}`,
      source: "demo",
      fictitious: true,
      name,
      activity,
      trade,
      address: `${(i % 180) + 1} ${STREETS[(i * 5) % STREETS.length]}`,
      postalCode: city.postalCodes[i % city.postalCodes.length] ?? "",
      city: city.name,
      // Plages réservées à la fiction : préfixe de la ville + quatre chiffres.
      phone: complete && city.phonePrefix ? `${city.phonePrefix} ${pad(Math.floor(i / 100) % 100, 2)} ${pad(i % 100, 2)}` : null,
      website: null,
      siteStatus: "aucun",
      siteIssues: [],
      lat,
      lng,
      distanceKm: 0,
      sourceLabel: "Bêta — commerce fictif",
    };
    if (kind === "avec") {
      const weak = i % 3 !== 0;
      return { ...base, website: `https://www.${key}.example`, siteStatus: weak ? "faible" : "correct", siteIssues: weak ? [ISSUES[i % ISSUES.length], ISSUES[(i + 2) % ISSUES.length]] : [] };
    }
    // Un tiret est interdit dans un nom de compte Instagram ou Facebook : ces adresses ne peuvent désigner personne.
    if (kind === "reseaux") return { ...base, website: Math.floor(i / useValid.length) % 2 ? `https://www.facebook.com/${key}` : `https://www.instagram.com/${key}/` };
    if (kind === "plateforme") return { ...base, website: `https://www.planity.com/${key}` };
    return base;
  };

  const list: Business[] = [];
  for (let i = 0; i < count; i++) {
    const kind = useValid[i % useValid.length];
    const b = one(i, kind);
    list.push(b);
    made[kind]++;
    byCity[b.city] = (byCity[b.city] ?? 0) + 1;
    byTrade[b.trade] = (byTrade[b.trade] ?? 0) + 1;
  }
  const extra = Math.max(2, Math.ceil(count / 10));
  if (plan.kinds.includes("incomplets")) {
    for (let j = 0; j < extra; j++) list.push(one(count + j, "sans", false));
    made.incomplets = extra;
  }
  if (plan.kinds.includes("doublons")) {
    for (let j = 0; j < extra; j++) {
      const src = list[(j * 3) % count];
      // Une fois sur deux le même identifiant ; sinon un autre identifiant, mais même nom et même adresse.
      list.push(j % 2 ? { ...src, externalId: `${src.externalId}-bis`, lat: src.lat + 0.01, lng: src.lng + 0.01 } : { ...src });
    }
    made.doublons = extra;
  }
  if (plan.kinds.includes("deja")) {
    const again = existing.slice(0, extra);
    list.push(...again);
    made.deja = again.length;
  }
  return { list, made, byCity, byTrade };
}
