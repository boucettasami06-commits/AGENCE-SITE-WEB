import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { getImageProps } from "next/image";
import Entete, { BoutonReservation } from "@/components/institut/Entete";
import Galerie from "@/components/institut/Galerie";
import Scene3D from "@/components/institut/Scene3D";
import { actionReservation, adresseComplete, institut, lienItineraire } from "@/content/institut";
import "./institut.css";

const titre = `${institut.nom} — ${institut.activite} à ${institut.ville}`;

export const metadata: Metadata = {
  title: { absolute: titre },
  description: `${institut.accroche} Réservation en ligne.`,
  alternates: institut.urlSite ? { canonical: institut.urlSite } : undefined,
  openGraph: {
    title: titre,
    description: institut.promesse,
    type: "website",
    locale: "fr_CH",
    siteName: institut.nom,
    images: [{ url: "/institut/affiche/paysage.webp", width: 3840, height: 2160, alt: `${institut.nom} — ruban de vernis` }],
  },
  icons: institut.logo ? { icon: institut.logo } : undefined,
};

export const viewport: Viewport = { themeColor: "#f8f1ec" };

/** Données structurées locales : uniquement les informations confirmées. */
function donneesStructurees() {
  const { contact, liens, horaires, prestations } = institut;
  const a = contact.adresse;
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NailSalon",
    name: institut.nom,
    description: institut.accroche,
    image: `${institut.urlSite}/institut/affiche/paysage.webp`,
    sameAs: [liens.instagram].filter(Boolean),
    address: {
      "@type": "PostalAddress",
      ...(a.rue && { streetAddress: a.rue }),
      ...(a.codePostal && { postalCode: a.codePostal }),
      addressLocality: a.ville || institut.ville,
      addressCountry: institut.codePays,
    },
    makesOffer: prestations.map((p) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: p.nom, description: p.description },
    })),
  };
  if (institut.urlSite) data.url = institut.urlSite;
  else delete data.image;
  if (contact.telephone) data.telephone = contact.telephone;
  if (contact.email) data.email = contact.email;
  if (contact.geo) data.geo = { "@type": "GeoCoordinates", latitude: contact.geo.lat, longitude: contact.geo.lng };
  if (horaires.length) data.openingHours = horaires.map((h) => `${h.jour} ${h.heures}`);
  if (liens.reservation)
    data.potentialAction = { "@type": "ReserveAction", target: { "@type": "EntryPoint", urlTemplate: liens.reservation } };
  if (institut.avis.length) data.review = institut.avis.map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.auteur }, reviewBody: r.texte }));
  return data;
}

function IconeInstagram({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Visuel fixe : rendu réel de la scène 3D, recadré pour mobile et ordinateur, jusqu’en 3840 px. */
function Affiche() {
  const commun = { alt: "", sizes: "100vw", quality: 90 } as const;
  const {
    props: { srcSet: portrait },
  } = getImageProps({ ...commun, src: "/institut/affiche/portrait.webp", width: 1290, height: 2796 });
  const {
    props: { srcSet: paysage, ...rest },
  } = getImageProps({ ...commun, src: "/institut/affiche/paysage.webp", width: 3840, height: 2160, preload: true });
  return (
    <picture data-affiche className="alina-affiche absolute inset-0">
      <source media="(max-aspect-ratio: 9/10)" srcSet={portrait} />
      <source srcSet={paysage} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...rest} className="h-full w-full object-cover" fetchPriority="high" />
    </picture>
  );
}

export default function InstitutPage() {
  const action = actionReservation();
  const { contact, liens, prestations, photos, avis, horaires } = institut;
  const signature = prestations.find((p) => p.signature) ?? prestations[0];
  const adresse = adresseComplete();
  const itineraire = lienItineraire();
  const telLien = contact.telephone ? `tel:${contact.telephone.replace(/[^+\d]/g, "")}` : "";

  const nav = [
    { href: "#soins", libelle: "Soins" },
    { href: "#institut", libelle: "L’institut" },
    ...(avis.length ? [{ href: "#avis", libelle: "Avis" }] : []),
    { href: "#infos", libelle: "Infos pratiques" },
  ];

  return (
    <div className="alina flex min-h-full flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees()).replace(/</g, "\\u003c") }}
      />
      <a
        href="#soins"
        className="sr-only z-[60] rounded-full bg-[var(--encre)] px-4 py-2 text-[var(--creme)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>

      <Entete nom={institut.nom} logo={institut.logo} liens={nav} action={action} />

      <main id="contenu">
        {/* ——— Premier écran immersif + deuxième angle au premier défilement ——— */}
        <section id="accueil" data-hero aria-label="Accueil" className="relative h-[200svh]">
          <div className="absolute inset-0">
            <div className="alina-fond-hero sticky top-0 h-svh overflow-hidden">
              <Affiche />
              <Scene3D nuances={institut.nuances3D} />
            </div>
          </div>

          <div className="relative z-10">
            <div className="alina-wrap flex min-h-svh flex-col justify-end pt-24 pb-10 md:justify-center md:pb-16">
              <div className="alina-voile -mx-5 px-5 pt-16 pb-2 md:mx-0 md:max-w-[min(40rem,48%)] md:p-0">
                <p className="alina-surtitre alina-entree">
                  {institut.activite} · {institut.ville}
                </p>
                <h1 className="alina-titre alina-entree alina-entree-2 mt-4 text-[clamp(3.2rem,9vw,8.5rem)]">
                  {institut.nom}
                </h1>
                <p className="alina-titre alina-entree alina-entree-2 mt-4 text-[clamp(1.55rem,2.6vw,2.6rem)] text-[var(--bordeaux)] italic">
                  {institut.promesse}
                </p>
                <p className="alina-entree alina-entree-3 mt-5 max-w-[34rem] text-[1.02em] leading-relaxed text-[var(--gris)]">
                  {institut.accroche}
                </p>
                <div className="alina-entree alina-entree-3 mt-8 flex flex-wrap gap-3">
                  <BoutonReservation action={action} className="max-sm:w-full" />
                  <a href="#soins" className="alina-btn alina-btn-ligne max-sm:w-full">
                    Découvrir les soins
                  </a>
                </div>
              </div>
            </div>

            {/* Deuxième angle : introduction du soin signature */}
            {signature && (
              <div className="alina-wrap flex min-h-svh items-end pb-14 md:items-center md:pb-0">
                <div className="alina-voile -mx-5 px-5 pt-16 md:mx-0 md:max-w-[min(34rem,44%)] md:p-0">
                  <p className="alina-surtitre">Soin signature</p>
                  <h2 className="alina-titre mt-4 text-[clamp(2.6rem,6vw,5.5rem)]">{signature.nom}</h2>
                  <p className="mt-5 text-[1.05em] leading-relaxed text-[var(--gris)]">{signature.description}</p>
                  <ul className="mt-7 flex flex-wrap gap-2" aria-label="Nos engagements">
                    {institut.valeurs.map((v) => (
                      <li key={v} className="rounded-full border border-[var(--ligne)] bg-[rgba(248,241,236,0.7)] px-4 py-1.5 text-sm backdrop-blur">
                        {v}
                      </li>
                    ))}
                  </ul>
                  {(signature.duree || signature.prix) && (
                    <p className="mt-5 text-sm text-[var(--gris)]">{[signature.duree, signature.prix].filter(Boolean).join(" · ")}</p>
                  )}
                  <div className="mt-8">
                    <BoutonReservation action={action} libelle={`Réserver une ${signature.nom.toLowerCase()}`} className="max-sm:w-full" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ——— Prestations ——— */}
        <section id="soins" aria-labelledby="titre-soins" className="scroll-mt-20 py-24 md:py-36">
          <div className="alina-wrap">
            <div className="grid gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <p className="alina-surtitre">Prestations</p>
                <h2 id="titre-soins" className="alina-titre mt-4 text-[clamp(2.5rem,5vw,4.6rem)]">
                  Le soin du détail, du bout des doigts aux pieds.
                </h2>
                <p className="mt-6 max-w-md leading-relaxed text-[var(--gris)]">
                  Tarifs et disponibilités à jour sur la page de réservation{liens.reservationPlateforme && ` ${liens.reservationPlateforme}`}.
                </p>
              </div>
              <ol className="md:col-span-7">
                {prestations.map((p, i) => (
                  <li
                    key={p.nom}
                    className={`alina-revele grid grid-cols-[auto_1fr] gap-x-5 border-t border-[var(--ligne)] py-8 md:gap-x-8 md:py-10 ${
                      i === prestations.length - 1 ? "border-b" : ""
                    }`}
                  >
                    <span className="alina-titre pt-1 text-2xl text-[var(--rose)] tabular-nums md:text-3xl" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                        <h3 className="alina-titre text-[clamp(1.9rem,3vw,2.8rem)]">{p.nom}</h3>
                        {p.signature && (
                          <span className="rounded-full bg-[var(--bordeaux)] px-3 py-1 text-xs font-semibold tracking-wide text-[var(--creme)]">
                            Signature
                          </span>
                        )}
                      </div>
                      <p className="mt-3 max-w-xl leading-relaxed text-[var(--gris)]">{p.description}</p>
                      {(p.duree || p.prix) && (
                        <p className="mt-3 text-sm font-medium">
                          {p.duree && <span>{p.duree}</span>}
                          {p.duree && p.prix && <span aria-hidden="true"> · </span>}
                          {p.prix && <span>{p.prix}</span>}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-12 flex justify-end">
              <BoutonReservation action={action} libelle="Voir les tarifs et réserver" className="max-sm:w-full" />
            </div>
          </div>
        </section>

        {/* ——— L’institut + galerie ——— */}
        <section id="institut" aria-labelledby="titre-institut" className="scroll-mt-20 bg-[var(--creme-2)] py-24 md:py-36">
          <div className="alina-wrap">
            <div className="grid gap-12 md:grid-cols-12 md:items-end">
              <div className="md:col-span-6">
                <p className="alina-surtitre">L’institut</p>
                <h2 id="titre-institut" className="alina-titre mt-4 text-[clamp(2.5rem,5vw,4.6rem)]">
                  Hygiène, précision, tenue.
                </h2>
              </div>
              <div className="space-y-5 leading-relaxed text-[var(--gris)] md:col-span-6">
                <p>
                  Ongles fins, cassants ou rongés : chaque soin est réalisé par une styliste prothésiste diplômée, avec
                  une méthode rigoureuse — hygiène irréprochable, gestes précis, pose pensée pour tenir.
                </p>
                <p>Un rendez-vous calme, à {institut.ville}, pour repartir avec des mains nettes et des ongles solides.</p>
              </div>
            </div>

            <div className="mt-16 md:mt-24">
              {photos.length > 0 ? (
                <Galerie photos={photos} />
              ) : (
                /* En attendant les photos : un nuancier aux teintes de la scène, et le lien vers les réalisations. */
                <div className="grid items-center gap-10 md:grid-cols-12">
                  <ul aria-hidden="true" className="grid grid-cols-4 gap-3 md:col-span-7 md:gap-5">
                    {institut.nuances3D.map((c, i) => (
                      <li
                        key={c}
                        className={`alina-revele alina-nuance aspect-[3/5] rounded-[999px_999px_1.5rem_1.5rem] ${i % 2 ? "mt-8" : "mb-8"}`}
                        style={{ "--c1": c, "--c2": institut.nuances3D[Math.min(i + 1, institut.nuances3D.length - 1)] } as CSSProperties}
                      />
                    ))}
                  </ul>
                  <div className="md:col-span-5">
                    <h3 className="alina-titre text-[clamp(2rem,3.4vw,3rem)]">Les réalisations, au fil des rendez-vous.</h3>
                    <p className="mt-4 leading-relaxed text-[var(--gris)]">
                      Formes, nuances et poses récentes sont à découvrir sur Instagram.
                    </p>
                  </div>
                </div>
              )}
              {liens.instagram && (
                <p className="mt-12 flex justify-center md:justify-start">
                  <a href={liens.instagram} target="_blank" rel="noopener" className="alina-btn alina-btn-ligne">
                    <IconeInstagram className="h-5 w-5" />
                    Suivre l’institut sur Instagram
                    <span className="sr-only">({liens.instagramPseudo}, nouvel onglet)</span>
                  </a>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ——— Avis (uniquement s’ils sont fournis) ——— */}
        {avis.length > 0 && (
          <section id="avis" aria-labelledby="titre-avis" className="scroll-mt-20 py-24 md:py-36">
            <div className="alina-wrap">
              <p className="alina-surtitre">Avis clientes</p>
              <h2 id="titre-avis" className="alina-titre mt-4 text-[clamp(2.5rem,5vw,4.6rem)]">
                Elles en parlent.
              </h2>
              <ul className="mt-14 grid gap-5 md:grid-cols-3">
                {avis.map((r) => (
                  <li key={r.auteur + r.texte.slice(0, 12)} className="alina-revele rounded-3xl bg-white/60 p-8">
                    <figure>
                      {r.note && (
                        <p className="text-[var(--bordeaux)]" aria-label={`${r.note} sur 5`}>
                          {"★".repeat(Math.round(r.note))}
                        </p>
                      )}
                      <blockquote className="alina-titre mt-4 text-2xl leading-snug">« {r.texte} »</blockquote>
                      <figcaption className="mt-6 text-sm text-[var(--gris)]">
                        {r.auteur}
                        {r.source && ` · ${r.source}`}
                        {r.date && ` · ${r.date}`}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ——— Infos pratiques ——— */}
        <section id="infos" aria-labelledby="titre-infos" className="scroll-mt-20 py-24 md:py-36">
          <div className="alina-wrap">
            <p className="alina-surtitre">Infos pratiques</p>
            <h2 id="titre-infos" className="alina-titre mt-4 text-[clamp(2.5rem,5vw,4.6rem)]">
              Prendre rendez-vous.
            </h2>
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {action && (
                <div className="flex flex-col justify-between rounded-3xl bg-[var(--encre)] p-8 text-[var(--creme)] md:p-10">
                  <div>
                    <h3 className="alina-titre text-3xl">Réservation</h3>
                    <p className="mt-3 leading-relaxed opacity-80">
                      {liens.reservation
                        ? `Choisissez votre soin et votre créneau en ligne sur ${liens.reservationPlateforme || "la page de réservation"}, avec les disponibilités en temps réel.`
                        : "Appelez pour convenir d’un rendez-vous."}
                    </p>
                  </div>
                  <a
                    href={action.href}
                    {...(action.externe ? { target: "_blank", rel: "noopener" } : {})}
                    className="alina-btn mt-8 bg-[var(--creme)] text-[var(--encre)] hover:bg-white"
                  >
                    {action.libelle}
                    {action.externe && <span className="sr-only"> (nouvel onglet)</span>}
                  </a>
                </div>
              )}

              <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10">
                <h3 className="alina-titre text-3xl">Adresse</h3>
                <address className="mt-3 leading-relaxed text-[var(--gris)] not-italic">
                  {adresse ? (
                    <>
                      {contact.adresse.rue}
                      <br />
                      {[contact.adresse.codePostal, contact.adresse.ville].filter(Boolean).join(" ")}
                    </>
                  ) : (
                    <>
                      {institut.ville}, {institut.pays}
                      <br />
                      <span className="text-sm">Adresse exacte sur la page de réservation.</span>
                    </>
                  )}
                </address>
                {itineraire && (
                  <a href={itineraire} target="_blank" rel="noopener" className="alina-lien mt-5 inline-block">
                    Itinéraire<span className="sr-only"> (Google Maps, nouvel onglet)</span>
                  </a>
                )}
                {(telLien || contact.email) && (
                  <ul className="mt-6 space-y-2">
                    {telLien && (
                      <li>
                        <a href={telLien} className="alina-lien">
                          {contact.telephone}
                        </a>
                      </li>
                    )}
                    {contact.email && (
                      <li>
                        <a href={`mailto:${contact.email}`} className="alina-lien">
                          {contact.email}
                        </a>
                      </li>
                    )}
                  </ul>
                )}
              </div>

              {horaires.length > 0 ? (
                <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10">
                  <h3 className="alina-titre text-3xl">Horaires</h3>
                  <dl className="mt-4 divide-y divide-[var(--ligne)]">
                    {horaires.map((h) => (
                      <div key={h.jour} className="flex justify-between gap-4 py-2 text-[var(--gris)]">
                        <dt>{h.jour}</dt>
                        <dd className="tabular-nums">{h.heures}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                liens.instagram && (
                  <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10">
                    <h3 className="alina-titre text-3xl">Une question ?</h3>
                    <p className="mt-3 leading-relaxed text-[var(--gris)]">
                      Écrivez à l’institut sur Instagram, par message privé.
                    </p>
                    <a href={liens.instagram} target="_blank" rel="noopener" className="alina-lien mt-5 inline-flex items-center gap-2">
                      <IconeInstagram className="h-4 w-4" />
                      {liens.instagramPseudo}
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  </div>
                )
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--ligne)] pt-14 pb-28 sm:pb-14">
        <div className="alina-wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="alina-titre text-4xl">{institut.nom}</p>
            <p className="mt-2 text-sm text-[var(--gris)]">
              {institut.activite} · {institut.ville}
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {liens.instagram && (
              <li>
                <a href={liens.instagram} target="_blank" rel="noopener" className="alina-lien inline-flex items-center gap-2">
                  <IconeInstagram className="h-4 w-4" />
                  Suivre l’institut sur Instagram<span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            )}
            {liens.reservation && (
              <li>
                <a href={liens.reservation} target="_blank" rel="noopener" className="alina-lien">
                  Réserver sur {liens.reservationPlateforme}
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </li>
            )}
            <li className="text-[var(--gris)]">© {new Date().getFullYear()} {institut.nom}</li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
