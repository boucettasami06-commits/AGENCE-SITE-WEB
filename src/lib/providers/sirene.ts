import "server-only";
import { isAllTrades } from "../trades";
import type { Business, OrgFacts, Trade } from "../types";

/**
 * Commerces français issus du registre officiel des entreprises (base SIRENE),
 * via l'API publique recherche-entreprises.api.gouv.fr : tous les établissements
 * actifs d'un code d'activité. Le registre ne contient ni téléphone ni site web.
 */

const API = "https://recherche-entreprises.api.gouv.fr/search";
/** Nombre de commerces renvoyés au plus. */
// La recherche doit répondre en quelques secondes : on lit au plus cinq cents entreprises par recherche
// (le total du registre reste annoncé ; préciser le métier ou la ville affine la liste).
export const SIRENE_KEEP = 1200;
// Passe complète (en arrière-plan, après le premier affichage) : jusqu'à 1 500 entreprises.
const MAX_PAGES = 60;
export { isNew } from "../recent";
const DOWN = "Le registre des entreprises est momentanément indisponible. Réessayez dans un instant.";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

interface Rule {
  /** Codes d'activité (NAF). Vide : recherche par nom. */
  naf: string[];
  /** Tri sur le nom, quand le code d'activité est plus large que la demande. */
  test?: RegExp;
  /** Mots cherchés dans le nom pour un pays entier. */
  words?: string[];
  broad?: boolean;
}

const FOOD = ["56.10A", "56.10C"];
const named = (naf: string[], test: RegExp, ...words: string[]): Rule => ({ naf, test, words });
const BUILD = ["43.22A", "43.22B", "43.21A", "43.32A", "43.32B", "43.34Z", "43.33Z", "43.91A", "43.91B", "43.99C", "43.31Z", "43.29A"];

const RULES: [RegExp, Rule][] = [
  // Automobile : placés en tête pour ne pas être pris par un motif plus général.
  [/carross|debossel|tolerie|peinture auto/, named(["45.20A"], /carross|t[oô]lerie|d[eé]bossel/i, "carrosserie", "carrossier")],
  [/concession|vente de voiture|voitures? (neuves?|d ?occasion)|showroom auto|mandataire auto/, { naf: ["45.11Z"] }],
  [/location de (voiture|vehicule|camion|utilitaire|fourgon)|louer une voiture|loueur|voiture de location/, { naf: ["77.11A", "77.11B"] }],
  [/detailing|lavage|nettoyage (auto|voiture)|car ?wash|esthetique auto/, named(["45.20A"], /detailing|lavage|esth[eé]tique auto/i, "detailing", "lavage")],
  [/controle tech/, { naf: ["71.20A"] }],
  [/^motos?$|magasin de motos?|scooter|concession moto/, { naf: ["45.40Z"] }],
  [/pieces? (auto|detachee)|pneu/, { naf: ["45.32Z"] }],
  [/barb/, named(["96.02A"], /barb/i, "barbier", "barber", "barbershop", "barbe")],
  [/coiff|hair|salon/, { naf: ["96.02A"] }],
  [/esthet|beaut|ongl|manucur/, { naf: ["96.02B"] }],
  [/pizz/, named(FOOD, /pizz/i, "pizza", "pizzeria")],
  [/crep/, named(FOOD, /cr[eê]p/i, "creperie", "crepes")],
  [/kebab/, named(FOOD, /kebab|kebap/i, "kebab")],
  [/burger/, named(FOOD, /burger/i, "burger")],
  [/sushi|japon/, named(FOOD, /sushi|japon/i, "sushi")],
  [/bistro|brasserie/, named(["56.10A", "56.30Z"], /bistro|brasserie/i, "bistrot", "bistro", "brasserie")],
  [/boulang|patiss/, { naf: ["10.71C", "10.71D", "47.24Z"] }],
  [/traiteur/, { naf: ["56.21Z"] }],
  [/snack|fast/, { naf: ["56.10C"] }],
  [/^cafes?$|^bars?$|^pubs?$|salon de the/, { naf: ["56.30Z"] }],
  [/restau|resto|cuisine|table/, { naf: ["56.10A"] }],
  [/plomb|chauffag|climat/, { naf: ["43.22A", "43.22B"] }],
  [/electric/, { naf: ["43.21A"] }],
  [/menuis|serrur/, { naf: ["43.32A", "43.32B"] }],
  [/charpent/, { naf: ["43.91A"] }],
  [/peint/, { naf: ["43.34Z"] }],
  [/carrel/, { naf: ["43.33Z"] }],
  [/couvreur|toiture/, { naf: ["43.91B"] }],
  [/macon|batiment|renov/, { naf: ["43.99C", "41.20A", "41.20B"] }],
  [/artisan|depann/, { naf: BUILD }],
  [/fleur/, { naf: ["47.76Z"] }],
  [/tatou|tattoo|piercing/, named(["96.09Z"], /tatou|tattoo|ink|pierc/i, "tatouage", "tattoo", "piercing")],
  [/massag|spa/, { naf: ["96.04Z"] }],
  [/pressing|laverie/, { naf: ["96.01B"] }],
  [/epicer|superette/, { naf: ["47.11B", "47.11C"] }],
  [/immobil/, { naf: ["68.31Z"] }],
  [/photograph/, { naf: ["74.20Z"] }],
  [/bijou/, { naf: ["47.77Z"] }],
  [/librair/, { naf: ["47.61Z"] }],
  [/veterin/, { naf: ["75.00Z"] }],
  [/dentist/, { naf: ["86.23Z"] }],
  [/paysag|jardin/, { naf: ["81.30Z"] }],
  [/auto.?ecole/, { naf: ["85.53Z"] }],
  [/bouch|charcut/, { naf: ["47.22Z"] }],
  [/garag|mecan/, { naf: ["45.20A"] }],
  [/pharmac/, { naf: ["47.73Z"] }],
  [/optic/, { naf: ["47.78A"] }],
  [/vetement|pret a porter/, { naf: ["47.71Z"] }],
];
const ALL: Rule = { naf: ["96.02A", "96.02B", "56.10A", "56.10C", ...BUILD], broad: true };

function ruleFor(trade: string): Rule {
  if (isAllTrades(trade)) return ALL;
  const t = norm(trade);
  const rule = RULES.find(([re]) => re.test(t));
  if (rule) return rule[1];
  const word = t.replace(/[^a-z0-9 ]/g, "").slice(0, 30);
  return word.length < 3 ? ALL : { naf: [], words: [word] };
}

const LABELS: Record<string, string> = {
  "96.02A": "Salon de coiffure", "96.02B": "Institut de beauté", "56.10A": "Restaurant", "56.10C": "Restauration rapide",
  "56.30Z": "Bar, café", "10.71C": "Boulangerie", "10.71D": "Pâtisserie", "47.24Z": "Boulangerie", "56.21Z": "Traiteur",
  "43.22A": "Plombier", "43.22B": "Chauffagiste", "43.21A": "Électricien", "43.32A": "Menuisier", "43.32B": "Menuisier, serrurier",
  "43.91A": "Charpentier", "43.34Z": "Peintre", "43.33Z": "Carreleur", "43.91B": "Couvreur", "43.99C": "Maçon", "41.20A": "Constructeur",
  "41.20B": "Constructeur", "43.31Z": "Plâtrier", "43.29A": "Isolation", "47.76Z": "Fleuriste", "96.09Z": "Services", "96.04Z": "Bien-être",
  "96.01B": "Pressing", "47.11B": "Épicerie", "47.11C": "Supérette", "68.31Z": "Agence immobilière", "74.20Z": "Photographe",
  "47.77Z": "Bijouterie", "47.61Z": "Librairie", "75.00Z": "Vétérinaire", "86.23Z": "Dentiste", "81.30Z": "Paysagiste",
  "85.53Z": "Auto-école", "47.22Z": "Boucherie", "45.20A": "Garage", "47.73Z": "Pharmacie", "47.78A": "Opticien", "47.71Z": "Boutique de vêtements",
  "45.11Z": "Concessionnaire", "77.11A": "Location de véhicules", "77.11B": "Location de véhicules", "71.20A": "Contrôle technique",
  "45.40Z": "Magasin de motos", "45.32Z": "Pièces auto",
};
const TEST_LABELS: [RegExp, string][] = [[/barb/i, "Barbier"], [/pizz/i, "Pizzeria"], [/cr[eê]p/i, "Crêperie"], [/kebab|kebap/i, "Kebab"], [/burger/i, "Burger"], [/sushi/i, "Restaurant japonais"], [/tatou|tattoo/i, "Tatoueur"], [/carross|t[oô]lerie|d[eé]bossel/i, "Carrosserie"], [/detailing|lavage|esth[eé]tique auto/i, "Detailing"]];

function tradeOf(naf: string): Trade {
  if (naf.startsWith("96.02")) return "coiffure";
  if (/^(56\.|10\.71|47\.2)/.test(naf)) return "restaurant";
  return "artisan";
}

const SMALL = new Set(["de", "du", "des", "la", "le", "les", "et", "en", "au", "aux", "sur", "chez", "à", "a", "d", "l"]);
function title(s: string) {
  return s
    .toLowerCase()
    .replace(/[a-zà-ÿ0-9]+/g, (w, i: number) => (i > 0 && SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .trim();
}

interface Etab {
  date_creation?: string | null;
  siret?: string;
  activite_principale?: string;
  adresse?: string;
  code_postal?: string;
  libelle_commune?: string;
  /** Code INSEE de la commune. */
  commune?: string;
  latitude?: string | number | null;
  longitude?: string | number | null;
  liste_enseignes?: string[] | null;
  nom_commercial?: string | null;
  etat_administratif?: string;
  est_siege?: boolean;
}
interface Unit {
  siren?: string;
  nombre_etablissements_ouverts?: number | null;
  categorie_entreprise?: string | null;
  nom_complet?: string;
  nom_raison_sociale?: string | null;
  matching_etablissements?: Etab[];
  /** Siège de l'entreprise : demandé pour un pays entier, où le registre ne détaille pas les établissements. */
  siege?: Etab;
}
interface Page {
  results?: Unit[];
  total_results?: number;
  total_pages?: number;
}

async function page(params: URLSearchParams, n: number): Promise<Page> {
  params.set("page", String(n));
  for (let attempt = 0; attempt < 4; attempt++) {
    let res: Response;
    try {
      res = await fetch(`${API}?${params}`, {
        headers: { "User-Agent": "recherche-commerces/1.0", Accept: "application/json" },
        signal: AbortSignal.timeout(6000),
        // Le registre est mis à jour chaque jour : on le relit au plus tard toutes les trois heures.
        next: { revalidate: 60 * 60 * 3 },
      });
    } catch (e) {
      console.warn(`[sirene] ${(e as Error).message}`);
      continue;
    }
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
      continue;
    }
    if (!res.ok) {
      console.warn(`[sirene] ${res.status} ${(await res.text()).slice(0, 300)} — ${params}`);
      break;
    }
    return (await res.json()) as Page;
  }
  throw new Error(DOWN);
}

/** Pages d'une requête à partir de `start` (dans la limite prévue), dix à la fois. */
async function allPages(params: URLSearchParams, maxPages: number, start = 1) {
  const first = await page(new URLSearchParams(params), start);
  const totalPages = first.total_pages ?? 1;
  const last = Math.min(totalPages, start + maxPages - 1);
  const units = [...(first.results ?? [])];
  for (let n = start + 1; n <= last; n += 10) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(10, last - n + 1) }, (_, i) => page(new URLSearchParams(params), n + i)),
    );
    for (const b of batch) units.push(...(b.results ?? []));
  }
  return { units, total: first.total_results ?? units.length, last, totalPages };
}

/** Libellés d'activité que donne la recherche d'un métier (pour relire l'index des commerces repérés). */
export function activityLabelsFor(trade: string): string[] | null {
  const rule = ruleFor(trade);
  if (!rule.naf.length) return null;
  const test = rule.test ? TEST_LABELS.filter(([re]) => re.test(trade) || re.source === rule.test!.source).map(([, l]) => l) : [];
  return [...new Set(test.length ? test : rule.naf.map((n) => LABELS[n]).filter(Boolean))];
}

const toRad = (d: number) => (d * Math.PI) / 180;
export function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const h = Math.sin(toRad(b.lat - a.lat) / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(toRad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export interface SireneCity {
  name: string;
  lat: number;
  lng: number;
  postalCodes: string[];
}

/**
 * `quick` : premier affichage — sept pages seulement (deux allers-retours), le reste vient avec la passe complète.
 * `lot` (pays entier) : numéro du lot de pages du registre à lire ; chaque lot reprend où le précédent s'est arrêté.
 */
export async function searchSirene(city: SireneCity | null, trade: string, quick = false, lot = 1) {
  const rule = ruleFor(trade);
  if (!city && rule.broad) {
    throw new Error("Pour un pays entier, précisez un type de commerce (ex. barbier) ou indiquez une ville.");
  }
  const base = new URLSearchParams({
    etat_administratif: "A",
    per_page: "25",
    minimal: "true",
    // Pays entier (sans code postal) : le registre laisse la liste des établissements vide, on se sert du siège.
    include: city ? "matching_etablissements" : "matching_etablissements,siege",
    limite_matching_etablissements: "100",
  });
  if (rule.naf.length) base.set("activite_principale", rule.naf.join(","));
  if (city?.postalCodes.length) base.set("code_postal", city.postalCodes.join(","));

  // Autour d'une ville : tout le code d'activité, tri sur le nom de notre côté.
  // Pays entier : le tri sur le nom se fait par mots cherchés dans le registre.
  const words = city && rule.naf.length ? [""] : (rule.words ?? [""]);
  const budget = quick ? Math.max(2, Math.floor(7 / words.length)) : Math.max(8, Math.floor((city ? MAX_PAGES : 80) / words.length));
  const sets = await Promise.all(
    words.map((w) => {
      const p = new URLSearchParams(base);
      if (w) p.set("q", w);
      return allPages(p, budget, city ? 1 : (lot - 1) * budget + 1);
    }),
  );

  const codes = new Set(city?.postalCodes ?? []);
  const seen = new Set<string>();
  const results: Business[] = [];
  for (const unit of sets.flatMap((s) => s.units)) {
    const etabs = unit.matching_etablissements?.length ? unit.matching_etablissements : !city && unit.siege ? [unit.siege] : [];
    for (const e of etabs) {
      if (!e.siret || seen.has(e.siret) || (e.etat_administratif && e.etat_administratif !== "A")) continue;
      const naf = e.activite_principale ?? "";
      if (rule.naf.length && !rule.naf.includes(naf)) continue;
      if (codes.size && !codes.has(e.code_postal ?? "")) continue;
      const raw = e.liste_enseignes?.find(Boolean) || e.nom_commercial || unit.nom_complet || unit.nom_raison_sociale || "";
      if (!raw) continue;
      const haystack = [e.liste_enseignes?.join(" "), e.nom_commercial, unit.nom_complet].filter(Boolean).join(" ");
      if (rule.test && !rule.test.test(haystack)) continue;
      let lat = Number(e.latitude);
      let lng = Number(e.longitude);
      const located = Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0) && e.latitude != null;
      if (!located) {
        if (!city) continue;
        lat = city.lat;
        lng = city.lng;
      }
      seen.add(e.siret);
      const cp = e.code_postal ?? "";
      const street = (e.adresse ?? "").split(cp || "\u0000")[0].trim();
      results.push({
        externalId: `sirene-${e.siret}`,
        source: "sirene",
        fictitious: false,
        name: title(raw).slice(0, 120),
        activity: (rule.test && TEST_LABELS.find(([re]) => re.test(haystack))?.[1]) || LABELS[naf] || "Commerce",
        trade: tradeOf(naf),
        address: title(street).slice(0, 160),
        postalCode: cp,
        city: e.libelle_commune ? title(e.libelle_commune) : (city?.name ?? ""),
        phone: null,
        website: null,
        siteStatus: "aucun",
        siteIssues: [],
        lat,
        lng,
        distanceKm: city ? Number(km(city, { lat, lng }).toFixed(1)) : 0,
        sourceLabel: "Registre des entreprises (SIRENE)",
        countryCode: "fr",
        ...(e.commune && /^\d[\dAB]\d{3}$/.test(e.commune) && { communeCode: e.commune }),
        presence: {
          org: {
            ...(typeof unit.nombre_etablissements_ouverts === "number" && { establishments: unit.nombre_etablissements_ouverts }),
            ...(unit.categorie_entreprise && { category: unit.categorie_entreprise }),
            ...(typeof e.est_siege === "boolean" && { headOffice: e.est_siege }),
            ...((unit.nom_raison_sociale || unit.nom_complet) && { legalName: title(unit.nom_raison_sociale || unit.nom_complet || "").slice(0, 160) }),
            checkedAt: new Date().toISOString(),
          },
        },
        ...(e.date_creation && /^\d{4}-\d{2}-\d{2}/.test(e.date_creation) && { openedAt: e.date_creation.slice(0, 10) }),
      });
    }
  }
  if (city) results.sort((a, b) => a.distanceKm - b.distanceKm);
  const found = sets.reduce((n, s) => n + s.total, 0);
  // Le total annoncé par le registre compte des entreprises ; on ne l'affiche que s'il dépasse ce qu'on a pu lire.
  const partial = sets.some((s) => s.total > budget * 25);
  // Couverture d'un pays entier : pages du registre lues jusqu'ici et pages restantes, pour chaque mot cherché.
  const coverage = city
    ? undefined
    : { lot, pagesRead: sets.reduce((n, x) => n + Math.min(x.last, x.totalPages), 0), pagesTotal: sets.reduce((n, x) => n + x.totalPages, 0), registry: found, more: sets.some((x) => x.last < x.totalPages) };
  // Avec un tri sur le nom, le total du registre porte sur toute la catégorie : on ne l'annonce pas.
  return { results, total: partial && !(city && rule.test) ? Math.max(found, results.length) : results.length, coverage };
}

/** Faits du registre sur l'entreprise d'un établissement enregistré (identifiant « sirene-<siret> »). */
export async function sireneOrg(externalId: string): Promise<OrgFacts | null> {
  const siret = /^sirene-(\d{14})$/.exec(externalId)?.[1];
  if (!siret) return null;
  try {
    const data = await page(new URLSearchParams({ q: siret, minimal: "true", include: "matching_etablissements", per_page: "1" }), 1);
    const unit = data.results?.[0];
    if (!unit) return null;
    const e = unit.matching_etablissements?.find((x) => x.siret === siret);
    return {
      ...(typeof unit.nombre_etablissements_ouverts === "number" && { establishments: unit.nombre_etablissements_ouverts }),
      ...(unit.categorie_entreprise && { category: unit.categorie_entreprise }),
      ...(typeof e?.est_siege === "boolean" && { headOffice: e.est_siege }),
      ...((unit.nom_raison_sociale || unit.nom_complet) && { legalName: title(unit.nom_raison_sociale || unit.nom_complet || "").slice(0, 160) }),
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
