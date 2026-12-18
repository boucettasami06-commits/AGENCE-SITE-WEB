import { Fragment, type CSSProperties, type ReactNode } from "react";
import { photoSet } from "@/lib/catalog/photos";
import { formatHours } from "@/lib/sites/content";
import type { SiteContent } from "@/lib/types";

export interface TemplateProps {
  c: SiteContent;
  /** Photos en très haute définition (désactivé pour les vignettes). */
  hd?: boolean;
}

export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
export const mapsHref = (c: SiteContent["contact"]) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.address} ${c.postalCode} ${c.city}`)}`;

/** Attributs d'apparition au défilement. */
export const rv = (type: "up" | "left" | "right" | "scale" | "clip" | "line" = "up", delay = 0) => ({
  "data-rv": type,
  style: { "--d": `${delay}ms` } as CSSProperties,
});

export function Photo({
  src,
  alt,
  className = "",
  hd = true,
  sizes = "100vw",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  hd?: boolean;
  sizes?: string;
  eager?: boolean;
}) {
  if (!src) return <div className={`bg-black/10 ${className}`} aria-hidden />;
  // Les photos de la bibliothèque existent aussi en 3200 px (écrans Retina et 4K).
  const lib = hd ? /^\/photos\/([\w-]+\.jpg)$/.exec(src) : null;
  // Photos de la banque d'images : le serveur fournit la taille adaptée à l'écran, jusqu'à la 4K.
  const bank = photoSet(src, hd ? 3840 : 1080);
  return (
    <img
      src={bank?.src ?? src}
      srcSet={bank?.srcSet ?? (lib ? `${src} 1600w, /photos/hd/${lib[1]} 3200w` : undefined)}
      sizes={bank || lib ? sizes : undefined}
      alt={alt}
      className={`object-cover ${className}`}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}

/** Titre qui se dévoile mot à mot. */
export function SplitTitle({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {text.split(/\s+/).filter(Boolean).map((w, i) => (
        <Fragment key={i}>
          <span className="st-word">
            <span style={{ animationDelay: `${delay + i * 75}ms` }}>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/** Bandeau défilant en boucle. */
export function Marquee({
  items,
  separator,
  className = "",
  itemClass = "",
  duration = 40,
  reverse = false,
}: {
  items: string[];
  separator: ReactNode;
  className?: string;
  itemClass?: string;
  duration?: number;
  reverse?: boolean;
}) {
  const clean = items.filter(Boolean);
  if (!clean.length) return null;
  const filled: string[] = [];
  while (filled.length < 8) filled.push(...clean);
  const row = (hidden: boolean) => (
    <div className="st-marquee-row" aria-hidden={hidden || undefined}>
      {filled.map((t, i) => (
        <Fragment key={i}>
          <span className={`whitespace-nowrap ${itemClass}`}>{t}</span>
          {separator}
        </Fragment>
      ))}
    </div>
  );
  return (
    <div className={`st-marquee ${className}`}>
      <div className={`st-marquee-track ${reverse ? "st-marquee-rev" : ""}`} style={{ "--dur": `${duration}s` } as CSSProperties}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export function HoursList({ c, className = "", rowClass = "" }: { c: SiteContent; className?: string; rowClass?: string }) {
  return (
    <dl className={className}>
      {c.hours.map((h) => (
        <div key={h.day} className={`flex items-baseline justify-between gap-4 py-2.5 ${rowClass}`}>
          <dt className="font-medium">{h.day}</dt>
          <dd className={h.closed ? "opacity-60" : "text-right tabular-nums"}>{formatHours(h)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className={className}>
            {p}
          </p>
        ))}
    </>
  );
}

export function FictitiousNote({ c, dark = false }: { c: SiteContent; dark?: boolean }) {
  if (!c.fictitious) return null;
  return (
    <p className={`text-xs ${dark ? "text-white/60" : "text-black/50"}`}>
      Commerce fictif utilisé pour la démonstration — nom, adresse et numéro sont inventés.
    </p>
  );
}

/** Étoile à quatre branches, dessinée (jamais un caractère). */
export const Spark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={`inline-block h-[0.7em] w-[0.7em] ${className}`} fill="currentColor" aria-hidden>
    <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12 7.5-1.8 11.1-5.4 12-12Z" />
  </svg>
);

export const Arrow = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* ---------- Mouvement lié au défilement ---------- */

/** Texte dont les mots s'allument au fil du défilement. */
export function ScrubText({ text, className = "" }: { text: string; className?: string }) {
  const paras = text.split(/\n{2,}/).filter(Boolean);
  const count = paras.reduce((n, p) => n + p.split(/\s+/).filter(Boolean).length, 0);
  let i = 0;
  return (
    <div data-sc="" className={`st-scrub ${className}`} style={{ "--n": count } as CSSProperties}>
      {paras.map((p, k) => (
        <p key={k}>
          {p.split(/\s+/).filter(Boolean).map((w) => {
            const idx = i++;
            return (
              <Fragment key={idx}>
                <span style={{ "--i": idx } as CSSProperties}>{w}</span>{" "}
              </Fragment>
            );
          })}
        </p>
      ))}
    </div>
  );
}

/** Galerie épinglée : les photos défilent à l'horizontale pendant que l'on fait défiler la page. */
export function PinGallery({
  kicker,
  title,
  items,
  hd = true,
  className = "",
  titleClass = "",
  radius = "24px",
}: {
  kicker: string;
  title: string;
  items: { src: string; alt: string; caption: string }[];
  hd?: boolean;
  className?: string;
  titleClass?: string;
  radius?: string;
}) {
  const list = items.filter((it) => it.src);
  if (!list.length) return null;
  return (
    <section data-sc="pin" className={`st-pin ${className}`} style={{ "--n": list.length, "--r": radius } as CSSProperties}>
      <div className="st-pin-view">
        <div className="st-pin-head">
          <p className="st-pin-kicker">{kicker}</p>
          <h2 className={`st-pin-title ${titleClass}`}>{title}</h2>
        </div>
        <div className="st-pin-track">
          {list.map((it, i) => (
            <figure key={i} className="st-pin-card">
              <div className="st-pin-img">
                <Photo src={it.src} alt={it.alt} hd={hd} sizes="(min-width: 768px) 50vw, 80vw" className="h-full w-full" />
              </div>
              <figcaption>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {it.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="st-pin-bar" aria-hidden>
          <span />
        </div>
      </div>
    </section>
  );
}

/** Photo qui s'ouvre jusqu'au plein écran pendant le défilement, puis laisse apparaître son texte. */
export function ZoomReveal({
  src,
  back,
  hd = true,
  className = "",
  backClass = "",
  children,
}: {
  src: string;
  /** Grand mot affiché derrière la photo avant son ouverture. */
  back: string;
  hd?: boolean;
  className?: string;
  backClass?: string;
  children: ReactNode;
}) {
  return (
    <section data-sc="pin" className={`st-zr ${className}`}>
      <div className="st-zr-view">
        <p className={`st-zr-back ${backClass}`} aria-hidden>{back}</p>
        <div className="st-zr-clip">
          <Photo src={src} alt="" hd={hd} className="h-full w-full" />
          <div className="st-zr-shade" />
        </div>
        <div className="st-zr-text">{children}</div>
      </div>
    </section>
  );
}

/** Deux lignes de grands mots qui glissent en sens opposés avec le défilement. */
export function ScrollBand({ items, className = "", itemClass = "" }: { items: string[]; className?: string; itemClass?: string }) {
  const clean = items.filter(Boolean);
  if (!clean.length) return null;
  const filled: string[] = [];
  while (filled.length < 10) filled.push(...clean);
  const row = (rev: boolean) => (
    <div className={`st-band-row ${rev ? "st-band-rev" : ""}`}>
      {(rev ? [...filled].reverse() : filled).map((t, i) => (
        <span key={i} className={`${itemClass} ${i % 2 ? "st-outline" : ""}`}>{t}</span>
      ))}
    </div>
  );
  return (
    <div data-sc="" className={`st-band ${className}`} aria-hidden>
      {row(false)}
      {row(true)}
    </div>
  );
}
