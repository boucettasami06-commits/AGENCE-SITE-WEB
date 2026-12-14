import type { CSSProperties } from "react";
import type { ServiceItem } from "@/lib/types";
import { Photo, PinGallery, rv } from "./parts";

const num = (i: number) => String(i + 1).padStart(2, "0");
const REVEALS = ["up", "scale", "left", "right"] as const;

interface ServicesProps {
  /** 1 : cartes décalées · 2 : grand index sur fond sombre (0 : le bloc propre au métier, hors de ce fichier). */
  kind: number;
  id: string;
  kicker: string;
  title: string;
  note: string;
  items: ServiceItem[];
}

/** Prestations en cartes décalées : chaque carte se remplit de couleur au survol. */
function ServiceCards({ id, kicker, title, note, items }: ServicesProps) {
  return (
    <section id={id} className="relative bg-(--paper) px-6 py-20 text-(--ink) @3xl:px-14 @3xl:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div>
            <p {...rv("up")} className="text-xs font-semibold tracking-[0.3em] text-(--accent) uppercase">{kicker}</p>
            <h2 {...rv("up", 80)} className="mt-4 font-display text-[clamp(2.6rem,7.5cqw,6.4rem)] leading-[0.95] tracking-[-0.03em]">{title}</h2>
          </div>
          <p {...rv("up", 160)} className="max-w-xs text-[15px] leading-relaxed opacity-65">{note}</p>
        </div>
        <ul className="mt-12 grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3 @5xl:gap-6">
          {items.map((s, i) => (
            <li key={s.id} className={i % 3 === 1 ? "@5xl:mt-12" : i % 3 === 2 ? "@5xl:mt-24" : ""}>
              <div {...rv(REVEALS[i % 4], i * 70)} className="group relative h-full overflow-hidden border border-current/15 p-7 [border-radius:var(--card)] @3xl:p-9">
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-(--accent) transition-transform duration-500 ease-out group-hover:scale-y-100" />
                <div className="relative transition-colors duration-500 group-hover:text-white">
                  <span className="font-display text-6xl leading-none opacity-20 tabular-nums">{num(i)}</span>
                  <p className="mt-10 font-display text-2xl leading-tight @3xl:text-[1.9rem]">{s.name}</p>
                  {s.description && <p className="mt-2 text-[15px] leading-relaxed opacity-70">{s.description}</p>}
                  {s.price && <p className="mt-6 text-lg font-semibold text-(--accent) transition-colors duration-500 group-hover:text-white">{s.price}</p>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Prestations en grand index : le titre reste en place pendant que la liste défile. */
function ServiceIndex({ id, kicker, title, note, items }: ServicesProps) {
  return (
    <section id={id} className="st-grain relative isolate overflow-hidden bg-(--ink) px-6 py-20 text-[#f6f1e8] @3xl:px-14 @3xl:py-32">
      <div className="st-blob pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[520px] w-[520px] rounded-full bg-(--accent) opacity-25 blur-[130px]" />
      <div className="mx-auto grid max-w-7xl gap-10 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:gap-20">
        <div className="@3xl:sticky @3xl:top-24 @3xl:self-start">
          <p {...rv("up")} className="text-xs font-semibold tracking-[0.3em] text-(--accent-l) uppercase">{kicker}</p>
          <h2 {...rv("up", 80)} className="mt-4 font-display text-[clamp(2.6rem,6.4cqw,5.4rem)] leading-[0.95] tracking-[-0.03em]">{title}</h2>
          <p {...rv("up", 160)} className="mt-6 max-w-xs text-[15px] leading-relaxed text-white/60">{note}</p>
        </div>
        <ul>
          {items.map((s, i) => (
            <li key={s.id} {...rv(i % 2 ? "right" : "left", i * 60)} className="group border-t border-white/15 py-7 last:border-b @3xl:py-9">
              <div className="flex items-baseline gap-5">
                <span className="text-sm text-(--accent-l) tabular-nums">{num(i)}</span>
                <p className="flex-1 font-display text-[clamp(1.7rem,4.2cqw,3.4rem)] leading-[1.05] transition-transform duration-500 ease-out group-hover:translate-x-3">{s.name}</p>
                {s.price && <p className="shrink-0 text-lg text-(--accent-l)">{s.price}</p>}
              </div>
              {s.description && <p className="mt-2 max-w-lg pl-10 text-[15px] leading-relaxed text-white/60">{s.description}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Services(p: ServicesProps) {
  return p.kind === 1 ? <ServiceCards {...p} /> : <ServiceIndex {...p} />;
}

type PinProps = Parameters<typeof PinGallery>[0];

const MOSAIC = [
  ["@3xl:col-span-7", "aspect-[4/3]", "clip"],
  ["@3xl:col-span-5 @3xl:mt-28", "aspect-[4/5]", "right"],
  ["@3xl:col-span-5 @3xl:-mt-20", "aspect-square", "left"],
  ["@3xl:col-span-7", "aspect-[16/10]", "scale"],
] as const;

/** Galerie en mosaïque décalée : quatre formats d'image, quatre entrées différentes. */
function GalleryMosaic({ kicker, title, items, hd, titleClass = "" }: PinProps) {
  return (
    <section className="relative bg-(--paper) px-6 py-20 text-(--ink) @3xl:px-14 @3xl:py-32">
      <div className="mx-auto max-w-7xl">
        <p {...rv("up")} className="text-xs font-semibold tracking-[0.3em] text-(--accent) uppercase">{kicker}</p>
        <h2 {...rv("up", 80)} className={`mt-4 text-[clamp(2.6rem,7.5cqw,6.4rem)] leading-[0.95] tracking-[-0.03em] ${titleClass}`}>{title}</h2>
        <div className="mt-12 grid gap-8 @3xl:grid-cols-12 @3xl:gap-6">
          {items.slice(0, 4).map((it, i) => (
            <figure key={i} {...rv(MOSAIC[i][2], i * 90)} className={MOSAIC[i][0]}>
              <div className={`st-zoom overflow-hidden [border-radius:var(--card)] ${MOSAIC[i][1]}`}>
                <Photo src={it.src} alt={it.alt} hd={hd} sizes="(min-width: 768px) 55vw, 100vw" className="h-full w-full" />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-3 text-[15px]">
                <span className="text-xs text-(--accent) tabular-nums">{num(i)}</span>{it.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Galerie en défilé continu : les images passent en boucle, la boucle s'arrête au survol. */
function GalleryStrip({ kicker, title, items, hd, titleClass = "" }: PinProps) {
  return (
    <section className="st-grain relative isolate overflow-hidden bg-(--ink) py-20 text-[#f6f1e8] @3xl:py-32">
      <div className="px-6 @3xl:px-14">
        <p {...rv("up")} className="text-xs font-semibold tracking-[0.3em] text-(--accent-l) uppercase">{kicker}</p>
        <h2 {...rv("up", 80)} className={`mt-4 text-[clamp(2.6rem,7.5cqw,6.4rem)] leading-[0.95] tracking-[-0.03em] ${titleClass}`}>{title}</h2>
      </div>
      <div {...rv("scale", 120)} className="st-marquee mt-12">
        <div className="st-marquee-track hover:[animation-play-state:paused]" style={{ "--dur": "52s" } as CSSProperties}>
          {[0, 1].map((k) => (
            <div key={k} className="st-marquee-row !items-start" aria-hidden={k === 1}>
              {items.map((it, i) => (
                <figure key={i} className={`mx-3 w-[64cqw] shrink-0 @3xl:mx-4 @3xl:w-[27cqw] ${i % 2 ? "mt-10 @3xl:mt-16" : ""}`}>
                  <div className={`st-zoom overflow-hidden ${i % 2 ? "aspect-square [border-radius:var(--card)]" : "aspect-[4/5] [border-radius:var(--arch)]"}`}>
                    <Photo src={it.src} alt={k ? "" : it.alt} hd={hd} sizes="(min-width: 768px) 30vw, 64vw" className="h-full w-full" />
                  </div>
                  <figcaption className="mt-3 flex items-baseline gap-3 text-[15px] text-white/80">
                    <span className="text-xs text-(--accent-l) tabular-nums">{num(i)}</span>{it.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Galerie du site : épinglée (0), en mosaïque (1) ou en défilé (2). */
export function GalleryMix({ kind, ...p }: PinProps & { kind: number }) {
  if (kind === 1) return <GalleryMosaic {...p} />;
  if (kind === 2) return <GalleryStrip {...p} />;
  return <PinGallery {...p} />;
}
