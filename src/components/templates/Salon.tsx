import { arrange, siteLook } from "@/lib/sites/style";
import { Arrow, Spark, FictitiousNote, HoursList, mapsHref, Marquee, Paragraphs, Photo, rv, ScrollBand, SplitTitle, telHref, ZoomReveal, type TemplateProps } from "./parts";
import { Fragment } from "react";
import { Hero } from "./heroes";
import { GalleryMix, Services } from "./sections";
import { SiteShell } from "./SiteShell";

const half = "(min-width: 768px) 50vw, 100vw";

export function SalonTemplate({ c, hd = true }: TemplateProps) {
  const [g1, g2, g3] = c.photos.gallery;
  const badge = `${c.activity} · ${c.contact.city} · Sur rendez-vous · `;
  const look = siteLook("coiffure", c);
  // Vocabulaire du commerce : un institut, un barbier ou une boutique ne parlent pas comme un salon de coiffure.
  const w = c.words ?? {};
  const list = w.list ?? "Prestations";
  const note = w.listNote ?? "Tarifs indicatifs, ajustés selon la longueur et l'épaisseur des cheveux.";
  const m = look.mirror;
  const prestations = look.sv ? (
    <Services key="prestations" kind={look.sv} id="prestations" kicker={w.listKicker ?? "Le salon"} title={list} note={note} items={c.services} photos={[g1, g2, g3, c.photos.hero]} hd={hd} />
  ) : (
    <Fragment key="prestations">
      {/* Prestations */}
      <section id="prestations" className="relative px-6 py-20 @3xl:px-14 @3xl:py-36">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-end @3xl:justify-between">
            <h2 {...rv("up")} className="font-display text-[clamp(3rem,7.5cqw,6rem)] leading-none tracking-tight italic">{list}</h2>
            <p {...rv("up", 100)} className="max-w-xs text-[#5d5a55]">{note}</p>
          </div>
          <ul className="mt-14">
            {c.services.map((s, i) => (
              <li key={s.id} {...rv("up", i * 80)} className="group relative border-t border-black/12 last:border-b">
                <span className="absolute inset-0 origin-left scale-x-0 bg-[color-mix(in_srgb,var(--accent)_10%,white)] transition-transform duration-700 ease-out group-hover:scale-x-100" />
                <div className="relative flex flex-col gap-2 px-1 py-7 transition-[padding] duration-500 group-hover:px-5 @xl:flex-row @xl:items-center @xl:gap-8 @3xl:py-9">
                  <span className="font-display text-sm text-(--accent) tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex-1">
                    <p className="font-display text-2xl @3xl:text-[2rem]">{s.name}</p>
                    {s.description && <p className="mt-1 text-[15px] text-[#77736c]">{s.description}</p>}
                  </div>
                  <p className="shrink-0 font-display text-2xl text-(--accent) italic">{s.price}</p>
                </div>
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
        className="relative py-4 text-[#22211f] @3xl:py-8"
        itemClass="font-display text-[clamp(2.6rem,8cqw,7rem)] leading-[1.05] italic"
      />
    </Fragment>
  );
  const gallery = (
    <Fragment key="gallery">
      {/* Galerie épinglée */}
      <GalleryMix kind={look.gv} seed={look.seed} journey={w.journey ?? ["Entrez, on vous attendait.", "Prenez place.", "On prend le temps de bien faire.", "Vous repartez comme vous l'aviez imaginé."]}
        kicker={w.galleryKicker ?? "Le salon en images"}
        title={w.gallery ?? "Réalisations"}
        hd={hd}
        radius="var(--arch)"
        className="relative"
        titleClass="font-display italic"
        items={[
          { src: g1, alt: `${c.activity} — ${c.businessName}`, caption: c.services[0]?.name ?? list },
          { src: g2, alt: `Réalisation de ${c.businessName}`, caption: c.services[1]?.name ?? list },
          { src: g3, alt: `Détail chez ${c.businessName}`, caption: c.services[2]?.name ?? list },
          { src: c.photos.hero, alt: `Intérieur de ${c.businessName}`, caption: w.captions?.[0] ?? "Le salon" },
        ]}
      />
    </Fragment>
  );
  return (
    <SiteShell still={!hd} font={look.font} motion={look.motion} seed={look.seed} className="relative overflow-x-clip bg-(--paper) font-sans text-[#22211f]" style={look.vars}>
      {/* Halos de couleur */}
      <div className="st-blob pointer-events-none absolute -top-40 -left-40 h-[560px] w-[560px] rounded-full bg-(--accent) opacity-[0.16] blur-[120px]" />
      <div className="st-blob pointer-events-none absolute top-[520px] -right-52 h-[480px] w-[480px] rounded-full bg-(--accent) opacity-[0.12] blur-[120px] [animation-delay:-9s]" />

      {look.hero ? (
        <Hero kind={look.hero} c={c} hd={hd} nav={[["#prestations", list], ["#horaires", "Horaires"], ["#contact", "Contact"]]} cta={w.cta ?? "Prendre rendez-vous"} more={["#prestations", w.more ?? "Voir les tarifs"]} />
      ) : (
        <>
      <nav className="animate-fade-up relative flex items-center justify-between gap-4 px-6 py-6 @3xl:px-14 @3xl:py-8">
        <span className="font-display text-xl leading-tight italic tracking-tight @3xl:text-3xl">{c.businessName}</span>
        <div className="hidden gap-10 text-sm text-[#5d5a55] @3xl:flex">
          <a href="#prestations" className="st-link pb-1 hover:text-black">{list}</a>
          <a href="#horaires" className="st-link pb-1 hover:text-black">Horaires</a>
          <a href="#contact" className="st-link pb-1 hover:text-black">Contact</a>
        </div>
        {c.contact.phone && (
          <a href={telHref(c.contact.phone)} className="st-shine shrink-0 whitespace-nowrap rounded-full bg-(--accent) px-4 py-2.5 text-[13px] @3xl:px-5 @3xl:text-sm font-medium text-white shadow-lg shadow-(--accent)/30 hover:brightness-110">
            {c.ctaLabel || "Rendez-vous"}
          </a>
        )}
      </nav>

      <header data-sc="out" className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pt-6 pb-20 @3xl:grid-cols-[1.05fr_0.95fr] @3xl:gap-20 @3xl:px-14 @3xl:pt-12 @3xl:pb-32">
        <div className={`st-out order-2 ${m ? "@3xl:order-2" : "@3xl:order-1"}`}>
          <p className="animate-fade-up flex items-center gap-3 text-sm font-medium text-(--accent)">
            <span className="h-px w-8 bg-(--accent)" />{c.activity} · {c.contact.city}
          </p>
          <h1 className="mt-6 font-display text-[clamp(2.6rem,6.6cqw,5.6rem)] leading-[1.02] tracking-[-0.02em]">
            <SplitTitle text={c.title} delay={150} />
          </h1>
          <div className="animate-fade-up mt-8 max-w-xl space-y-4 text-[1.08rem] leading-[1.75] text-[#5d5a55] [animation-delay:600ms]">
            <Paragraphs text={c.intro} />
          </div>
          <div className="animate-fade-up mt-10 flex flex-wrap items-center gap-5 [animation-delay:750ms]">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="st-shine rounded-full bg-[#22211f] px-8 py-4 text-sm font-medium text-white shadow-xl shadow-black/15 hover:bg-black">
                Appeler le salon
              </a>
            )}
            <a href="#prestations" className="group flex items-center gap-2 text-sm font-medium">
              <span className="st-link pb-1">{w.more ?? "Voir les tarifs"}</span>
              <Arrow className="h-4 w-4 text-(--accent) transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>

        <div className={`relative order-1 ${m ? "@3xl:order-1" : "@3xl:order-2"}`}>
          <div className="animate-fade-up relative aspect-[4/5] overflow-hidden [border-radius:var(--arch)] shadow-2xl shadow-black/15 [animation-duration:1.2s]">
            <Photo src={c.photos.hero} alt={`Intérieur de ${c.businessName}`} hd={hd} sizes={half} eager className="st-kenburns h-full w-full" />
          </div>
          {/* Pastille tournante */}
          <div className="absolute -top-2 -left-3 grid h-28 w-28 place-items-center rounded-full bg-(--paper) shadow-xl shadow-black/10 @3xl:-left-10 @3xl:h-36 @3xl:w-36">
            <svg viewBox="0 0 100 100" className="st-spin absolute inset-1.5 text-[#22211f]" aria-hidden>
              <defs><path id="st-cercle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
              <text fontSize="8.4" letterSpacing="1.6" fill="currentColor" className="font-medium uppercase">
                <textPath href="#st-cercle" textLength="236">{badge}</textPath>
              </text>
            </svg>
            <span className="font-display text-3xl text-(--accent) italic @3xl:text-4xl"><Spark /></span>
          </div>
          <div className="st-float absolute -bottom-6 right-4 rounded-2xl bg-white/90 px-6 py-4 shadow-2xl shadow-black/10 backdrop-blur @3xl:-right-6">
            <p className="text-xs text-[#8a867f]">{w.book ?? "Sur rendez-vous"}</p>
            <p className="font-display text-xl">{c.contact.phone || c.contact.city}</p>
          </div>
        </div>
      </header>
        </>
      )}

      <Marquee
        items={c.services.map((s) => s.name)}
        separator={<span className="mx-6 text-(--accent) @3xl:mx-10"><Spark /></span>}
        duration={42}
        className="relative border-y border-black/10 py-5 @3xl:py-7"
        itemClass="font-display text-2xl italic @3xl:text-[2.6rem]"
      />

      {arrange([prestations, band, gallery], [[0, 1, 2], [2, 0, 1], [0, 2, 1], [1, 2, 0]], look.order, look.seed)}

      {/* La photo s'ouvre en plein écran */}
      <ZoomReveal src={g2 || c.photos.hero} back={c.businessName} hd={hd} className="relative mb-20 @3xl:mb-32" backClass="font-display italic text-[#22211f]/15">
        <div>
          <p className="text-sm font-medium text-(--accent-l)">{w.book ?? "Sur rendez-vous"}</p>
          <h2 className="mx-auto mt-4 max-w-[13ch] font-display text-[clamp(2.6rem,7.5cqw,6.5rem)] leading-[1] tracking-tight italic">{w.tagline ?? "Prenez un moment pour vous"}</h2>
          {c.contact.phone && (
            <a href={telHref(c.contact.phone)} className="st-shine mt-10 inline-flex flex-wrap items-center justify-center gap-x-3 rounded-full bg-(--accent) px-9 py-5 text-base font-medium shadow-2xl shadow-black/30 hover:brightness-110">
              <span>{c.ctaLabel || "Prendre rendez-vous"}</span><span className="hidden @xl:inline">·</span><span className="whitespace-nowrap">{c.contact.phone}</span>
            </a>
          )}
        </div>
      </ZoomReveal>

      {/* Horaires + contact */}
      <section className="relative mx-auto grid max-w-7xl gap-6 px-6 pb-24 @3xl:grid-cols-2 @3xl:gap-8 @3xl:px-14">
        <div id="horaires" {...rv("up")} className="rounded-[32px] border border-black/10 bg-white/60 p-9 backdrop-blur @3xl:p-12">
          <h2 className="font-display text-4xl italic @3xl:text-5xl">Horaires</h2>
          <HoursList c={c} className="mt-6" rowClass="border-b border-black/8 last:border-0" />
        </div>
        <div id="contact" {...rv("up", 120)} className="relative flex flex-col justify-between overflow-hidden rounded-[32px] bg-(--ink) p-9 text-white @3xl:p-12">
          <div className="st-blob pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-(--accent) opacity-50 blur-[90px]" />
          <div className="relative">
            <h2 className="font-display text-4xl italic @3xl:text-5xl">{w.visit ?? "Venir au salon"}</h2>
            <address className="mt-6 text-lg not-italic leading-relaxed text-white/80">
              {c.contact.address}<br />{c.contact.postalCode} {c.contact.city}
            </address>
            {c.contact.phone && <a className="mt-5 block font-display text-3xl" href={telHref(c.contact.phone)}>{c.contact.phone}</a>}
            {c.contact.email && <a className="st-link mt-2 inline-block pb-0.5 text-white/80" href={`mailto:${c.contact.email}`}>{c.contact.email}</a>}
          </div>
          <div className="relative mt-10 flex flex-wrap gap-3">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="st-shine rounded-full bg-(--accent) px-7 py-4 text-sm font-medium hover:brightness-110">
                {c.ctaLabel || "Prendre rendez-vous"}
              </a>
            )}
            <a href={mapsHref(c.contact)} target="_blank" rel="noreferrer" className="group flex items-center gap-2 rounded-full border border-white/30 px-7 py-4 text-sm transition hover:bg-white hover:text-[#22211f]">
              Itinéraire <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-black/10 pt-10">
        <Marquee
          items={[c.businessName]}
          separator={<span className="mx-8 text-[0.4em] text-(--accent)"><Spark /></span>}
          duration={50}
          reverse
          itemClass="font-display text-[clamp(4rem,13cqw,11rem)] leading-none tracking-tight italic text-[#22211f]/10"
        />
        <div className="mx-auto mt-8 flex max-w-7xl flex-col gap-2 px-6 pb-8 text-sm text-[#8a867f] @3xl:flex-row @3xl:justify-between @3xl:px-14">
          <span>© {c.businessName}</span>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </SiteShell>
  );
}
