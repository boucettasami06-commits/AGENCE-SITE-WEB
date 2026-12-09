import type { SiteContent } from "@/lib/types";
import { accentStyle, FictitiousNote, HoursList, mapsHref, Paragraphs, Photo, telHref } from "./parts";

export function SalonTemplate({ c }: { c: SiteContent }) {
  const [g1, g2, g3] = c.photos.gallery;
  return (
    <div className="@container bg-[#fbf9f5] font-sans text-[#22211f]" style={accentStyle(c)}>
      <nav className="flex items-center justify-between px-6 py-5 @3xl:px-14">
        <span className="font-display text-xl italic tracking-tight @3xl:text-2xl">{c.businessName}</span>
        <div className="hidden gap-8 text-sm text-[#5d5a55] @3xl:flex">
          <a href="#prestations" className="hover:text-black">Prestations</a>
          <a href="#horaires" className="hover:text-black">Horaires</a>
          <a href="#contact" className="hover:text-black">Contact</a>
        </div>
        {c.contact.phone && (
          <a href={telHref(c.contact.phone)} className="rounded-full bg-(--accent) px-4 py-2 text-sm font-medium text-white hover:brightness-110">
            {c.ctaLabel || "Rendez-vous"}
          </a>
        )}
      </nav>

      <header className="mx-auto grid max-w-6xl items-center gap-10 px-6 pt-6 pb-16 @3xl:grid-cols-2 @3xl:gap-16 @3xl:px-14 @3xl:pt-10 @3xl:pb-24">
        <div className="order-2 @3xl:order-1">
          <p className="animate-fade-up text-sm text-(--accent)">{c.activity} · {c.contact.city}</p>
          <h1 className="animate-fade-up mt-4 font-display text-[2.5rem] leading-[1.05] tracking-tight [animation-delay:100ms] @3xl:text-6xl">
            {c.title}
          </h1>
          <div className="animate-fade-up mt-6 space-y-4 leading-relaxed text-[#5d5a55] [animation-delay:200ms]">
            <Paragraphs text={c.intro} />
          </div>
          <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-4 [animation-delay:300ms]">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="rounded-full bg-[#22211f] px-6 py-3 text-sm font-medium text-white hover:bg-black">
                Appeler le salon
              </a>
            )}
            <a href="#prestations" className="text-sm font-medium underline decoration-(--accent) decoration-2 underline-offset-8">
              Voir les tarifs
            </a>
          </div>
        </div>
        <div className="relative order-1 @3xl:order-2">
          <Photo src={c.photos.hero} alt={`Intérieur de ${c.businessName}`} className="aspect-[4/5] w-full rounded-t-full rounded-b-[32px] @3xl:aspect-[4/5]" />
          <div className="absolute -bottom-5 left-6 rounded-2xl bg-white px-5 py-4 shadow-xl shadow-black/5">
            <p className="text-xs text-[#8a867f]">Sur rendez-vous</p>
            <p className="font-display text-lg">{c.contact.phone || c.contact.city}</p>
          </div>
        </div>
      </header>

      <section id="prestations" className="bg-[color-mix(in_srgb,var(--accent)_10%,white)] px-6 py-16 @3xl:px-14 @3xl:py-24">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-display text-4xl italic @3xl:text-5xl">Prestations</h2>
          <p className="mt-2 text-[#5d5a55]">Tarifs indicatifs, ajustés selon la longueur et l&apos;épaisseur des cheveux.</p>
          <ul className="mt-10 divide-y divide-black/10 border-y border-black/10">
            {c.services.map((s) => (
              <li key={s.id} className="flex flex-col gap-1 py-5 @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-8">
                <div>
                  <p className="text-lg font-medium">{s.name}</p>
                  {s.description && <p className="text-sm text-[#77736c]">{s.description}</p>}
                </div>
                <p className="shrink-0 font-display text-xl text-(--accent)">{s.price}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-6 py-16 @3xl:grid-cols-3 @3xl:px-14">
        <Photo src={g1} alt="Travail du salon" className="aspect-[3/4] w-full rounded-3xl" />
        <Photo src={g2} alt="Coiffure réalisée au salon" className="aspect-[3/4] w-full rounded-3xl @3xl:mt-10" />
        <Photo src={g3} alt="Détail du salon" className="col-span-2 aspect-[2/1] w-full rounded-3xl @3xl:col-span-1 @3xl:aspect-[3/4]" />
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-20 @3xl:grid-cols-[1fr_1fr] @3xl:px-14">
        <div id="horaires" className="rounded-3xl border border-black/10 p-8">
          <h2 className="font-display text-3xl italic">Horaires</h2>
          <HoursList c={c} className="mt-4 text-[15px]" rowClass="border-b border-black/5 last:border-0" />
        </div>
        <div id="contact" className="flex flex-col justify-between rounded-3xl bg-[#22211f] p-8 text-white">
          <div>
            <h2 className="font-display text-3xl italic">Venir au salon</h2>
            <address className="mt-4 not-italic leading-relaxed text-white/80">
              {c.contact.address}<br />{c.contact.postalCode} {c.contact.city}
            </address>
            {c.contact.email && <a className="mt-3 block text-white/80 underline underline-offset-4" href={`mailto:${c.contact.email}`}>{c.contact.email}</a>}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="rounded-full bg-(--accent) px-5 py-3 text-sm font-medium hover:brightness-110">
                {c.ctaLabel || "Prendre rendez-vous"}
              </a>
            )}
            <a href={mapsHref(c.contact)} target="_blank" rel="noreferrer" className="rounded-full border border-white/30 px-5 py-3 text-sm hover:bg-white/10">
              Itinéraire
            </a>
          </div>
        </div>
      </section>

      <footer className="px-6 py-8 text-sm text-[#8a867f] @3xl:px-14">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 @3xl:flex-row @3xl:justify-between">
          <span>© {c.businessName}</span>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </div>
  );
}
