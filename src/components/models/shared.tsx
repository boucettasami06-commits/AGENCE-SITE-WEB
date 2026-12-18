import type { CSSProperties, ReactNode } from "react";
import { tradeById } from "@/lib/catalog";
import { photoSet } from "@/lib/catalog/photos";
import type { CatalogTrade } from "@/lib/catalog/types";
import { formatHours } from "@/lib/sites/content";
import { FONT_VAR, SERIFS } from "@/lib/sites/style";
import type { BlockItem, ServiceItem, SiteBlock, SiteContent, SiteScene, VariantId } from "@/lib/types";
import { mapsHref, telHref } from "../templates/parts";

export { mapsHref, telHref };

/** Tout ce dont un rendu a besoin, calculé une fois à partir du contenu du site. */
export interface ModelCtx {
  c: SiteContent;
  variant: VariantId;
  trade: CatalogTrade | null;
  /** Photo principale, puis la galerie. */
  photos: string[];
  /** Prestations regroupées par rubrique, dans l'ordre d'apparition. */
  groups: { name: string; items: ServiceItem[] }[];
  blocks: SiteBlock[];
  scene: SiteScene | null;
  cta: string;
  ctaMore: string;
  tagline: string;
  /** Titre de la liste des prestations (« La carte », « Les soins »…). */
  offerTitle: string;
  /** Faux : vignette (pas de scène lourde, photos légères). */
  hd: boolean;
  vars: CSSProperties;
  serif: boolean;
}

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
};

export function buildCtx(c: SiteContent, hd: boolean): ModelCtx {
  const trade = tradeById(c.model?.trade);
  const variant = c.model?.variant ?? "signature";
  const accent = /^#[0-9a-f]{6}$/i.test(c.style?.color ?? "") ? c.style!.color : (trade?.look.accent ?? "#b8692e");
  const font = c.style?.font ?? trade?.look.font ?? "serif";
  const ink = trade?.look.ink ?? "#101114";
  const paper = trade?.look.paper ?? "#f5f1ea";
  const groups: ModelCtx["groups"] = [];
  for (const s of c.services) {
    const name = s.group ?? "";
    const g = groups.find((x) => x.name === name);
    if (g) g.items.push(s);
    else groups.push({ name, items: [s] });
  }
  const blocks = c.blocks?.length ? c.blocks : ([{ type: "offer", title: "Prestations" }, { type: "booking", mode: "contact", title: "Nous écrire" }] as SiteBlock[]);
  return {
    c,
    variant,
    trade,
    photos: [c.photos.hero, ...c.photos.gallery].filter(Boolean),
    groups,
    blocks,
    scene: c.scene ?? trade?.scene ?? null,
    cta: c.ctaLabel || trade?.cta || "Nous contacter",
    ctaMore: c.words?.more || trade?.ctaMore || "Découvrir",
    tagline: c.words?.tagline ?? "",
    offerTitle: blocks.find((x) => x.type === "offer")?.title || "Prestations",
    hd,
    serif: SERIFS.includes(font),
    vars: {
      "--accent": accent,
      "--on-accent": luminance(accent) > 0.45 ? ink : "#ffffff",
      "--ink": ink,
      "--paper": paper,
      "--font-display": FONT_VAR[font] || "var(--font-fraunces, var(--font-display)), ui-serif, Georgia, serif",
    } as CSSProperties,
  };
}

/** Photo d'un site issu d'un modèle : tailles adaptées à l'écran, cadrage du catalogue quand il est connu. */
export function Pic({
  ctx,
  i,
  className = "",
  sizes = "100vw",
  eager = false,
  alt,
}: {
  ctx: ModelCtx;
  /** Rang de la photo (0 : principale). Hors limites : on revient sur la galerie. */
  i: number;
  className?: string;
  sizes?: string;
  eager?: boolean;
  alt?: string;
}) {
  const n = ctx.photos.length;
  if (!n) return <div className={`bg-black/10 ${className}`} aria-hidden />;
  const k = ((i % n) + n) % n;
  const src = ctx.photos[k];
  const bank = photoSet(src, ctx.hd ? 3840 : 1080);
  const shot = ctx.trade?.photos.find((p) => src.includes(`/photos/${p.id}/`));
  return (
    <img
      src={bank?.src ?? src}
      srcSet={bank?.srcSet}
      sizes={bank ? sizes : undefined}
      alt={alt ?? shot?.alt ?? `${ctx.c.businessName} — ${ctx.c.activity}`}
      className={`object-cover ${className}`}
      style={shot?.focus ? { objectPosition: shot.focus } : undefined}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}

/** Cadrage (object-position) de la photo de rang i, quand le catalogue le connaît. */
export const focusOf = (ctx: ModelCtx, i: number) => {
  const src = ctx.photos[i] ?? "";
  return ctx.trade?.photos.find((p) => src.includes(`/photos/${p.id}/`))?.focus;
};

/** Horaires résumés : les jours qui se suivent avec les mêmes créneaux sont regroupés (« Mar. → Sam. · 12h – 14h15 »). */
export function hoursSummary(c: SiteContent): { days: string; hours: string }[] {
  const out: { from: string; to: string; hours: string }[] = [];
  for (const h of c.hours) {
    const text = formatHours(h);
    const last = out.at(-1);
    if (last && last.hours === text) last.to = h.day;
    else out.push({ from: h.day, to: h.day, hours: text });
  }
  const short = (d: string) => `${d.slice(0, 3)}.`;
  return out.map((g) => ({ days: g.from === g.to ? short(g.from) : `${short(g.from)} → ${short(g.to)}`, hours: g.hours }));
}

export const fullAddress = (c: SiteContent) => [c.contact.address, `${c.contact.postalCode} ${c.contact.city}`.trim()].filter(Boolean).join(", ");

export const points = (items?: BlockItem[]) => (items ?? []).map((i) => i.title).filter(Boolean);

/* ---------- Pictogrammes ---------- */

const icon = (path: ReactNode) =>
  function Icon({ className = "h-4 w-4" }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
        {path}
      </svg>
    );
  };

export const IconArrow = icon(<path d="M5 12h14M13 6l6 6-6 6" />);
export const IconPhone = icon(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />);
export const IconPin = icon(
  <>
    <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </>,
);
export const IconClock = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </>,
);
export const IconCheck = icon(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const IconPlus = icon(<path d="M12 5v14M5 12h14" />);
