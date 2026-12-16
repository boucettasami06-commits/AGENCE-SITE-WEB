import { site } from "@content/site";
import { HoursTable, OpenBadge } from "./OpenStatus";
import MapFacade from "./MapFacade";
import { Car, Phone, Pin } from "@/components/ui/Icons";

export default function Practical() {
  const { practical, address, parkings, contact, brand } = site;
  return (
    <section id="infos" aria-labelledby="infos-title" className="relative bg-ivory py-[clamp(6rem,12vw,12rem)]">
      <div className="shell grid gap-16 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-6 lg:col-span-7">
          <p data-reveal className="eyebrow flex items-center gap-4 text-rose-ink">
            <span>06</span>
            <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
            <span>{practical.eyebrow}</span>
          </p>
          <h2 id="infos-title" data-split className="font-display text-giant mt-6 md:mt-8">
            {practical.title[0]} <em className="text-rose-ink">{practical.title[1]}</em>
          </h2>

          <div data-reveal className="mt-12 md:mt-16">
            <MapFacade />
          </div>

          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div data-reveal>
              <h3 className="eyebrow flex items-center gap-3 text-ink-soft">
                <Pin className="size-4 text-rose-ink" /> Adresse
              </h3>
              <address className="mt-4 not-italic leading-relaxed">
                <span className="font-display block text-2xl">Centre {brand.venue}</span>
                {address.street.replace(/ (\d+)$/, "\u00a0$1")}
                <br />
                {address.postalCode} {address.city}
                <span className="mt-2 block text-sm text-ink-soft">{address.hint}</span>
              </address>
              <a href={contact.phoneHref} className="mt-5 inline-flex items-center gap-3">
                <Phone className="size-4 text-rose-ink" />
                <span className="link-underline">{contact.phone}</span>
              </a>
            </div>
            <div data-reveal data-delay={0.1}>
              <h3 className="eyebrow flex items-center gap-3 text-ink-soft">
                <Car className="size-4 text-rose-ink" /> Parkings
              </h3>
              <ul className="mt-4 space-y-3">
                {parkings.map((p) => (
                  <li key={p.name}>
                    <span className="font-display block text-2xl">{p.name.replace("Parking ", "")}</span>
                    <span className="text-sm text-ink-soft">{p.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 md:col-start-7 lg:col-span-4 lg:col-start-9 md:pt-24">
          <div data-reveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-display text-4xl">Horaires</h3>
              <OpenBadge />
            </div>
            <div className="mt-6">
              <HoursTable />
            </div>
            <p className="mt-3 text-xs text-ink-soft">Heure de Lausanne. Sur rendez-vous uniquement.</p>
          </div>

          <div data-reveal className="mt-16 rounded-[3px] border border-ink/10 p-7 md:p-8">
            <h3 className="font-display text-3xl">{practical.conditionsTitle}</h3>
            <ul className="mt-5 space-y-4 text-[0.95rem] text-ink-soft">
              {practical.conditions.map((c) => (
                <li key={c} className="flex gap-3">
                  <span className="mt-[0.7em] h-px w-3 shrink-0 bg-rose-ink" aria-hidden="true" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
