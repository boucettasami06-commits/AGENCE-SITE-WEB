import type { SiteContent } from "@/lib/types";
import { Arrow, Photo, SplitTitle, telHref } from "./parts";

export interface HeroProps {
  /** 1 : éditorial · 2 : mosaïque · 3 : affiche (0 : l'en-tête propre au métier, hors de ce fichier). */
  kind: number;
  c: SiteContent;
  hd: boolean;
  nav: [href: string, label: string][];
  cta: string;
  more: [href: string, label: string];
}

const firstParagraph = (text: string) => text.split(/\n+/).find((p) => p.trim()) ?? "";

function Nav({ c, nav, dark }: Pick<HeroProps, "c" | "nav"> & { dark: boolean }) {
  return (
    <nav className="animate-fade-up relative z-10 flex items-center justify-between gap-4 px-6 py-6 @3xl:px-14 @3xl:py-8">
      <span className="font-display text-xl leading-tight tracking-tight @3xl:text-[1.7rem]">{c.businessName}</span>
      <div className="hidden items-center gap-10 text-[13px] font-medium tracking-[0.16em] uppercase @3xl:flex">
        {nav.map(([href, label]) => <a key={href} href={href} className="st-link pb-1">{label}</a>)}
      </div>
      {c.contact.phone && (
        <a
          href={telHref(c.contact.phone)}
          className={`shrink-0 rounded-full border px-3.5 py-2 text-xs whitespace-nowrap transition @3xl:px-5 @3xl:py-2.5 @3xl:text-sm ${dark ? "border-white/35 bg-white/5 backdrop-blur-md hover:bg-white hover:text-black" : "border-current/25 hover:bg-(--ink) hover:text-white"}`}
        >
          {c.contact.phone}
        </a>
      )}
    </nav>
  );
}

function Actions({ c, cta, more, dark, center = false }: Pick<HeroProps, "c" | "cta" | "more"> & { dark: boolean; center?: boolean }) {
  return (
    <div className={`animate-fade-up flex flex-wrap items-center gap-3 [animation-delay:900ms] ${center ? "justify-center" : ""}`}>
      {c.contact.phone && (
        <a href={telHref(c.contact.phone)} className="st-shine rounded-full bg-(--accent) px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-black/20 hover:brightness-110">
          {c.ctaLabel || cta}
        </a>
      )}
      <a
        href={more[0]}
        className={`group flex items-center gap-2 rounded-full border px-7 py-4 text-sm font-semibold transition ${dark ? "border-white/30 bg-white/10 backdrop-blur-md hover:bg-white hover:text-black" : "border-current/25 hover:bg-(--ink) hover:text-white"}`}
      >
        {more[1]} <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </a>
    </div>
  );
}

/** Éditorial : un titre d'affiche sur fond clair, puis une grande image panoramique. */
function Editorial({ c, hd, nav, cta, more }: HeroProps) {
  return (
    <header data-sc="out" className="relative bg-(--paper) text-(--ink)">
      <Nav c={c} nav={nav} dark={false} />
      <div className="st-out px-6 pt-4 @3xl:px-14 @3xl:pt-8">
        <p className="animate-fade-up flex items-center gap-4 text-xs font-semibold tracking-[0.3em] text-(--accent) uppercase">
          <span className="h-px w-10 bg-(--accent)" />{c.activity} · {c.contact.city}
        </p>
        <h1 style={fit(c.title)} className="mt-6 font-display text-[clamp(3rem,11.5cqw,11rem)] leading-[0.9] tracking-[-0.04em]">
          <SplitTitle text={c.title} delay={200} />
        </h1>
        <div className="mt-9 grid gap-7 @3xl:mt-12 @3xl:grid-cols-[1fr_24rem] @3xl:items-end">
          <Actions c={c} cta={cta} more={more} dark={false} />
          <p className="animate-fade-up border-l border-current/20 pl-5 text-[15px] leading-relaxed opacity-75 [animation-delay:1000ms]">{firstParagraph(c.intro)}</p>
        </div>
      </div>
      <div className="mt-10 px-3 pb-3 @3xl:mt-16 @3xl:px-5 @3xl:pb-5">
        <div className="st-grain relative aspect-[4/3] overflow-hidden [border-radius:var(--card)] @3xl:aspect-[21/9]">
          <Photo src={c.photos.hero} alt={c.businessName} hd={hd} eager className="st-kenburns h-full w-full" />
          <p className="absolute bottom-4 left-4 rounded-full bg-black/45 px-4 py-2 text-xs text-white backdrop-blur-md @3xl:bottom-6 @3xl:left-6 @3xl:text-sm">
            {[c.contact.address, `${c.contact.postalCode} ${c.contact.city}`.trim()].filter(Boolean).join(", ")}
          </p>
        </div>
      </div>
    </header>
  );
}

/** Mosaïque : fond sombre, texte à gauche, trois images superposées à des vitesses différentes. */
function Mosaic({ c, hd, nav, cta, more }: HeroProps) {
  const [g1, g2] = c.photos.gallery;
  return (
    <header data-sc="out" className="st-grain relative isolate overflow-hidden bg-(--ink) text-[#f6f1e8]">
      <div className="st-blob pointer-events-none absolute -top-40 -right-32 -z-10 h-[620px] w-[620px] rounded-full bg-(--accent) opacity-30 blur-[140px]" />
      <Nav c={c} nav={nav} dark />
      <div className="relative mx-auto grid max-w-[1500px] gap-12 px-6 pt-4 pb-16 @3xl:grid-cols-12 @3xl:gap-6 @3xl:px-14 @3xl:pb-28">
        <div className="st-out relative z-10 @3xl:col-span-7 @3xl:pt-20">
          <p className="animate-fade-up text-xs font-semibold tracking-[0.3em] text-(--accent-l) uppercase">{c.activity} — {c.contact.city}</p>
          <h1 style={fit(c.title)} className="mt-6 font-display text-[clamp(2.8rem,8.2cqw,7.6rem)] leading-[0.95] tracking-[-0.03em] @3xl:-mr-24">
            <SplitTitle text={c.title} delay={200} />
          </h1>
          <p className="animate-fade-up mt-8 max-w-md text-[1.05rem] leading-relaxed text-white/70 [animation-delay:800ms]">{firstParagraph(c.intro)}</p>
          <div className="mt-10"><Actions c={c} cta={cta} more={more} dark /></div>
        </div>
        <div className="relative min-h-[440px] @3xl:col-span-5 @3xl:min-h-[660px]">
          <div className="st-px-slow absolute top-0 right-0 aspect-[3/4] w-[74%] overflow-hidden [border-radius:var(--arch)] shadow-2xl shadow-black/40">
            <Photo src={c.photos.hero} alt={c.businessName} hd={hd} eager className="st-kenburns h-full w-full" />
          </div>
          <div className="absolute bottom-0 left-0 aspect-square w-[50%] overflow-hidden border-[6px] border-(--ink) [border-radius:var(--card)] shadow-2xl shadow-black/40">
            <Photo src={g1 || c.photos.hero} alt="" hd={hd} className="h-full w-full" />
          </div>
          {g2 && (
            <div className="st-float absolute top-[8%] left-[2%] hidden aspect-[4/3] w-[34%] overflow-hidden border-[5px] border-(--ink) [border-radius:var(--card)] @3xl:block">
              <Photo src={g2} alt="" hd={hd} className="h-full w-full" />
            </div>
          )}
          <p className="absolute right-3 bottom-4 rounded-full bg-(--accent) px-4 py-2 text-xs font-semibold text-white shadow-xl">{c.contact.city}</p>
        </div>
      </div>
    </header>
  );
}

/** Affiche : la photo dans un cadre arrondi, le titre centré comme une affiche. */
function Poster({ c, hd, nav, cta, more }: HeroProps) {
  return (
    <header data-sc="out" className="relative bg-(--paper) p-2.5 @3xl:p-4">
      <div className="st-grain relative isolate flex min-h-[660px] flex-col overflow-hidden text-white [border-radius:var(--card)] @3xl:min-h-[860px]">
        <Photo src={c.photos.hero} alt={c.businessName} hd={hd} eager className="st-kenburns absolute inset-0 -z-20 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 via-black/30 to-black/80" />
        <Nav c={c} nav={nav} dark />
        <div className="st-out m-auto max-w-5xl px-6 py-10 text-center">
          <p className="animate-fade-up inline-flex items-center gap-3 rounded-full border border-white/30 px-4 py-1.5 text-[11px] font-semibold tracking-[0.28em] uppercase backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-(--accent-l)" />{c.activity} · {c.contact.city}
          </p>
          <h1 style={fit(c.title)} className="mt-8 font-display text-[clamp(3rem,9.6cqw,9rem)] leading-[0.94] tracking-[-0.03em]">
            <SplitTitle text={c.title} delay={200} />
          </h1>
          <div className="mt-10"><Actions c={c} cta={cta} more={more} dark center /></div>
        </div>
        <div className="animate-fade-up flex items-end justify-between gap-4 px-6 pb-6 text-[11px] tracking-[0.25em] text-white/75 uppercase [animation-delay:1100ms] @3xl:px-10 @3xl:pb-8">
          <span>{c.contact.address}</span>
          <span className="hidden items-center gap-3 @3xl:flex">
            Défiler
            <span className="relative block h-10 w-px overflow-hidden bg-white/25"><span className="st-cue absolute inset-0 bg-white" /></span>
          </span>
        </div>
      </div>
    </header>
  );
}

/** Une accroche longue (nom du commerce + phrase) passe dans une taille plus sage : elle ne déborde plus de l'écran. */
const fit = (title: string) => (title.length > 46 ? { fontSize: "clamp(2rem, 5.2cqw, 4.8rem)", lineHeight: 1 } : title.length > 30 ? { fontSize: "clamp(2.4rem, 6.8cqw, 6.4rem)" } : undefined);

export function Hero(p: HeroProps) {
  if (p.kind === 1) return <Editorial {...p} />;
  if (p.kind === 2) return <Mosaic {...p} />;
  return <Poster {...p} />;
}
