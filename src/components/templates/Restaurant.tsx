import type { SiteContent } from "@/lib/types";
import { accentStyle, FictitiousNote, HoursList, mapsHref, Paragraphs, Photo, telHref } from "./parts";

export function RestaurantTemplate({ c }: { c: SiteContent }) {
  const [g1, g2, g3] = c.photos.gallery;
  return (
    <div className="@container bg-[#f7f1e6] text-[#1d1813]" style={accentStyle(c)}>
      {/* En-tête + héros */}
      <header className="relative isolate flex min-h-[600px] flex-col overflow-hidden text-[#fbf7ef] @3xl:min-h-[720px]">
        <Photo src={c.photos.hero} alt={`Salle de ${c.businessName}`} className="animate-slow-zoom absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#140f0b] via-[#140f0b]/45 to-[#140f0b]/30" />
        <nav className="flex items-center justify-between gap-4 px-6 py-5 @3xl:px-12">
          <span className="font-display text-xl tracking-tight @3xl:text-2xl">{c.businessName}</span>
          <div className="hidden items-center gap-8 text-sm @3xl:flex">
            <a href="#carte" className="hover:text-white/70">La carte</a>
            <a href="#horaires" className="hover:text-white/70">Horaires</a>
            <a href="#contact" className="hover:text-white/70">Accès</a>
          </div>
          {c.contact.phone && (
            <a href={telHref(c.contact.phone)} className="shrink-0 whitespace-nowrap rounded-full border border-white/40 px-3 py-1.5 text-xs backdrop-blur hover:bg-white/10 @3xl:px-4 @3xl:py-2 @3xl:text-sm">
              {c.contact.phone}
            </a>
          )}
        </nav>
        <div className="mt-auto max-w-4xl px-6 pb-14 @3xl:px-12 @3xl:pb-20">
          <p className="animate-fade-up mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-(--accent) brightness-150">
            {c.activity} · {c.contact.city}
          </p>
          <h1 className="animate-fade-up font-display text-[2.6rem] leading-[1.02] tracking-tight [animation-delay:120ms] @3xl:text-7xl">
            {c.title}
          </h1>
          <div className="animate-fade-up mt-8 flex flex-wrap gap-3 [animation-delay:240ms]">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="rounded-full bg-(--accent) px-6 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110">
                {c.ctaLabel || "Réserver"}
              </a>
            )}
            <a href="#carte" className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold backdrop-blur hover:bg-white/20">
              Voir la carte
            </a>
          </div>
        </div>
      </header>

      {/* Présentation */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 @3xl:grid-cols-[1.1fr_0.9fr] @3xl:gap-16 @3xl:px-12 @3xl:py-28">
        <div className="self-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-(--accent)">Bienvenue</p>
          <h2 className="mt-3 font-display text-3xl leading-tight @3xl:text-5xl">{c.businessName}</h2>
          <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-[#4a4036]">
            <Paragraphs text={c.intro} />
          </div>
        </div>
        <div className="relative">
          <div className="absolute -right-3 -bottom-3 h-full w-full rounded-[28px] border border-(--accent)/50" />
          <Photo src={g1} alt={`Ambiance de ${c.businessName}`} className="relative aspect-[4/5] w-full rounded-[28px]" />
        </div>
      </section>

      {/* Carte */}
      <section id="carte" className="bg-[#1d1813] px-6 py-16 text-[#f7f1e6] @3xl:px-12 @3xl:py-24">
        <div className="mx-auto max-w-3xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-(--accent) brightness-150">À table</p>
          <h2 className="mt-3 text-center font-display text-4xl @3xl:text-5xl">La carte</h2>
          <ul className="mt-12 space-y-8">
            {c.services.map((s) => (
              <li key={s.id}>
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-xl @3xl:text-2xl">{s.name}</span>
                  <span className="mb-1 flex-1 border-b border-dotted border-white/25" />
                  <span className="font-medium tabular-nums text-(--accent) brightness-150">{s.price}</span>
                </div>
                {s.description && <p className="mt-1 text-sm text-white/60">{s.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Galerie */}
      <section className="grid grid-cols-2 gap-2 p-2 @3xl:grid-cols-3">
        <Photo src={g2} alt="Assiette du restaurant" className="aspect-square w-full" />
        <Photo src={g3} alt="Cuisine du restaurant" className="aspect-square w-full" />
        <Photo src={c.photos.hero} alt="Salle du restaurant" className="col-span-2 aspect-[2/1] w-full @3xl:col-span-1 @3xl:aspect-square" />
      </section>

      {/* Horaires + accès */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 @3xl:grid-cols-2 @3xl:px-12 @3xl:py-24">
        <div id="horaires">
          <h2 className="font-display text-3xl @3xl:text-4xl">Horaires</h2>
          <HoursList c={c} className="mt-6 divide-y divide-[#1d1813]/10" />
        </div>
        <div id="contact" className="rounded-[28px] bg-[#efe5d4] p-8 @3xl:p-10">
          <h2 className="font-display text-3xl @3xl:text-4xl">Nous trouver</h2>
          <address className="mt-6 space-y-1 not-italic leading-relaxed">
            <p>{c.contact.address}</p>
            <p>{c.contact.postalCode} {c.contact.city}</p>
            {c.contact.phone && <p className="pt-3"><a className="font-semibold underline decoration-(--accent) underline-offset-4" href={telHref(c.contact.phone)}>{c.contact.phone}</a></p>}
            {c.contact.email && <p><a className="underline decoration-(--accent) underline-offset-4" href={`mailto:${c.contact.email}`}>{c.contact.email}</a></p>}
          </address>
          <a href={mapsHref(c.contact)} target="_blank" rel="noreferrer" className="mt-8 inline-block rounded-full bg-[#1d1813] px-6 py-3 text-sm font-semibold text-white hover:bg-black">
            Itinéraire
          </a>
        </div>
      </section>

      <footer className="border-t border-[#1d1813]/10 px-6 py-8 text-sm text-[#6b5f52] @3xl:px-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 @3xl:flex-row @3xl:justify-between">
          <span>© {c.businessName} — {c.contact.city}</span>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </div>
  );
}
