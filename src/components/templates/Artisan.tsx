import { arrange, siteLook } from "@/lib/sites/style";
import { Arrow, FictitiousNote, HoursList, mapsHref, Marquee, Photo, rv, ScrollBand, ScrubText, SplitTitle, telHref, ZoomReveal, type TemplateProps } from "./parts";
import { Fragment } from "react";
import { Hero } from "./heroes";
import { GalleryMix, Services } from "./sections";
import { SiteShell } from "./SiteShell";

const STEPS = [
  { t: "Vous nous appelez", d: "Décrivez votre besoin ou votre panne : nous fixons un rendez-vous." },
  { t: "Devis gratuit", d: "Un chiffrage clair, remis avant de commencer les travaux." },
  { t: "Intervention", d: "Le chantier est réalisé proprement, puis contrôlé avec vous." },
];

export function ArtisanTemplate({ c, hd = true }: TemplateProps) {
  const [g1, g2, g3] = c.photos.gallery;
  const look = siteLook("artisan", c);
  const m = look.mirror;
  const intro = (
    <Fragment key="intro">
      {/* Présentation */}
      <section className={`mx-auto grid max-w-[86rem] gap-10 px-6 py-20 @3xl:gap-20 @3xl:px-12 @3xl:py-32 ${m ? "@3xl:grid-cols-1 @3xl:gap-10" : "@3xl:grid-cols-[1fr_1.2fr]"}`}>
        <div>
          <p {...rv("up")} className="flex items-center gap-3 text-sm font-semibold tracking-[0.18em] text-(--accent) uppercase">
            <span className="h-0.5 w-8 bg-(--accent)" />Qui sommes-nous
          </p>
          <h2 {...rv("up", 80)} className="mt-4 text-[clamp(2.2rem,5cqw,4.2rem)] leading-[1.02] font-bold tracking-[-0.03em]">{c.businessName}</h2>
        </div>
        <ScrubText text={c.intro} className="space-y-5 text-[clamp(1.35rem,2.6cqw,2.1rem)] leading-[1.35] font-medium tracking-[-0.01em] text-[#15181d]" />
      </section>
    </Fragment>
  );
  const services = look.sv ? (
    <Services key="services" kind={look.sv} id="services" kicker="Savoir-faire" title="Nos services" note="Un devis clair avant chaque intervention, sans engagement." items={c.services} photos={[g1, g2, g3, c.photos.hero]} hd={hd} />
  ) : (
    <Fragment key="services">
      {/* Services */}
      <section id="services" className="bg-white px-6 py-20 @3xl:px-12 @3xl:py-32">
        <div className="mx-auto max-w-7xl">
          <h2 {...rv("up")} className="text-[clamp(2.2rem,5cqw,4.2rem)] leading-none font-bold tracking-[-0.03em]">Nos services</h2>
          <div className="mt-12 grid gap-5 @xl:grid-cols-2 @4xl:grid-cols-3">
            {c.services.map((s, i) => (
              <article key={s.id} {...rv("up", (i % 3) * 110)} className="group relative overflow-hidden [border-radius:var(--card)] border border-black/10 bg-[#f7f6f3] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-transparent hover:bg-[#15181d] hover:text-white hover:shadow-2xl hover:shadow-black/25">
                <span className="absolute top-0 left-0 h-1 w-full origin-left scale-x-0 bg-(--accent) transition-transform duration-700 group-hover:scale-x-100" />
                <div className="flex items-start justify-between">
                  <span className="text-5xl font-bold tracking-tighter text-black/10 transition-colors duration-500 group-hover:text-(--accent-l)">{String(i + 1).padStart(2, "0")}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-current/20 transition-transform duration-500 group-hover:-rotate-45">
                    <Arrow className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="mt-8 text-2xl font-semibold tracking-tight">{s.name}</h3>
                {s.description && <p className="mt-3 text-[#5b616b] transition-colors duration-500 group-hover:text-white/70">{s.description}</p>}
                {s.price && <p className="mt-6 inline-block rounded-full bg-black/5 px-3 py-1 text-sm font-semibold transition-colors duration-500 group-hover:bg-white/10">{s.price}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
    </Fragment>
  );
  const steps = (
    <Fragment key="steps">
      {/* Déroulement */}
      <section className="mx-auto max-w-[86rem] px-6 py-20 @3xl:px-12 @3xl:py-32">
        <h2 {...rv("up")} className="text-[clamp(2.2rem,5cqw,4.2rem)] leading-none font-bold tracking-[-0.03em]">Comment ça se passe</h2>
        <div className="relative mt-14 grid gap-10 @3xl:grid-cols-3 @3xl:gap-8">
          <span data-rv="line" className="absolute top-7 left-0 hidden h-0.5 w-full bg-(--accent)/30 @3xl:block" />
          {STEPS.map((s, i) => (
            <div key={s.t} {...rv("up", i * 180)} className="relative">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-(--accent) text-lg font-bold text-white shadow-lg shadow-(--accent)/40 ring-8 ring-(--paper)">{i + 1}</span>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{s.t}</h3>
              <p className="mt-2 max-w-xs text-[#5b616b]">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </Fragment>
  );
  const gallery = (
    <Fragment key="gallery">
      {/* Grands mots liés au défilement */}
      <ScrollBand
        items={c.services.map((s) => s.name)}
        className="bg-(--ink) pt-10 text-white @3xl:pt-16"
        itemClass="text-[clamp(2.4rem,7.5cqw,6.5rem)] leading-[1.05] font-bold tracking-[-0.03em] uppercase"
      />

      {/* Réalisations : galerie épinglée */}
      <div id="realisations">
        <GalleryMix kind={look.gv} seed={look.seed} journey={["Un appel suffit.", "Un devis clair, avant de commencer.", "Un chantier mené proprement.", "Un travail contrôlé avec vous."]}
          kicker="Réalisations"
          title="Sur le terrain"
          hd={hd}
          radius="var(--card)"
          className="st-pin-dark bg-(--ink) text-white"
          titleClass="font-bold tracking-[-0.03em]"
          items={[
            { src: g1, alt: "Chantier réalisé", caption: c.services[0]?.name ?? "Chantier" },
            { src: g2, alt: "Détail d'intervention", caption: c.services[1]?.name ?? "Intervention" },
            { src: g3, alt: "Outils et matériel", caption: c.services[2]?.name ?? "Matériel" },
            { src: c.photos.hero, alt: `${c.activity} au travail`, caption: `${c.contact.city} et alentours` },
          ]}
        />
      </div>
    </Fragment>
  );
  return (
    <SiteShell still={!hd} font={look.font} motion={look.motion} seed={look.seed} className="bg-(--paper) font-grotesk text-[#15181d]" style={look.vars}>
      <div className="bg-(--accent) px-6 py-2.5 text-center text-xs font-medium text-white @3xl:px-12">
        Intervention à {c.contact.city} et dans les communes voisines
        {c.contact.phone && <> — <a href={telHref(c.contact.phone)} className="whitespace-nowrap underline">{c.contact.phone}</a></>}
      </div>
      {look.hero ? (
        <Hero kind={look.hero} c={c} hd={hd} nav={[["#services", "Services"], ["#realisations", "Réalisations"], ["#contact", "Contact"]]} cta="Appeler" more={["#services", "Voir les services"]} />
      ) : (
        <>
      <nav className="flex items-center justify-between gap-4 bg-white px-6 py-4 @3xl:px-12 @3xl:py-5">
        <span className="flex min-w-0 items-center gap-2.5 text-base leading-tight font-bold tracking-tight @3xl:text-xl">
          <span className="h-3 w-3 shrink-0 rotate-45 bg-(--accent)" />{c.businessName}
        </span>
        <div className="hidden gap-9 text-sm font-medium @3xl:flex">
          <a href="#services" className="st-link pb-1">Services</a>
          <a href="#realisations" className="st-link pb-1">Réalisations</a>
          <a href="#contact" className="st-link pb-1">Contact</a>
        </div>
        <a href="#contact" className="st-shine shrink-0 whitespace-nowrap rounded-md bg-[#15181d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
          Devis gratuit
        </a>
      </nav>

      {/* Accroche */}
      <header data-sc="out" className="st-grain relative isolate overflow-hidden bg-[#0c0f14]">
        <Photo src={c.photos.hero} alt={`${c.activity} au travail`} hd={hd} eager className="st-kenburns absolute inset-0 -z-10 h-full w-full" />
        <div className={`absolute inset-0 -z-10 from-[#0c0f14] via-[#0c0f14]/80 to-[#0c0f14]/10 ${m ? "bg-gradient-to-t" : "bg-gradient-to-r"}`} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:linear-gradient(90deg,black,transparent_70%)]" />
        <div className="st-out mx-auto grid max-w-[86rem] items-end gap-10 px-6 py-20 text-white @3xl:grid-cols-[1.5fr_0.7fr] @3xl:px-12 @3xl:py-36">
          <div>
            <span className="animate-fade-up inline-flex items-center gap-2 rounded bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-[0.18em] uppercase backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--accent-l) opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-(--accent-l)" />
              </span>
              {c.activity}
            </span>
            <h1 className="mt-6 text-[clamp(2.5rem,7cqw,6rem)] leading-[0.98] font-bold tracking-[-0.035em]">
              <SplitTitle text={c.title} delay={150} />
            </h1>
            <ul className="animate-fade-up mt-8 flex flex-wrap gap-2 text-sm [animation-delay:600ms]">
              {["Devis gratuit", "Particuliers & professionnels", `${c.contact.city} et alentours`].map((t) => (
                <li key={t} className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-(--accent-l)" />{t}
                </li>
              ))}
            </ul>
            <div className="animate-fade-up mt-9 flex flex-wrap gap-3 [animation-delay:750ms]">
              {c.contact.phone && (
                <a href={telHref(c.contact.phone)} className="st-shine rounded-md bg-(--accent) px-7 py-4 font-semibold shadow-xl shadow-black/40 hover:brightness-110">
                  Appeler : {c.contact.phone}
                </a>
              )}
              <a href="#contact" className="group flex items-center gap-2 rounded-md bg-white px-7 py-4 font-semibold text-[#15181d] transition hover:bg-white/90">
                {c.ctaLabel || "Demander un devis"} <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
          {c.contact.phone && (
            <div className="st-float animate-fade-up hidden rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl [animation-delay:900ms] @3xl:block">
              <p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">Une urgence ?</p>
              <p className="mt-2 text-3xl font-bold tracking-tight">{c.contact.phone}</p>
              <div className="mt-4 h-px bg-white/15" />
              <p className="mt-4 text-sm text-white/70">{c.contact.address}<br />{c.contact.postalCode} {c.contact.city}</p>
            </div>
          )}
        </div>
      </header>
        </>
      )}

      <Marquee
        items={[...c.services.map((s) => s.name), "Devis gratuit"]}
        separator={<span className="mx-6 h-2.5 w-2.5 rotate-45 bg-white/70 @3xl:mx-9" />}
        duration={38}
        className="bg-(--accent) py-4 text-white @3xl:py-5"
        itemClass="text-lg font-bold tracking-tight uppercase @3xl:text-2xl"
      />

      {arrange([intro, services, steps, gallery], [[0, 1, 2, 3], [1, 0, 3, 2], [0, 3, 1, 2], [1, 2, 0, 3]], look.order, look.seed)}

      {/* La photo s'ouvre en plein écran */}
      <ZoomReveal src={g1 || c.photos.hero} back="Devis gratuit" hd={hd} className="bg-(--ink)" backClass="font-bold uppercase tracking-[-0.03em] text-white/10">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-(--accent-l) uppercase">{c.contact.city} et alentours</p>
          <h2 className="mx-auto mt-4 max-w-[14ch] text-[clamp(2.5rem,7cqw,6rem)] leading-[0.98] font-bold tracking-[-0.035em]">Un projet ? Parlons-en.</h2>
          {c.contact.phone && (
            <a href={telHref(c.contact.phone)} className="st-shine mt-10 inline-flex flex-wrap items-center justify-center gap-x-3 rounded-md bg-(--accent) px-9 py-5 text-base font-semibold shadow-2xl shadow-black/40 hover:brightness-110">
              <span>{c.ctaLabel || "Demander un devis"}</span><span className="hidden @xl:inline">·</span><span className="whitespace-nowrap">{c.contact.phone}</span>
            </a>
          )}
        </div>
      </ZoomReveal>

      {/* Contact */}
      <section id="contact" className="relative overflow-hidden bg-[#0c0f14] px-6 py-20 text-white @3xl:px-12 @3xl:py-32">
        <div className="st-blob pointer-events-none absolute -bottom-40 -left-40 h-[520px] w-[520px] rounded-full bg-(--accent) opacity-30 blur-[130px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 @3xl:grid-cols-[1.2fr_0.8fr] @3xl:gap-20">
          <div>
            <h2 {...rv("up")} className="text-[clamp(2.6rem,6.5cqw,5.5rem)] leading-[0.98] font-bold tracking-[-0.035em]">
              Un projet,<br />une <span className="text-(--accent-l)">urgence</span> ?
            </h2>
            <p {...rv("up", 100)} className="mt-6 max-w-lg text-lg text-white/70">Expliquez-nous votre besoin : nous vous rappelons pour fixer un rendez-vous et établir un devis gratuit.</p>
            <div {...rv("up", 200)} className="mt-10 space-y-4">
              {c.contact.phone && (
                <a href={telHref(c.contact.phone)} className="st-shine inline-flex items-center gap-3 rounded-md bg-(--accent) px-8 py-5 text-2xl font-bold shadow-2xl shadow-black/50 hover:brightness-110">
                  {c.contact.phone}
                </a>
              )}
              {c.contact.email && <a href={`mailto:${c.contact.email}`} className="block w-fit text-white/80"><span className="st-link pb-0.5">{c.contact.email}</span></a>}
              <a href={mapsHref(c.contact)} target="_blank" rel="noreferrer" className="block w-fit text-white/80">
                <span className="st-link pb-0.5">{c.contact.address}, {c.contact.postalCode} {c.contact.city}</span>
              </a>
            </div>
          </div>
          <div {...rv("up", 150)} className="self-start rounded-2xl bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur">
            <h3 className="text-xl font-semibold">Horaires</h3>
            <HoursList c={c} className="mt-3 text-white/80" rowClass="border-b border-white/10 last:border-0" />
          </div>
        </div>
      </section>

      <footer className="bg-[#0c0f14] px-6 py-7 text-sm text-white/50 @3xl:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/10 pt-7 @3xl:flex-row @3xl:justify-between">
          <span>© {c.businessName}</span>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </SiteShell>
  );
}
