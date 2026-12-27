import "server-only";
import { createHash } from "node:crypto";
import { config } from "../config";
import { costDb, costSettings, meter, type GoogleSettings } from "../costs/meter";
import { findPlacePhone, GoogleError, placePhoneById, type PlacePhone } from "./google";

/**
 * Numéros de téléphone par Google Places, de façon économique :
 * 1. la mémoire partagée est consultée d'abord : elle garde l'identifiant du lieu et l'issue de la recherche, jamais le
 *    numéro ni le site (conditions de Google) ; un commerce introuvable n'est donc pas recherché de nouveau avant 30 jours ;
 * 2. un appel payant n'a lieu que si un administrateur a activé Google, et dans la limite des plafonds du mois
 *    (tous comptes, et par compte), vérifiés et réservés par la base ;
 * 3. si l'identifiant Google du lieu est connu, la fiche est lue directement (moins cher qu'une recherche) ;
 * 4. une limite ou un refus de Google arrête les appels un moment : la prospection continue sans eux.
 * Aucun crédit CRM n'est consommé, aucun numéro n'est déduit ni inventé.
 */

export type PhoneOutcome = "trouve" | "sans_numero" | "introuvable";
/** « plafond » : limite du mois atteinte ; « erreur » : Google n'a pas répondu ; « desactive » : Google éteint. */
export type PhoneStatus = PhoneOutcome | "plafond" | "erreur" | "desactive";

export interface PhoneQuery {
  id: string;
  name: string;
  address?: string;
  postalCode?: string;
  city: string;
  lat?: number | null;
  lng?: number | null;
  /** Identifiant Google du lieu, s'il est déjà connu. */
  placeId?: string | null;
}

export interface PhoneAnswer {
  status: PhoneStatus;
  phone: string | null;
  website: string | null;
  placeId: string | null;
  /** Date de la vérification chez Google (celle de la mémoire si la réponse en vient). */
  checkedAt: string | null;
  /** Réponse servie par la mémoire partagée : aucun appel payant. */
  cached: boolean;
}

export interface CacheRow {
  key: string;
  placeId: string | null;
  status: PhoneOutcome;
  phone: string | null;
  website: string | null;
  checkedAt: string;
}

export const SKU_SEARCH = "text_search_enterprise";
export const SKU_DETAILS = "place_details_enterprise";

/** Ce dont la recherche a besoin du monde extérieur : remplaçable dans les tests. */
export interface PhoneIO {
  settings(): Promise<GoogleSettings & { key: boolean }>;
  cacheGet(keys: string[]): Promise<CacheRow[]>;
  cachePut(rows: Omit<CacheRow, "checkedAt">[]): Promise<void>;
  /** Réserve des appels payants : renvoie le nombre accordé (0 : plafond atteint ou Google éteint). */
  reserve(ownerId: string | null, sku: string, feature: string, n: number): Promise<number>;
  report(ownerId: string | null, sku: string, feature: string, u: { calls?: number; hits?: number; errors?: number; cached?: number }): Promise<void>;
  search(b: PhoneQuery): Promise<PlacePhone | null>;
  details(placeId: string): Promise<PlacePhone | null>;
  /** Signale à l'administrateur un refus ou une limite de Google (ou le retour à la normale). */
  flag(error: string | null): Promise<void>;
  now(): number;
}

const norm = (s: string | undefined | null) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Empreinte des informations publiques du commerce : la même pour tous les comptes, sans aucune donnée personnelle. */
export const placeKey = (b: Pick<PhoneQuery, "name" | "address" | "postalCode" | "city">) =>
  createHash("sha256").update(`place|v1|${norm(b.name)}|${norm(b.postalCode) || norm(b.city)}|${norm(b.address)}`).digest("hex");

const DAY = 86_400_000;
/** Un « introuvable » ou « sans numéro » reste valable 30 jours : un commerce peut créer ou compléter sa fiche. */
const NEGATIVE_DAYS = 30;

/** La réponse en mémoire est-elle encore valable ? Avec une durée nulle, un numéro n'est jamais servi par la mémoire. */
export function cacheFresh(row: CacheRow, cacheDays: number, now: number): boolean {
  const age = (now - new Date(row.checkedAt).getTime()) / DAY;
  if (!Number.isFinite(age) || age < 0) return false;
  return row.status === "trouve" ? cacheDays > 0 && age <= cacheDays && Boolean(row.phone) : age <= NEGATIVE_DAYS;
}

// Après une limite ou un refus de Google, aucun appel pendant dix minutes sur ce serveur.
let pausedUntil = 0;
let flagged = false;

export const resetGooglePause = () => {
  pausedUntil = 0;
  flagged = false;
  exhausted.clear();
  budgets.clear();
};

/** Un refus ou une limite de Google vient d'être constaté ailleurs (fiche complète, photos) : même pause pour tous. */
export const pauseGoogle = () => {
  pausedUntil = Date.now() + 10 * 60_000;
};
export const googlePaused = () => Date.now() < pausedUntil;

const answer = (status: PhoneStatus, extra: Partial<PhoneAnswer> = {}): PhoneAnswer => ({ status, phone: null, website: null, placeId: null, checkedAt: null, cached: false, ...extra });

/**
 * Cherche le numéro de plusieurs commerces (50 au plus). Chaque commerce reçoit une réponse : numéro trouvé,
 * fiche sans numéro, fiche introuvable, plafond atteint, erreur de Google, ou Google désactivé.
 */
export async function lookupPhones(ownerId: string | null, items: PhoneQuery[], feature = "telephone", io: PhoneIO = netIO): Promise<Record<string, PhoneAnswer>> {
  const out: Record<string, PhoneAnswer> = {};
  const list = items.filter((b) => b.id && b.name?.trim() && b.city?.trim()).slice(0, 50);
  if (!list.length) return out;
  const cfg = await io.settings();
  if (!cfg.key || !cfg.enabled) {
    for (const b of list) out[b.id] = answer("desactive");
    return out;
  }
  const now = io.now();
  const keys = new Map(list.map((b) => [b.id, placeKey(b)]));
  const known = new Map((await io.cacheGet([...new Set(keys.values())]).catch(() => [] as CacheRow[])).map((r) => [r.key, r]));

  // 1. Mémoire partagée : aucune dépense.
  const todo: (PhoneQuery & { sku: string })[] = [];
  let served = 0;
  for (const b of list) {
    const row = known.get(keys.get(b.id)!);
    if (row && cacheFresh(row, cfg.cacheDays, now)) {
      out[b.id] = answer(row.status, { phone: row.phone, website: row.website, placeId: row.placeId, checkedAt: row.checkedAt, cached: true });
      served++;
      continue;
    }
    const placeId = b.placeId ?? row?.placeId ?? null;
    todo.push({ ...b, placeId, sku: placeId ? SKU_DETAILS : SKU_SEARCH });
  }
  if (served) await io.report(ownerId, SKU_SEARCH, feature, { cached: served }).catch(() => undefined);
  if (!todo.length) return out;

  // 2. Google est en pause sur ce serveur (limite ou refus récent) : on n'insiste pas.
  if (now < pausedUntil) {
    for (const b of todo) out[b.id] = answer("erreur");
    return out;
  }

  // 3. Réservation dans les plafonds, par tarif.
  const granted: typeof todo = [];
  for (const sku of [SKU_DETAILS, SKU_SEARCH]) {
    const group = todo.filter((b) => b.sku === sku);
    if (!group.length) continue;
    const n = await io.reserve(ownerId, sku, feature, group.length).catch(() => 0);
    granted.push(...group.slice(0, n));
    for (const b of group.slice(n)) out[b.id] = answer("plafond");
  }

  // 4. Appels à Google, cinq à la fois. Une limite ou un refus arrête la suite.
  const fresh: Omit<CacheRow, "checkedAt">[] = [];
  const tally: Record<string, { hits: number; errors: number }> = { [SKU_DETAILS]: { hits: 0, errors: 0 }, [SKU_SEARCH]: { hits: 0, errors: 0 } };
  let stop: GoogleError | null = null;
  const at = new Date(now).toISOString();
  for (let i = 0; i < granted.length; i += 5) {
    await Promise.all(
      granted.slice(i, i + 5).map(async (b) => {
        if (stop) {
          out[b.id] = answer("erreur");
          tally[b.sku].errors++;
          return;
        }
        try {
          let place = b.placeId ? await io.details(b.placeId) : await io.search(b);
          // Lieu disparu chez Google : une recherche par nom le remplace (rare ; elle est comptée en plus, à son tarif).
          if (!place && b.placeId) {
            place = await io.search(b);
            await io.report(ownerId, SKU_SEARCH, feature, { calls: 1 }).catch(() => undefined);
          }
          const status: PhoneOutcome = !place ? "introuvable" : place.phone ? "trouve" : "sans_numero";
          const phone = place?.phone?.trim().slice(0, 30) || null;
          out[b.id] = answer(status, { phone, website: place?.website ?? null, placeId: place?.placeId ?? null, checkedAt: at });
          fresh.push({ key: keys.get(b.id)!, placeId: place?.placeId ?? null, status, phone, website: place?.website ?? null });
          if (status === "trouve") tally[b.sku].hits++;
        } catch (e) {
          out[b.id] = answer("erreur");
          tally[b.sku].errors++;
          if (e instanceof GoogleError && e.kind !== "panne") stop = e;
        }
      }),
    );
  }
  if (fresh.length) await io.cachePut(fresh).catch(() => undefined);
  for (const sku of [SKU_DETAILS, SKU_SEARCH]) if (tally[sku].hits || tally[sku].errors) await io.report(ownerId, sku, feature, tally[sku]).catch(() => undefined);
  const halted = stop as GoogleError | null;
  if (halted) {
    pausedUntil = now + 10 * 60_000;
    flagged = true;
    await io.flag(halted.kind === "quota" ? `Limite de Google atteinte (${halted.status}) : recherches suspendues dix minutes.` : `Google a refusé la demande (${halted.status}) : vérifiez la clé, la facturation et l'activation de « Places API (New) ».`).catch(() => undefined);
  } else if (flagged && fresh.length) {
    flagged = false;
    await io.flag(null).catch(() => undefined);
  }
  return out;
}

/** Google Places est-il utilisable ? Il faut une clé côté serveur ET l'activation par un administrateur. */
export async function googleOn(): Promise<boolean> {
  if (!config.googlePlacesKey) return false;
  return (await costSettings()).google.enabled;
}

/** Photos Google dans les sites : activation distincte (chaque photo affichée est facturée par Google). */
export async function googlePhotosOn(): Promise<boolean> {
  if (!config.googlePlacesKey) return false;
  const g = (await costSettings()).google;
  return g.enabled && g.photos;
}

// Compte dont le plafond du mois est atteint : on ne redemande pas à la base avant cinq minutes.
const exhausted = new Map<string, number>();
const mark = (ownerId: string | null) => ownerId ?? "public";

/** Réserve des appels payants dans les plafonds du mois ; renvoie le nombre accordé. */
export async function googleReserve(ownerId: string | null, sku: string, feature: string, n: number): Promise<number> {
  const c = costDb();
  if (!c || n <= 0) return 0;
  if ((exhausted.get(mark(ownerId)) ?? 0) > Date.now()) return 0;
  const { data } = await c.db.rpc("google_gate", { p_key: c.key, p_owner: ownerId, p_sku: sku, p_feature: feature, p_n: n }).then((r) => r, () => ({ data: null }));
  const ok = Number((data as { allowed?: number } | null)?.allowed ?? 0);
  if (data && ok <= 0) exhausted.set(mark(ownerId), Date.now() + 5 * 60_000);
  if (exhausted.size > 5000) exhausted.clear();
  return Number.isInteger(ok) && ok > 0 ? Math.min(ok, n) : 0;
}

/**
 * Recherches Google encore permises ce mois-ci pour ce compte (0 : Google éteint, ou plafond atteint), sans rien réserver.
 * Gardé une minute en mémoire du serveur.
 */
const budgets = new Map<string, { at: number; left: number }>();
export async function googleBudget(ownerId: string | null, fresh = false): Promise<number> {
  if (!(await googleOn())) return 0;
  const c = costDb();
  if (!c) return 0;
  const k = mark(ownerId);
  const hit = budgets.get(k);
  if (!fresh && hit && Date.now() - hit.at < 60_000) return hit.left;
  const { data } = await c.db.rpc("google_gate", { p_key: c.key, p_owner: ownerId, p_sku: SKU_SEARCH, p_feature: "telephone", p_n: 0 }).then((r) => r, () => ({ data: null }));
  const left = Math.max(0, Number((data as { userLeft?: number } | null)?.userLeft ?? 0) || 0);
  if (budgets.size > 5000) budgets.clear();
  budgets.set(k, { at: Date.now(), left });
  return left;
}

/** Une fiche Google vient d'être consultée par un autre chemin (fiche complète) : son résultat rejoint la mémoire partagée. */
export async function rememberPlace(b: Pick<PhoneQuery, "name" | "address" | "postalCode" | "city">, place: PlacePhone | null): Promise<void> {
  const phone = place?.phone?.trim().slice(0, 30) || null;
  await netIO.cachePut([{ key: placeKey(b), placeId: place?.placeId ?? null, status: !place ? "introuvable" : phone ? "trouve" : "sans_numero", phone, website: place?.website ?? null }]).catch(() => undefined);
}

/** Ce que la mémoire partagée a le droit de garder : l'identifiant du lieu et l'issue, sans numéro ni site. */
export const placeOnly = <T extends { phone: string | null; website: string | null }>(r: T): T => ({ ...r, phone: null, website: null });

const netIO: PhoneIO = {
  // Durée toujours nulle : un numéro Google n'est jamais servi par la mémoire.
  settings: async () => ({ ...(await costSettings()).google, cacheDays: 0, key: Boolean(config.googlePlacesKey) }),
  async cacheGet(keys) {
    const c = costDb();
    if (!c || !keys.length) return [];
    const { data } = await c.db.rpc("places_lookups_get", { p_key: c.key, p_keys: keys });
    return ((data as { lookup_key: string; place_id: string | null; status: PhoneOutcome; phone: string | null; website: string | null; checked_at: string }[] | null) ?? []).map((r) => ({ key: r.lookup_key, placeId: r.place_id, status: r.status, phone: r.phone, website: r.website, checkedAt: r.checked_at }));
  },
  async cachePut(rows) {
    const c = costDb();
    if (c && rows.length) await c.db.rpc("places_lookups_put", { p_key: c.key, p_rows: rows.map(placeOnly) });
  },
  reserve: googleReserve,
  report: (ownerId, sku, feature, u) => meter(ownerId, "google_places", sku, feature, u),
  search: (b) => findPlacePhone(b),
  details: (id) => placePhoneById(id),
  async flag(error) {
    const c = costDb();
    if (c) await c.db.rpc("cost_sync_put", { p_key: c.key, p_provider: "google_places", p_rows: [], p_error: error });
  },
  now: () => Date.now(),
};
