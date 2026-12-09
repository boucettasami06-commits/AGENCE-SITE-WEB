import type { SiteContent } from "@/lib/types";
import { accentStyle, FictitiousNote, HoursList, mapsHref, Paragraphs, Photo, telHref } from "./parts";

export function ArtisanTemplate({ c }: { c: SiteContent }) {
  const [g1, g2, g3] = c.photos.gallery;
  return (
    <div className="@container bg-[#f3f2ee] font-grotesk text-[#15181d]" style={accentStyle(c)}>
      <div className="bg-(--accent) px-6 py-2 text-center text-xs font-medium text-white @3xl:px-12">
        Intervention à {c.contact.city} et dans les communes voisines
        {c.contact.phone && <> — <a href={telHref(c.contact.phone)} className="underline">{c.contact.phone}</a></>}
      </div>
      <nav className="flex items-center justify-between bg-white px-6 py-4 @3xl:px-12">
        <span className="text-lg font-bold tracking-tight @3xl:text-xl">{c.businessName}</span>
        <div className="hidden gap-8 text-sm font-medium @3xl:flex">
          <a href="#services" className="hover:text-(--accent)">Services</a>
          <a href="#realisations" className="hover:text-(--accent)">Réalisations</a>
          <a href="#contact" className="hover:text-(--accent)">Contact</a>
        </div>
        <a href="#contact" className="rounded-md bg-[#15181d] px-4 py-2 text-sm font-semibold text-white hover:bg-black">
          Devis gratuit
        </a>
      </nav>

      <header className="relative isolate overflow-hidden">
        <Photo src={c.photos.hero} alt={`${c.activity} au travail`} className="animate-slow-zoom absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0c0f14]/90 via-[#0c0f14]/70 to-[#0c0f14]/20" />
        <div className="max-w-3xl px-6 py-20 text-white @3xl:px-12 @3xl:py-32">
          <span className="animate-fade-up inline-block rounded bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide uppercase backdrop-blur">
            {c.activity}
          </span>
          <h1 className="animate-fade-up mt-5 text-[2.4rem] leading-[1.05] font-bold tracking-tight [animation-delay:100ms] @3xl:text-6xl">
            {c.title}
          </h1>
          <ul className="animate-fade-up mt-6 flex flex-wrap gap-2 text-sm [animation-delay:200ms]">
            {["Devis gratuit", "Particuliers & professionnels", `${c.contact.city} et alentours`].map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-full border border-white/25 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-(--accent) brightness-150" />{t}
              </li>
            ))}
          </ul>
          <div className="animate-fade-up mt-8 flex flex-wrap gap-3 [animation-delay:300ms]">
            {c.contact.phone && (
              <a href={telHref(c.contact.phone)} className="rounded-md bg-(--accent) px-6 py-3.5 font-semibold hover:brightness-110">
                Appeler : {c.contact.phone}
              </a>
            )}
            <a href="#contact" className="rounded-md bg-white px-6 py-3.5 font-semibold text-[#15181d] hover:bg-white/90">
              {c.ctaLabel || "Demander un devis"}
            </a>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 @3xl:grid-cols-[1fr_1.2fr] @3xl:px-12 @3xl:py-24">
        <div>
          <p className="text-sm font-semibold text-(--accent)">Qui sommes-nous</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight @3xl:text-4xl">{c.businessName}</h2>
        </div>
        <div className="space-y-4 text-lg leading-relaxed text-[#3d424b]">
          <Paragraphs text={c.intro} />
        </div>
      </section>

      <section id="services" className="bg-white px-6 py-16 @3xl:px-12 @3xl:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold tracking-tight @3xl:text-4xl">Nos services</h2>
          <div className="mt-10 grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
            {c.services.map((s, i) => (
              <article key={s.id} className="group rounded-xl border border-black/10 p-6 transition hover:border-(--accent) hover:shadow-lg">
                <span className="text-sm font-bold text-(--accent)">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl font-semibold">{s.name}</h3>
                {s.description && <p className="mt-2 text-[#5b616b]">{s.description}</p>}
                {s.price && <p className="mt-4 text-sm font-semibold">{s.price}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="realisations" className="mx-auto max-w-6xl px-6 py-16 @3xl:px-12 @3xl:py-24">
        <h2 className="text-3xl font-bold tracking-tight @3xl:text-4xl">Sur le terrain</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 @3xl:grid-cols-3">
          <Photo src={g1} alt="Chantier réalisé" className="col-span-2 aspect-[16/10] w-full rounded-xl @3xl:col-span-2 @3xl:row-span-2 @3xl:aspect-auto @3xl:h-full" />
          <Photo src={g2} alt="Détail d'intervention" className="aspect-square w-full rounded-xl" />
          <Photo src={g3} alt="Outils et matériel" className="aspect-square w-full rounded-xl" />
        </div>
      </section>

      <section id="contact" className="bg-[#15181d] px-6 py-16 text-white @3xl:px-12 @3xl:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 @3xl:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight @3xl:text-4xl">Un projet, une urgence ?</h2>
            <p className="mt-4 text-white/70">Expliquez-nous votre besoin : nous vous rappelons pour fixer un rendez-vous et établir un devis gratuit.</p>
            <div className="mt-8 space-y-3">
              {c.contact.phone && <a href={telHref(c.contact.phone)} className="block text-2xl font-bold hover:text-(--accent)">{c.contact.phone}</a>}
              {c.contact.email && <a href={`mailto:${c.contact.email}`} className="block text-white/80 underline underline-offset-4">{c.contact.email}</a>}
              <a href={mapsHref(c.contact)} target="_blank" rel="noreferrer" className="block text-white/80">
                {c.contact.address}, {c.contact.postalCode} {c.contact.city}
              </a>
            </div>
          </div>
          <div className="rounded-xl bg-white/5 p-6 ring-1 ring-white/10">
            <h3 className="font-semibold">Horaires</h3>
            <HoursList c={c} className="mt-2 text-sm text-white/80" rowClass="border-b border-white/10 last:border-0" />
          </div>
        </div>
      </section>

      <footer className="bg-[#0c0f14] px-6 py-6 text-sm text-white/50 @3xl:px-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 @3xl:flex-row @3xl:justify-between">
          <span>© {c.businessName}</span>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
