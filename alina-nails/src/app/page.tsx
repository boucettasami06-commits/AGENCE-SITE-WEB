import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import Image, { getImageProps } from "next/image";
import Entete, { BoutonReservation } from "@/components/institut/Entete";
import Galerie from "@/components/institut/Galerie";
import Mouvement from "@/components/institut/Mouvement";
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
    images: [{ url: "/institut/affiche/paysage.webp", width: 3840, height: 2160, alt: `${institut.nom} — main et pinceau de vernis` }],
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

/** Titre animé lettre par lettre (le texte reste lisible tel quel par les lecteurs d’écran). */
function TitreAnime({ texte, className = "" }: { texte: string; className?: string }) {
  let i = 0;
  return (
    <span className={className}>
      <span className="sr-only">{texte}</span>
      <span aria-hidden="true">
        {texte.split(" ").map((mot, m) => (
          <span key={m} className="inline-block whitespace-nowrap">
            {[...mot].map((l) => (
              <span key={i} className="alina-lettre" style={{ "--i": i++ } as CSSProperties}>
                {l}
              </span>
            ))}
            {m < texte.split(" ").length - 1 && <span className="inline-block w-[0.25em]" />}
          </span>
        ))}
      </span>
    </span>
  );
}

function Bandeau({ mots }: { mots: string[] }) {
  const piste = (
    <span className="flex shrink-0 items-center gap-8 pr-8 md:gap-14 md:pr-14">
      {mots.map((m) => (
        <span key={m} className="flex items-center gap-8 md:gap-14">
          <span>{m}</span>
          <span className="text-[0.45em] text-[var(--rose)]">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="alina-bandeau border-y border-[var(--ligne)] bg-[var(--encre)] py-5 text-[var(--creme)] md:py-7" style={{ "--duree": "38s" } as CSSProperties}>
      <p className="sr-only">{mots.join(", ")}</p>
      <div className="alina-piste alina-titre text-[clamp(2rem,4.6vw,4.4rem)] italic" aria-hidden="true">
        {piste}
        {piste}
      </div>
    </div>
  );
}

export default function InstitutPage() {
  const action = actionReservation();
  const { contact, liens, prestations, photos, avis, horaires } = institut;
  const signature = prestations.find((p) => p.signature) ?? prestations[0];
  const adresse = adresseComplete();
  const itineraire = lienItineraire();
  const telLien = contact.telephone ? `tel:${contact.telephone.replace(/[^+\d]/g, "")}` : "";
  const photoInstitut = photos.find((p) => p.categorie === "Institut") ?? photos[0];
  const photoDe = (src?: string) => photos.find((p) => p.src === src);

  const nav = [
    { href: "#soins", libelle: "Soins" },
    { href: "#institut", libelle: "L’institut" },
    ...(photos.length ? [{ href: "#realisations", libelle: "Réalisations" }] : []),
    ...(avis.length ? [{ href: "#avis", libelle: "Avis" }] : []),
    { href: "#infos", libelle: "Infos pratiques" },
  ];
  const valeursTexte: Record<string, string> = {
    Hygiène: "Outils désinfectés et poste préparé pour chaque cliente.",
    Précision: "Cuticules travaillées au plus près, forme régulière, finition nette.",
    Tenue: "Une pose pensée pour durer, même sur ongles fins ou cassants.",
  };

  return (
    <div className="alina flex min-h-full flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees()).replace(/</g, "\\u003c") }}
      />
      <Mouvement />
      <div className="alina-progres" aria-hidden="true" />
      <a
        href="#soins"
        className="sr-only z-[60] rounded-full bg-[var(--encre)] px-4 py-2 text-[var(--creme)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>

      <Entete nom={institut.nom} logo={institut.logo} liens={nav} action={action} />

      <main id="contenu">
        {/* ——— Premier écran : la pose en 3D, puis macro sur l’ongle au premier défilement ——— */}
        <section id="accueil" data-hero aria-label="Accueil" className="relative h-[200svh]">
          <div className="absolute inset-0">
            <div className="alina-fond-hero sticky top-0 h-svh overflow-hidden">
              <Affiche />
              <Scene3D nuances={institut.nuances3D} />
            </div>
          </div>

          <div className="relative z-10">
            <div className="alina-wrap flex min-h-svh flex-col justify-end pt-24 pb-10 md:justify-center md:pb-16">
              <div className="alina-voile -mx-5 px-5 pt-16 pb-2 md:mx-0 md:max-w-[min(40rem,46%)] md:p-0">
                <p className="alina-surtitre alina-entree">
                  {institut.activite} · {institut.ville}
                </p>
                <h1 className="alina-titre mt-4 text-[clamp(3.4rem,9.5vw,9rem)]">
                  <TitreAnime texte={institut.nom} />
                </h1>
                <p className="alina-titre alina-entree alina-entree-2 mt-4 text-[clamp(1.55rem,2.6vw,2.6rem)] text-[var(--bordeaux)] italic">
                  {institut.promesse}
                </p>
                <p className="alina-entree alina-entree-3 mt-5 max-w-[34rem] text-[1.02em] leading-relaxed text-[var(--gris)]">
                  {institut.accroche}
                </p>
                <div className="alina-entree alina-entree-3 mt-8 flex flex-wrap gap-3">
                  <BoutonReservation action={action} className="max-sm:w-full" />
                  <a href="#soins" className="alina-btn alina-btn-ligne max-sm:w-full" data-magnet>
                    Découvrir les soins
                  </a>
                </div>
              </div>
            </div>

            {signature && (
              <div className="alina-wrap flex min-h-svh items-end pb-14 md:items-center md:pb-0">
                <div className="alina-voile -mx-5 px-5 pt-16 md:mx-0 md:max-w-[min(34rem,42%)] md:p-0">
                  <p className="alina-surtitre" data-rv>
                    Soin signature
                  </p>
                  <h2 className="alina-titre mt-4 text-[clamp(2.8rem,6vw,5.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                    {signature.nom}
                  </h2>
                  <p className="mt-5 text-[1.05em] leading-relaxed text-[var(--gris)]" data-rv style={{ "--i": 2 } as CSSProperties}>
                    {signature.description}
                  </p>
                  <ul className="mt-7 flex flex-wrap gap-2" aria-label="Nos engagements">
                    {institut.valeurs.map((v, i) => (
                      <li
                        key={v}
                        data-rv
                        style={{ "--i": 3 + i } as CSSProperties}
                        className="rounded-full border border-[var(--ligne)] bg-[rgba(248,241,236,0.7)] px-4 py-1.5 text-sm backdrop-blur"
                      >
                        {v}
                      </li>
                    ))}
                  </ul>
                  {(signature.duree || signature.prix) && (
                    <p className="mt-5 text-sm text-[var(--gris)]">{[signature.duree, signature.prix].filter(Boolean).join(" · ")}</p>
                  )}
                  <div className="mt-8" data-rv style={{ "--i": 6 } as CSSProperties}>
                    <BoutonReservation action={action} libelle={`Réserver une ${signature.nom.toLowerCase()}`} className="max-sm:w-full" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <Bandeau mots={[...prestations.map((p) => p.nom), ...institut.valeurs]} />

        {/* ——— Prestations ——— */}
        <section id="soins" aria-labelledby="titre-soins" className="scroll-mt-20 py-24 md:py-36">
          <div className="alina-wrap">
            <div className="grid gap-10 md:grid-cols-12">
              <div className="md:sticky md:top-32 md:col-span-5 md:self-start">
                <p className="alina-surtitre" data-rv>
                  Prestations
                </p>
                <h2 id="titre-soins" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  Mains et pieds, le même soin du détail.
                </h2>
                <p className="mt-6 max-w-md leading-relaxed text-[var(--gris)]" data-rv style={{ "--i": 2 } as CSSProperties}>
                  Tarifs et disponibilités à jour sur la page de réservation{liens.reservationPlateforme && ` ${liens.reservationPlateforme}`}.
                </p>
                <div className="mt-8 hidden md:block" data-rv style={{ "--i": 3 } as CSSProperties}>
                  <BoutonReservation action={action} libelle="Voir les tarifs et réserver" />
                </div>
              </div>
              <ol className="space-y-4 md:col-span-7">
                {prestations.map((p, i) => {
                  const ph = photoDe(p.photo);
                  return (
                    <li key={p.nom} data-rv style={{ "--i": i } as CSSProperties}>
                      <a
                        href={action?.href ?? "#infos"}
                        {...(action?.externe ? { target: "_blank", rel: "noopener" } : {})}
                        className="alina-soin group relative grid grid-cols-[auto_1fr_auto] items-start gap-x-5 overflow-hidden rounded-[1.75rem] border border-[var(--ligne)] bg-white/40 p-6 md:gap-x-8 md:p-9"
                      >
                        <span className="alina-titre relative pt-1 text-2xl text-[var(--rose)] tabular-nums md:text-3xl" aria-hidden="true">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="relative block">
                          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                            <span className="alina-titre text-[clamp(1.9rem,3vw,2.9rem)]">{p.nom}</span>
                            {p.signature && (
                              <span className="rounded-full bg-[var(--bordeaux)] px-3 py-1 text-xs font-semibold tracking-wide text-[var(--creme)]">
                                Signature
                              </span>
                            )}
                          </span>
                          <span className="mt-3 block max-w-xl leading-relaxed text-[var(--gris)] transition-colors duration-500 group-hover:text-[var(--encre)]">
                            {p.description}
                          </span>
                          {(p.duree || p.prix) && (
                            <span className="mt-3 block text-sm font-medium">{[p.duree, p.prix].filter(Boolean).join(" · ")}</span>
                          )}
                          {ph && (
                            <span className="relative mt-5 block aspect-[16/9] overflow-hidden rounded-2xl md:hidden">
                              <Image src={ph.src} alt={ph.alt} fill sizes="90vw" quality={90} className="object-cover" style={{ objectPosition: ph.cadrage ?? "50% 50%" }} />
                            </span>
                          )}
                        </span>
                        <span className="relative mt-2 grid h-11 w-11 place-items-center rounded-full border border-[var(--ligne)] transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-[var(--encre)] group-hover:bg-[var(--encre)] group-hover:text-[var(--creme)]" aria-hidden="true">
                          →
                        </span>
                        <span className="sr-only">
                          {" "}
                          — réserver{action?.externe ? " (nouvel onglet)" : ""}
                        </span>
                        {ph && (
                          <span className="pointer-events-none absolute top-1/2 right-24 hidden h-44 w-36 -translate-y-1/2 rotate-6 overflow-hidden rounded-2xl opacity-0 shadow-2xl transition-all duration-500 group-hover:rotate-3 group-hover:opacity-100 md:block">
                            <Image src={ph.src} alt="" fill sizes="10rem" quality={90} className="object-cover" />
                          </span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="mt-10 md:hidden">
              <BoutonReservation action={action} libelle="Voir les tarifs et réserver" className="w-full" />
            </div>
          </div>
        </section>

        {/* ——— L’institut ——— */}
        <section id="institut" aria-labelledby="titre-institut" className="scroll-mt-20 overflow-hidden bg-[var(--creme-2)] py-24 md:py-36">
          <div className="alina-wrap">
            <div className="grid gap-12 md:grid-cols-12 md:items-center">
              <div className={photoInstitut ? "md:col-span-6" : "md:col-span-12"}>
                <p className="alina-surtitre" data-rv>
                  L’institut
                </p>
                <h2 id="titre-institut" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  Hygiène, précision, tenue.
                </h2>
                <div className="mt-6 max-w-xl space-y-5 leading-relaxed text-[var(--gris)]" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <p>
                    Ongles fins, cassants ou rongés : chaque soin est réalisé par une styliste prothésiste diplômée, avec
                    une méthode rigoureuse — hygiène irréprochable, gestes précis, pose pensée pour tenir.
                  </p>
                  <p>Un rendez-vous calme, à {institut.ville}, pour repartir avec des mains nettes et des ongles solides.</p>
                </div>
              </div>
              {photoInstitut && (
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] md:col-span-6" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <div className="absolute inset-0" data-parallax="0.12">
                    <Image
                      src={photoInstitut.src}
                      alt={photoInstitut.alt}
                      fill
                      quality={90}
                      sizes="(min-width: 768px) 45vw, 100vw"
                      className="object-cover"
                      style={{ objectPosition: photoInstitut.cadrage ?? "50% 50%" }}
                    />
                  </div>
                </div>
              )}
            </div>

            <ul className="mt-16 grid gap-4 md:mt-24 md:grid-cols-3 md:gap-6">
              {institut.valeurs.map((v, i) => (
                <li
                  key={v}
                  data-rv
                  style={{ "--i": i } as CSSProperties}
                  className="group rounded-[1.75rem] bg-[var(--creme)] p-8 transition-transform duration-500 hover:-translate-y-1 md:p-10"
                >
                  <span className="alina-titre block text-5xl text-[var(--rose)] transition-colors duration-500 group-hover:text-[var(--bordeaux)]">
                    0{i + 1}
                  </span>
                  <h3 className="alina-titre mt-6 text-3xl">{v}</h3>
                  {valeursTexte[v] && <p className="mt-3 leading-relaxed text-[var(--gris)]">{valeursTexte[v]}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ——— Réalisations ——— */}
        <section id="realisations" aria-labelledby="titre-realisations" className="scroll-mt-20 overflow-hidden py-24 md:py-36">
          <div className="alina-wrap flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="alina-surtitre" data-rv>
                Réalisations
              </p>
              <h2 id="titre-realisations" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                Sorties de l’institut.
              </h2>
            </div>
            {liens.instagram && (
              <a href={liens.instagram} target="_blank" rel="noopener" className="alina-btn alina-btn-ligne self-start md:self-auto" data-magnet data-rv style={{ "--i": 2 } as CSSProperties}>
                <IconeInstagram className="h-5 w-5" />
                Suivre l’institut sur Instagram
                <span className="sr-only">({liens.instagramPseudo}, nouvel onglet)</span>
              </a>
            )}
          </div>

          <div className="mt-12 md:mt-16">
            {photos.length > 0 ? (
              <Galerie photos={photos} />
            ) : (
              <div className="alina-wrap">
                <ul aria-hidden="true" className="grid grid-cols-4 gap-3 md:gap-6">
                  {institut.nuances3D.map((c, i) => (
                    <li
                      key={c}
                      className="alina-nuance alina-flotte aspect-[3/5] rounded-[999px_999px_1.5rem_1.5rem]"
                      style={{ "--c1": c, "--c2": institut.nuances3D[Math.min(i + 1, institut.nuances3D.length - 1)], "--i": i } as CSSProperties}
                    />
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* ——— Avis (uniquement s’ils sont fournis) ——— */}
        {avis.length > 0 && (
          <section id="avis" aria-labelledby="titre-avis" className="scroll-mt-20 bg-[var(--creme-2)] py-24 md:py-36">
            <div className="alina-wrap">
              <p className="alina-surtitre" data-rv>
                Avis clientes
              </p>
              <h2 id="titre-avis" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                Elles en parlent.
              </h2>
              <ul className="mt-14 grid gap-5 md:grid-cols-3">
                {avis.map((r, i) => (
                  <li key={r.auteur + r.texte.slice(0, 12)} data-rv style={{ "--i": i } as CSSProperties} className="rounded-3xl bg-[var(--creme)] p-8">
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
            <p className="alina-surtitre" data-rv>
              Infos pratiques
            </p>
            <h2 id="titre-infos" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
              Prendre rendez-vous.
            </h2>
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {action && (
                <div className="flex flex-col justify-between rounded-3xl bg-[var(--encre)] p-8 text-[var(--creme)] md:p-10" data-rv>
                  <div>
                    <h3 className="alina-titre text-3xl">Réservation</h3>
                    <p className="mt-3 leading-relaxed opacity-80">
                      {liens.reservation
                        ? `Choisissez votre soin et votre créneau en ligne sur ${liens.reservationPlateforme || "la page de réservation"}.`
                        : "Appelez pour convenir d’un rendez-vous."}
                    </p>
                  </div>
                  <a
                    href={action.href}
                    {...(action.externe ? { target: "_blank", rel: "noopener" } : {})}
                    className="alina-btn mt-8 bg-[var(--creme)] text-[var(--encre)] hover:bg-white"
                    data-magnet
                  >
                    {action.libelle}
                    {action.externe && <span className="sr-only"> (nouvel onglet)</span>}
                  </a>
                </div>
              )}

              <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10" data-rv style={{ "--i": 1 } as CSSProperties}>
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
                <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10" data-rv style={{ "--i": 2 } as CSSProperties}>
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
                  <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10" data-rv style={{ "--i": 2 } as CSSProperties}>
                    <h3 className="alina-titre text-3xl">Une question ?</h3>
                    <p className="mt-3 leading-relaxed text-[var(--gris)]">Écrivez à l’institut sur Instagram, par message privé.</p>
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

      <footer className="overflow-hidden border-t border-[var(--ligne)] pt-16 pb-28 sm:pb-14">
        <div className="alina-wrap">
          <p className="alina-titre text-[clamp(3.5rem,13vw,12rem)] leading-[0.9] text-[var(--encre)]" data-rv>
            {institut.nom}
          </p>
          <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="text-sm text-[var(--gris)]">
              {institut.activite} · {institut.ville}
            </p>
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
              <li className="text-[var(--gris)]">
                © {new Date().getFullYear()} {institut.nom}
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
