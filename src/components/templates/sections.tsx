import type { CSSProperties } from "react";
import type { ServiceItem } from "@/lib/types";
import { Photo, PinGallery, rv } from "./parts";

const num = (i: number) => String(i + 1).padStart(2, "0");
const REVEALS = ["up", "scale", "left", "right"] as const;

interface ServicesProps {
  /** 1 : cartes décalées · 2 : grand index sur fond sombre · 3 : liste épinglée, l'élément actif et sa photo changent au défilement (0 : le bloc propre au métier, hors de ce fichier). */
  kind: number;
  id: string;
  kicker: string;
  title: string;
  note: string;
  items: ServiceItem[];
  /** Photos associées aux prestations (variante 3). */
  photos?: string[];
  hd?: boolean;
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

/**
 * Prestations en projecteur : la section reste en place pendant que l'on défile ;
 * la prestation active s'allume, les autres s'effacent, et sa photo remplace la précédente.
 */
function ServiceSpotlight({ id, kicker, title, note, items, photos = [], hd = true }: ServicesProps) {
  const list = items.slice(0, 6);
  const pics = photos.filter(Boolean);
  return (
    <section id={id} data-sc="pin" className="st-sp relative bg-(--ink) text-[#f6f1e8]" style={{ "--n": list.length } as CSSProperties}>
      <div className="st-sp-view st-grain isolate overflow-hidden px-6 py-20 @3xl:px-14">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 @3xl:grid-cols-[1.15fr_0.85fr] @3xl:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] text-(--accent-l) uppercase">{kicker} · {title}</p>
            <ul className="mt-6 @3xl:mt-8">
              {list.map((s, i) => (
                <li key={s.id} className="st-sp-item py-1.5 @3xl:py-2" style={{ "--i": i } as CSSProperties}>
                  <p className="font-display text-[clamp(1.9rem,5.4cqw,4.6rem)] leading-[1.02] tracking-[-0.03em]">{s.name}</p>
                  <p className="st-sp-more flex flex-wrap items-baseline gap-x-4 text-[15px] text-white/70">
                    {s.price && <span className="font-semibold text-(--accent-l)">{s.price}</span>}
                    {s.description && <span>{s.description}</span>}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-sm text-sm text-white/50">{note}</p>
          </div>
          {pics.length > 0 && (
            <div className="st-sp-plate relative mx-auto aspect-square w-full max-w-[30rem]">
              {list.map((s, i) => (
                <div key={s.id} className="st-sp-pic absolute inset-0 overflow-hidden rounded-full shadow-2xl shadow-black/50" style={{ "--i": i } as CSSProperties}>
                  <Photo src={pics[i % pics.length]} alt={s.name} hd={hd} sizes="(min-width: 768px) 40vw, 90vw" className="h-full w-full" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Services(p: ServicesProps) {
  if (p.kind === 3) return <ServiceSpotlight {...p} />;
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

/**
 * Parcours immersif : la section reste en place et l'on avance dans le lieu plan après plan.
 * Chaque image grossit comme si l'on s'en approchait, puis laisse place à la suivante ;
 * une courte phrase accompagne chaque plan.
 */
function GalleryJourney({ items, hd, journey = [], titleClass = "", seed = 0 }: PinProps & { journey?: string[]; seed?: number }) {
  // L'ordre des plans, la transition de chacun, le mouvement dans l'image et la place des légendes dépendent du site.
  const start = seed % items.length;
  const shots = [...items.slice(start), ...items.slice(0, start)].filter((x) => x?.src).slice(0, 4);
  return (
    <section data-sc="pin" data-pos={seed % 4} className="st-jr relative bg-(--ink) text-white" style={{ "--n": shots.length } as CSSProperties}>
      <div className="st-jr-view overflow-hidden">
        {shots.map((it, i) => (
          <div key={i} className="st-jr-layer" data-tr={seed ? (seed + i * 2) % 5 : 0} data-im={seed ? (seed + i) % 4 : 0} style={{ "--i": i } as CSSProperties}>
            <Photo src={it.src} alt={it.alt} hd={hd} className="h-full w-full" />
          </div>
        ))}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25" />
        {shots.map((it, i) => (
          <p key={i} className={`st-jr-cap ${titleClass}`} style={{ "--i": i } as CSSProperties}>
            <span className="mb-2 block text-[11px] font-semibold tracking-[0.3em] not-italic text-(--accent-l) uppercase [font-family:var(--font-sans)]">{String(i + 1).padStart(2, "0")} · {it.caption}</span>
            {journey[i] ?? it.caption}
          </p>
        ))}
        <div className="st-jr-bar" aria-hidden><span /></div>
      </div>
    </section>
  );
}

/** Galerie du site : épinglée (0), en mosaïque (1), en défilé (2) ou en parcours immersif (3). */
export function GalleryMix({ kind, journey, seed = 0, ...p }: PinProps & { kind: number; journey?: string[]; seed?: number }) {
  if (kind === 3) return <GalleryJourney {...p} journey={journey} seed={seed} />;
  if (kind === 1) return <GalleryMosaic {...p} />;
  if (kind === 2) return <GalleryStrip {...p} />;
  return <PinGallery {...p} />;
}
