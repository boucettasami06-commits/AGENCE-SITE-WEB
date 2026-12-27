import { DAYS } from "../sites/content";
import { isFresh } from "../types";
import { hashSeed } from "../sites/style";
import type { Prospect, ServiceItem, SiteContent } from "../types";
import { TRADES } from "./data";
import READY from "./data/ready.json";
import { pexels } from "./photos";
import { SECTORS, VARIANTS } from "./sectors";
import { SHOWCASES, showcaseById, type Showcase } from "./showcases";
import type { CatalogTrade, SiteBlock, VariantId } from "./types";
import { universeById } from "./universes";

export { SECTORS, VARIANTS };
export type { CatalogTrade, VariantId };

const byId = new Map(TRADES.map((t) => [t.id, t]));
const ready = new Set<string>(READY as string[]);

export const isVariant = (v: unknown): v is VariantId => v === "signature" || v === "studio" || v === "immersif";
export const tradeById = (id: string | undefined | null): CatalogTrade | null => (id ? (byId.get(id) ?? null) : null);

/**
 * Métiers affichés dans la galerie : ceux dont la fiche existe et dont les trois démonstrations
 * et le parcours de création ont été vérifiés (liste tenue par scripts/modeles.mjs).
 */
export const publicTrades = (): CatalogTrade[] => SECTORS.flatMap((s) => s.trades.flatMap((id) => (byId.has(id) && ready.has(id) ? [byId.get(id)!] : [])));
export const isPublic = (id: string) => byId.has(id) && ready.has(id);

/** Modèles de la collection affichés : ceux dont le métier est lui-même vérifié. */
export const publicShowcases = (): Showcase[] => SHOWCASES.filter((s) => isPublic(s.trade));
/** Un modèle de la collection utilisable (identifiant connu, métier vérifié), ou rien. */
export const publicShowcase = (id: string | null | undefined): Showcase | null => {
  const s = showcaseById(id);
  return s && isPublic(s.trade) ? s : null;
};
export { SHOWCASES, showcaseById, type Showcase };
/** Nom de l'habillage d'un site issu d'un modèle : son univers graphique, sinon son style (Signature, Studio, Immersif). */
export const styleNameOf = (model: SiteContent["model"]): string => universeById(model?.univers)?.name ?? VARIANTS.find((v) => v.id === model?.variant)?.name ?? model?.variant ?? "";

export { norm, searchTrades, tradeCard, type TradeCard } from "./search";
import { norm, searchTrades, tradeCard, type TradeCard } from "./search";

/** Activités trop vagues pour désigner un métier : elles ne sont rattachées à aucun modèle (« Artisan » n'est pas une boulangerie). */
const VAGUE = new Set(["artisan", "commerce", "etablissement", "magasin", "boutique", "services", "service", "entreprise"]);
const matchTrade = (activity: string, cards: TradeCard[]) => (VAGUE.has(norm(activity)) ? undefined : searchTrades(activity, cards)[0]);

/** Le métier du catalogue qui correspond le mieux à l'activité d'un commerce (ou rien). */
export function tradeForActivity(activity: string): CatalogTrade | null {
  const cards = publicTrades().map(tradeCard);
  const hit = matchTrade(activity, cards);
  return hit ? tradeById(hit.id) : null;
}

type Target = Pick<Prospect, "name" | "activity" | "address" | "postalCode" | "city" | "phone" | "fictitious"> & { email?: string | null };

/**
 * Contenu d'un site issu d'un modèle. Sans commerce : la démonstration (commerce fictif du métier).
 * Avec un commerce : son nom, sa ville, ses coordonnées et ses photos prennent la place de ceux de la démonstration ;
 * les textes, prestations et horaires du modèle restent comme base à relire.
 */
export function modelContent(trade: CatalogTrade, variant: VariantId, target?: Target, ownPhotos: string[] = [], showcase?: Showcase | null): SiteContent {
  const demo = !target;
  // Modèle de la collection : son commerce fictif, ses textes et sa couleur remplacent ceux de la fiche du métier.
  const look = showcase && showcase.trade === trade.id ? showcase : null;
  const b = look?.business ?? trade.business;
  const who = target ?? { name: b.name, activity: trade.activity, address: b.address, postalCode: b.postalCode, city: b.city, phone: b.phone, email: b.email, fictitious: true };
  const fill = (text: string) => text.replaceAll("{name}", who.name).replaceAll("{city}", who.city || "votre ville");
  const fillBlock = (x: SiteBlock): SiteBlock => ({
    ...x,
    ...(x.title && { title: fill(x.title) }),
    ...(x.kicker && { kicker: fill(x.kicker) }),
    ...(x.text && { text: fill(x.text) }),
    ...(x.items && { items: x.items.map((i) => ({ ...i, title: fill(i.title), ...(i.text && { text: fill(i.text) }), ...(i.points && { points: [...i.points] }) })) }),
  });
  const stock = trade.photos.map((p) => pexels(p.id));
  // Les photos du commerce passent devant, celles du modèle complètent.
  const photos = [...new Set([...ownPhotos, ...stock])].slice(0, stock.length);
  const services: ServiceItem[] = trade.services.map(([group, name, description, price], i) => ({ id: `m${i + 1}`, name, description, price, group }));
  return {
    businessName: who.name,
    activity: demo ? trade.activity : who.activity || trade.activity,
    title: fill(look?.title ?? trade.title),
    intro: fill(look?.intro ?? trade.intro),
    services,
    hours: trade.hours.map((h, i) => ({ day: DAYS[i], closed: !h, slots: (h ?? []).map(([from, to]) => ({ from, to })) })),
    hoursConfirmed: demo,
    photos: { hero: photos[0], gallery: photos.slice(1) },
    contact: { phone: who.phone ?? "", email: who.email ?? "", address: who.address, postalCode: who.postalCode, city: who.city },
    accent: "cuivre",
    style: { seed: hashSeed(`${trade.id}|${who.name}|${who.city}`) || 1, color: look?.accent ?? trade.look.accent, font: trade.look.font, paper: 0, shape: "doux", order: 0, mirror: false, gen: 2 },
    ctaLabel: trade.cta,
    words: { tagline: fill(look?.tagline ?? trade.tagline), more: trade.ctaMore },
    model: { trade: trade.id, variant, ...(look && { univers: look.univers }) },
    // L'équipe de la démonstration est fictive : elle n'est pas reprise pour un vrai commerce.
    blocks: trade.blocks.filter((x) => demo || x.type !== "team").map(fillBlock),
    scene: { ...trade.scene, ...(trade.scene.chips && { chips: [...trade.scene.chips] }), chapters: trade.scene.chapters.map((c) => ({ ...c, title: fill(c.title), text: fill(c.text) })) },
    fictitious: who.fictitious,
    touched: [],
  };
}

/**
 * Prospects « confirmés disponibles » de chaque métier de la galerie : enregistrés, encore à contacter,
 * avec un numéro de téléphone, et sans site déjà préparé. Renvoie leurs identifiants par métier.
 */
export function availableByTrade(prospects: Prospect[], withSite: Set<string>): Record<string, string[]> {
  const cards = publicTrades().map(tradeCard);
  const memo = new Map<string, string | null>();
  const out: Record<string, string[]> = {};
  for (const p of prospects) {
    if (!isFresh(p) || !p.phone || withSite.has(p.id)) continue;
    const key = (p.activity || "").trim().toLowerCase();
    if (!key) continue;
    if (!memo.has(key)) memo.set(key, matchTrade(p.activity, cards)?.id ?? null);
    const id = memo.get(key);
    if (id) (out[id] ??= []).push(p.id);
  }
  return out;
}
