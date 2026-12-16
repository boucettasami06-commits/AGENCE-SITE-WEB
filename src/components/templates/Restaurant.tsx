import { arrange, siteLook } from "@/lib/sites/style";
import { Arrow, Spark, FictitiousNote, HoursList, mapsHref, Marquee, Photo, rv, ScrollBand, ScrubText, SplitTitle, telHref, ZoomReveal, type TemplateProps } from "./parts";
import { Fragment } from "react";
import { Hero } from "./heroes";
import { GalleryMix, Services } from "./sections";
import { SiteShell } from "./SiteShell";

const half = "(min-width: 768px) 50vw, 100vw";

export function RestaurantTemplate({ c, hd = true }: TemplateProps) {
  const [g1, g2, g3] = c.photos.gallery;
  const star = <span className="mx-6 text-(--accent-l) @3xl:mx-10"><Spark /></span>;
  const look = siteLook("restaurant", c);
  // Vocabulaire du commerce : une boulangerie n'a pas de « carte », un snack ne « réserve » pas.
  const w = c.words ?? {};
  const list = w.list ?? "La carte";
  const m = look.mirror;
  const intro = (
    <Fragment key="intro">
      {/* Présentation */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 @3xl:grid-cols-[1fr_1fr] @3xl:gap-20 @3xl:px-14 @3xl:py-36">
        <div className={`self-center ${m ? "@3xl:order-2" : ""}`}>
          <p {...rv("up")} className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-(--accent)">
            <span className="h-px w-10 bg-(--accent)" />Bienvenue
          </p>
          <h2 {...rv("up", 80)} className="mt-5 font-display text-[clamp(2.2rem,5.4cqw,4.5rem)] leading-[1.02] tracking-tight">{c.businessName}</h2>
          <ScrubText text={c.intro} className="mt-8 space-y-5 font-display text-[clamp(1.35rem,2.5cqw,2rem)] leading-[1.45] text-[#2b231c]" />
          {c.contact.phone && (
            <a {...rv("up", 240)} href={telHref(c.contact.phone)} className="group mt-10 inline-flex items-center gap-3 font-display text-2xl">
              <span className="st-link pb-1">{c.contact.phone}</span>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-(--accent) text-white transition-transform duration-500 group-hover:rotate-[-45deg]">
                <Arrow className="h-5 w-5" />
              </span>
            </a>
          )}
        </div>
        <div className="relative">
          <div {...rv("clip")} className="relative aspect-[4/5] overflow-hidden [border-radius:var(--arch)]">
            <Photo src={g1} alt={`Ambiance de ${c.businessName}`} hd={hd} sizes={half} className="st-px absolute inset-0 h-full w-full" />
          </div>
          <div {...rv("up", 250)} className={`absolute -bottom-8 w-[42%] ${m ? "-right-4 @3xl:-right-14" : "-left-4 @3xl:-left-14"}`}>
            <div className="st-px-slow aspect-square overflow-hidden [border-radius:var(--card)] border-[6px] border-(--paper) shadow-2xl shadow-black/25">
              <Photo src={g2} alt={`${c.activity} — ${c.businessName}`} hd={hd} sizes="25vw" className="h-full w-full" />
            </div>
          </div>
        </div>
      </section>
    </Fragment>
  );
  const carte = look.sv ? (
    <Services key="carte" kind={look.sv} id="carte" kicker={w.listKicker ?? "À table"} title={list} note={w.listNote ?? "Une carte courte, qui change avec le marché et les saisons."} items={c.services} photos={[g1, g2, g3, c.photos.hero]} hd={hd} />
  ) : (
    <Fragment key="carte">
      {/* Carte */}
      <section id="carte" className="relative overflow-hidden bg-(--ink) px-6 py-20 text-[#f6efe2] @3xl:px-14 @3xl:py-36">
        <div className="st-blob pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-(--accent) opacity-25 blur-[130px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:gap-24">
          <div>
            <p {...rv("up")} className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-(--accent-l)">
              <span className="h-px w-10 bg-(--accent-l)" />{w.listKicker ?? "À table"}
            </p>
            <h2 {...rv("up", 80)} className="mt-5 font-display text-[clamp(3rem,8cqw,6.5rem)] leading-[0.95] tracking-tight">
              La <em className="text-(--accent-l)">carte</em>
            </h2>
            <div {...rv("clip", 150)} className="mt-10 hidden aspect-[4/3] overflow-hidden rounded-[24px] @3xl:block">
              <Photo src={g3} alt={`Dans les coulisses de ${c.businessName}`} hd={hd} sizes="40vw" className="st-px h-full w-full" />
            </div>
          </div>
          <ul className="self-center">
            {c.services.map((s, i) => (
              <li key={s.id} {...rv("up", i * 90)} className="group border-b border-white/12 py-7 first:border-t @3xl:py-9">
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-sm text-white/35 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-2xl transition-transform duration-500 group-hover:translate-x-2 @3xl:text-[2rem]">{s.name}</span>
                  <span className="mb-1.5 flex-1 border-b border-dotted border-white/20" />
                  <span className="font-display text-xl text-(--accent-l) tabular-nums @3xl:text-2xl">{s.price}</span>
                </div>
                {s.description && <p className="mt-2 pl-9 text-[15px] text-white/55">{s.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Fragment>
  );
  const band = (
    <Fragment key="band">
      {/* Grands mots liés au défilement */}
      <ScrollBand
        items={c.services.map((s) => s.name)}
        className="border-y border-[#1d1813]/10 py-6 text-[#1d1813] @3xl:py-10"
        itemClass="font-display text-[clamp(2.6rem,8cqw,7rem)] leading-[1.05] italic"
      />
    </Fragment>
  );
  const gallery = (
    <Fragment key="gallery">
      {/* Galerie épinglée */}
      <GalleryMix kind={look.gv} seed={look.seed} journey={w.journey ?? ["Poussez la porte.", "Installez-vous où vous voulez.", "La cuisine s'occupe du reste.", "Votre table vous attend."]}
        kicker={w.galleryKicker ?? "En images"}
        title={w.gallery ?? "La maison"}
        hd={hd}
        radius="var(--card)"
        titleClass="font-display italic"
        items={[
          { src: g1, alt: `Ambiance de ${c.businessName}`, caption: w.captions?.[0] ?? "La salle" },
          { src: g2, alt: `${c.activity} — ${c.businessName}`, caption: c.services[0]?.name ?? list },
          { src: g3, alt: `Dans les coulisses de ${c.businessName}`, caption: w.captions?.[1] ?? "En cuisine" },
          { src: c.photos.hero, alt: `Salle de ${c.businessName}`, caption: c.contact.city },
        ]}
      />
    </Fragment>
  );
  return (
    <SiteShell still={!hd} font={look.font} motion={look.motion} seed={look.seed} className="bg-(--paper) text-[#1d1813]" style={look.vars}>
      {look.hero ? (
        <Hero kind={look.hero} c={c} hd={hd} nav={[["#carte", list], ["#horaires", "Horaires"], ["#contact", "Accès"]]} cta={w.cta ?? "Réserver"} more={["#carte", w.more ?? "Voir la carte"]} />
      ) : (
        <>
      {/* Accroche plein écran */}
      <header data-sc="out" className="st-grain relative isolate flex min-h-[680px] flex-col overflow-hidden text-[#fbf7ef] @3xl:min-h-[880px]">
        <Photo src={c.photos.hero} alt={`Salle de ${c.businessName}`} hd={hd} eager className="st-kenburns absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#120d09] via-[#120d09]/50 to-[#120d09]/40" />
        <nav className="animate-fade-up flex items-center justify-between gap-4 px-6 py-6 @3xl:px-14 @3xl:py-8">
          <span className="font-display text-xl tracking-tight @3xl:text-[1.7rem]">{c.businessName}</span>
          <div className="hidden items-center gap-10 text-[13px] font-medium uppercase tracking-[0.18em] @3xl:flex">
            <a href="#carte" className="st-link pb-1">{list}</a>
            <a href="#horaires" className="st-link pb-1">Horaires</a>
            <a href="#contact" className="st-link pb-1">Accès</a>
          </div>
          {c.contact.phone && (
            <a href={telHref(c.contact.phone)} className="shrink-0 whitespace-nowrap rounded-full border border-white/35 bg-white/5 px-3.5 py-2 text-xs backdrop-blur-md transition hover:bg-white hover:text-[#1d1813] @3xl:px-5 @3xl:py-2.5 @3xl:text-sm">
              {c.contact.phone}
            </a>
          )}
        </nav>

        <div className={`st-out mt-auto px-6 pb-8 @3xl:px-14 @3xl:pb-12 ${m ? "@3xl:[&>h1]:mx-auto @3xl:[&>h1]:text-center @3xl:[&>p]:justify-center @3xl:[&>div:nth-of-type(1)]:justify-center" : ""}`}>
          <p className="animate-fade-up mb-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-(--accent-l)">
            <span className="h-px w-10 bg-(--accent-l)" />
            {c.activity} · {c.contact.city}
          </p>
          <h1 className="max-w-[15ch] font-display text-[clamp(2.8rem,8.4cqw,7.5rem)] leading-[0.96] tracking-[-0.025em]">
            <SplitTitle text={c.title} delay={250} />
          </h1>
          <div className="animate-fade-up mt-9 flex flex-wrap gap-3 [animation-delay:900ms]">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="st-shine rounded-full bg-(--accent) px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-black/30 hover:brightness-110">
                {c.ctaLabel || "Réserver"}
              </a>
            )}
            <a href="#carte" className="group flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-sm font-semibold backdrop-blur-md transition hover:bg-white hover:text-[#1d1813]">
              Voir la carte <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
          <div className="animate-fade-up mt-12 flex items-end justify-between gap-6 border-t border-white/20 pt-5 text-sm text-white/75 [animation-delay:1100ms] @3xl:mt-16">
            <span>{c.contact.address}, {c.contact.postalCode} {c.contact.city}</span>
            <span className="hidden items-center gap-3 text-xs uppercase tracking-[0.25em] @3xl:flex">
              Découvrir
              <span className="relative block h-10 w-px overflow-hidden bg-white/20">
                <span className="st-cue absolute inset-0 bg-white" />
              </span>
            </span>
          </div>
        </div>
      </header>
        </>
      )}

      {/* Bandeau défilant */}
      <Marquee
        items={c.services.map((s) => s.name)}
        separator={star}
        duration={45}
        className="border-b border-[#1d1813]/10 bg-(--ink) py-5 text-[#f6efe2] @3xl:py-7"
        itemClass="font-display text-2xl italic @3xl:text-4xl"
      />

      {arrange([intro, carte, band, gallery], [[0, 1, 2, 3], [1, 2, 0, 3], [0, 3, 1, 2], [3, 0, 2, 1]], look.order, look.seed)}

      {/* Appel à réserver : la photo s'ouvre en plein écran */}
      <ZoomReveal src={c.photos.hero} back={c.businessName} hd={hd} className="bg-(--paper)" backClass="font-display italic text-[#1d1813]/15">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-(--accent-l)">{w.book ?? "Réservation"}</p>
          <h2 className="mx-auto mt-5 max-w-[14ch] font-display text-[clamp(2.6rem,7.5cqw,6.5rem)] leading-[0.98] tracking-tight">
            {w.tagline ?? <>Votre table vous <em>attend</em></>}
          </h2>
          {c.contact.phone && (
            <a href={telHref(c.contact.phone)} className="st-shine mt-10 inline-flex flex-wrap items-center justify-center gap-x-3 rounded-full bg-(--accent) px-9 py-5 text-base font-semibold shadow-2xl shadow-black/40 hover:brightness-110">
              <span>{c.ctaLabel || "Réserver"}</span><span className="hidden @xl:inline">·</span><span className="whitespace-nowrap">{c.contact.phone}</span>
            </a>
          )}
        </div>
      </ZoomReveal>

      {/* Horaires + accès */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 @3xl:grid-cols-2 @3xl:gap-20 @3xl:px-14 @3xl:py-32">
        <div id="horaires" {...rv("up")}>
          <h2 className="font-display text-4xl tracking-tight @3xl:text-6xl">Horaires</h2>
          <HoursList c={c} className="mt-8 divide-y divide-[#1d1813]/12 text-[1.05rem]" />
        </div>
        <div id="contact" {...rv("up", 120)} className="relative overflow-hidden rounded-[32px] bg-(--ink) p-9 text-[#f6efe2] @3xl:p-14">
          <div className="st-blob pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-(--accent) opacity-40 blur-[90px]" />
          <div className="relative">
            <h2 className="font-display text-4xl tracking-tight @3xl:text-6xl">{w.visit ?? "Nous trouver"}</h2>
            <address className="mt-8 space-y-1 text-lg not-italic leading-relaxed text-white/80">
              <p>{c.contact.address}</p>
              <p>{c.contact.postalCode} {c.contact.city}</p>
              {c.contact.phone && <p className="pt-4"><a className="st-link pb-0.5 font-display text-2xl text-white" href={telHref(c.contact.phone)}>{c.contact.phone}</a></p>}
              {c.contact.email && <p><a className="st-link pb-0.5" href={`mailto:${c.contact.email}`}>{c.contact.email}</a></p>}
            </address>
            <a href={mapsHref(c.contact)} target="_blank" rel="noreferrer" className="group mt-10 inline-flex items-center gap-2 rounded-full bg-[#f6efe2] px-7 py-4 text-sm font-semibold text-[#1d1813] transition hover:bg-white">
              Itinéraire <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </section>

      <footer className="overflow-hidden border-t border-[#1d1813]/10 pt-10">
        <Marquee
          items={[c.businessName]}
          separator={<span className="mx-8 text-[0.4em] text-(--accent)"><Spark /></span>}
          duration={50}
          itemClass="st-outline font-display text-[clamp(4rem,13cqw,11rem)] leading-none tracking-tight text-[#1d1813]/60"
        />
        <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 px-6 pb-8 text-sm text-[#6b5f52] @3xl:flex-row @3xl:justify-between @3xl:px-14">
          <span>© {c.businessName} — {c.contact.city}</span>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </SiteShell>
  );
}
