import type { Metadata } from "next";
import { site } from "@content/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: `Mentions légales et politique de confidentialité du site ${site.brand.name}, Lausanne.`,
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegales() {
  const { legal, address, contact, brand } = site;
  return (
    <article className="shell pb-32 pt-40 md:pt-52">
      <div className="grid gap-16 md:grid-cols-12 md:gap-x-6">
        <header className="md:col-span-5">
          <p data-reveal className="eyebrow text-rose-ink">Informations légales</p>
          <h1 data-split className="font-display text-giant mt-6">
            Mentions <em className="block text-rose-ink">légales</em>
          </h1>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- <a> volontaire : MotionProvider intercepte le clic pour jouer le rideau de transition */}
          <a href="/" className="link-underline mt-10 inline-block text-sm">← Retour à l&apos;accueil</a>
        </header>

        <div className="space-y-14 md:col-span-6 md:col-start-7 [&_h2]:font-display [&_h2]:text-4xl [&_p]:mt-4 [&_p]:text-ink-soft [&_li]:text-ink-soft">
          <section data-reveal>
            <h2>Éditrice du site</h2>
            <p>
              <strong className="font-medium text-ink">{legal.companyName}</strong> — {legal.owner}
              <br />
              {brand.role}
              <br />
              Centre de beauté {brand.venue}, {address.street}, {address.postalCode} {address.city}, Suisse
              <br />
              Téléphone : <a className="link-underline" href={contact.phoneHref}>{contact.phone}</a>
              <br />
              Numéro IDE : {legal.ide}
            </p>
          </section>

          <section data-reveal>
            <h2>Hébergement</h2>
            <p>{legal.host}</p>
          </section>

          <section data-reveal>
            <h2>Propriété intellectuelle</h2>
            <p>
              L&apos;ensemble des contenus de ce site (textes, photographies, logo, éléments graphiques) est la propriété de {brand.name},
              sauf mention contraire. Toute reproduction sans autorisation écrite préalable est interdite.
            </p>
          </section>

          <section data-reveal>
            <h2>Réservations et paiements</h2>
            <p>
              Les réservations en ligne et les cartes cadeaux sont gérées par la plateforme Salonkee, selon ses propres conditions
              d&apos;utilisation et sa politique de confidentialité. Annulation au moins 48 heures avant le rendez-vous ; passé ce
              délai, la prestation est facturée. Paiement en espèces ou par carte (+3 CHF par carte).
            </p>
          </section>

          <section data-reveal id="confidentialite">
            <h2>Protection des données</h2>
            <p>
              Ce site est conforme à la loi fédérale sur la protection des données (nLPD). Il ne dépose aucun cookie publicitaire ni
              de mesure d&apos;audience. Aucune donnée personnelle n&apos;est collectée directement sur ce site.
            </p>
            <p>
              La carte Google Maps n&apos;est chargée que si vous cliquez sur « Afficher la carte » ; Google peut alors traiter des
              données de navigation selon sa propre politique. Les liens vers Salonkee et Instagram vous redirigent vers ces services,
              soumis à leurs conditions.
            </p>
            <p>
              Pour toute question relative à vos données : <a className="link-underline" href={contact.phoneHref}>{contact.phone}</a>.
            </p>
          </section>

          <section data-reveal>
            <h2>Responsabilité</h2>
            <p>
              Les informations (tarifs, horaires) sont fournies à titre indicatif et peuvent évoluer. Le prix final peut varier si des
              soins ou suppléments sont ajoutés. Seules les informations confirmées lors de la réservation font foi.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
