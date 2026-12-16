import { site } from "@content/site";
import Monogram from "@/components/ui/Monogram";
import { Instagram, Phone } from "@/components/ui/Icons";

export default function Footer() {
  const { contact, address, legal, brand, nav } = site;
  const year = new Date().getFullYear();
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-ink pb-28 pt-24 text-porcelain md:pb-10 md:pt-32">
      <div className="shell">
        <div className="h-px w-full bg-porcelain/15" aria-hidden="true" />

        <div className="grid gap-14 pt-16 md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-6">
            <p className="font-display text-huge">
              Prête pour <em className="text-nude">vos plus</em> belles mains&nbsp;?
            </p>
            <a
              href={contact.booking}
              target="_blank"
              rel="noopener"
              data-cursor="Réserver"
              className="group mt-10 inline-flex items-center gap-4 text-lead"
            >
              <span className="link-underline">Réserver sur Salonkee</span>
              <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 md:col-span-6">
            <div>
              <h2 className="eyebrow text-nude">Contact</h2>
              <ul className="mt-5 space-y-3 text-porcelain/80">
                <li>
                  <a href={contact.phoneHref} className="inline-flex items-center gap-2.5 hover:text-porcelain">
                    <Phone className="size-4" /> <span className="link-underline">{contact.phone}</span>
                  </a>
                </li>
                <li>
                  <a href={contact.instagram} target="_blank" rel="noopener" className="inline-flex items-center gap-2.5 hover:text-porcelain">
                    <Instagram className="size-4" /> <span className="link-underline">{contact.instagramHandle}</span>
                    <span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="eyebrow text-nude">Adresse</h2>
              <address className="mt-5 not-italic text-porcelain/80">
                {address.street.replace(/ (\d+)$/, "\u00a0$1")}
                <br />
                {address.postalCode} {address.city}
                <br />
                <span className="text-sm text-porcelain/60">{address.hint}</span>
              </address>
            </div>
            <div>
              <h2 className="eyebrow text-nude">Plan du site</h2>
              <ul className="mt-5 space-y-2 text-porcelain/80">
                {nav.map((n) => (
                  <li key={n.href}>
                    <a href={`/${n.href}`} className="link-underline hover:text-porcelain">{n.label}</a>
                  </li>
                ))}
                <li>
                  <a href={contact.giftCard} target="_blank" rel="noopener" className="link-underline hover:text-porcelain">
                    Carte cadeau<span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Signature géante */}
        <div className="mt-24 flex items-end justify-between gap-6 md:mt-36" aria-hidden="true">
          <p className="font-display pearl-text text-[clamp(4.2rem,0.5rem+17vw,21rem)] leading-[0.8] tracking-[-0.05em]">
            Alina <em>Nails</em>
          </p>
          <Monogram className="mb-[1.5vw] hidden size-[clamp(4rem,7vw,9rem)] text-nude/60 md:block" />
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-porcelain/15 pt-8 text-xs text-porcelain/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {brand.name} · IDE {legal.ide}
          </p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="/mentions-legales" className="link-underline py-1.5 hover:text-porcelain">Mentions légales</a>
            <a href="/confidentialite" className="link-underline py-1.5 hover:text-porcelain">Confidentialité</a>
            <a href="/cookies" className="link-underline py-1.5 hover:text-porcelain">Cookies</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
