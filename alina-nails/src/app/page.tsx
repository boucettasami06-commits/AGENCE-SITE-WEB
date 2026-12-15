import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import Image, { getImageProps } from "next/image";
import Entete, { BoutonReservation } from "@/components/institut/Entete";
import Galerie from "@/components/institut/Galerie";
import Mouvement from "@/components/institut/Mouvement";
import Ouvert from "@/components/institut/Ouvert";
import Scene3D from "@/components/institut/Scene3D";
import { actionReservation, adresseComplete, horairesSchema, institut, lienItineraire, type Prestation } from "@/content/institut";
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
    images: [{ url: "/institut/affiche/paysage.webp", width: 3840, height: 2160, alt: `${institut.nom} — pinceau de vernis sur une main et un pied` }],
  },
  icons: institut.logo ? { icon: institut.logo } : undefined,
};

export const viewport: Viewport = { themeColor: "#f8f1ec" };

/** Données structurées locales : uniquement les informations confirmées. */
function donneesStructurees() {
  const { contact, liens, prestations, note, avis } = institut;
  const a = contact.adresse;
  const prix = prestations.map((p) => Number((p.prix ?? "").replace(/[^\d]/g, ""))).filter(Boolean);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NailSalon",
    name: institut.nom,
    description: institut.accroche,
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
      itemOffered: { "@type": "Service", name: `${p.nom} (${p.groupe.toLowerCase()})`, ...(p.detail && { description: p.detail }) },
      ...(p.prix && /^\d/.test(p.prix) && { price: p.prix.replace(/[^\d.]/g, ""), priceCurrency: "CHF" }),
    })),
  };
  if (institut.urlSite) {
    data.url = institut.urlSite;
    data.image = `${institut.urlSite}/institut/affiche/paysage.webp`;
  }
  if (prix.length) data.priceRange = `${Math.min(...prix)}–${Math.max(...prix)} CHF`;
  if (contact.telephone) data.telephone = contact.telephone;
  if (contact.email) data.email = contact.email;
  if (contact.geo) data.geo = { "@type": "GeoCoordinates", latitude: contact.geo.lat, longitude: contact.geo.lng };
  const h = horairesSchema();
  if (h.length) data.openingHours = h;
  if (liens.reservation)
    data.potentialAction = { "@type": "ReserveAction", target: { "@type": "EntryPoint", urlTemplate: liens.reservation } };
  if (note) data.aggregateRating = { "@type": "AggregateRating", ratingValue: note.valeur, reviewCount: note.nombre, bestRating: 5 };
  if (avis.length)
    data.review = avis.map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.auteur },
      reviewBody: r.texte,
      ...(r.note && { reviewRating: { "@type": "Rating", ratingValue: r.note, bestRating: 5 } }),
    }));
  return data;
}

function Etoiles({ n = 5, className = "" }: { n?: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-[1em] w-[1em]" fill={i < Math.round(n) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2">
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" />
        </svg>
      ))}
    </span>
  );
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

/** Ligne de la carte des soins : nom, détail, durée et tarif. */
function LigneTarif({ p, i }: { p: Prestation; i: number }) {
  return (
    <li data-rv style={{ "--i": Math.min(i, 8) } as CSSProperties} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5">
      <span className="font-medium transition-colors duration-300 group-hover:text-[var(--bordeaux)]">{p.nom}</span>
      <span className="alina-titre text-right text-2xl leading-none whitespace-nowrap tabular-nums">{p.prix}</span>
      {p.detail ? <span className="text-sm leading-relaxed text-[var(--gris)]">{p.detail}</span> : <span />}
      {p.duree && <span className="text-right text-sm whitespace-nowrap text-[var(--gris)] tabular-nums">{p.duree}</span>}
    </li>
  );
}

export default function InstitutPage() {
  const action = actionReservation();
  const { contact, liens, prestations, photos, avis, horaires, note } = institut;
  const signature = prestations.find((p) => p.signature) ?? prestations[0];
  const vedettes = prestations.filter((p) => p.vedette);
  const groupes = (["Mains", "Pieds"] as const).map((g) => ({ g, liste: prestations.filter((p) => p.groupe === g) })).filter((x) => x.liste.length);
  const adresse = adresseComplete();
  const itineraire = lienItineraire();
  const telLien = contact.telephone ? `tel:${contact.telephone.replace(/[^+\d]/g, "")}` : "";
  const photoDe = (src?: string) => photos.find((p) => p.src === src);
  const photosInstitut = photos.filter((p) => p.categorie === "Institut");
  const lienExterne = action?.externe ? { target: "_blank", rel: "noopener" } : {};
  const legendes: Record<string, string> = {
    "salon-poste-manucure": "Le poste manucure",
    "salon-fauteuil-pedicure": "L’espace pédicure",
    "hygiene-sterilisation": "Instruments stérilisés",
    "soins-pieds": "Produits professionnels",
  };
  const legende = (src: string) => legendes[src.split("/").pop()?.replace(/\.\w+$/, "") ?? ""] ?? "";

  const nav = [
    { href: "#soins", libelle: "Soins & tarifs" },
    { href: "#institut", libelle: "L’institut" },
    ...(photos.length ? [{ href: "#realisations", libelle: "Réalisations" }] : []),
    ...(avis.length ? [{ href: "#avis", libelle: "Avis" }] : []),
    { href: "#infos", libelle: "Infos pratiques" },
  ];
  const valeursTexte: Record<string, string> = {
    Hygiène: "Instruments nettoyés et stérilisés, poste préparé pour chaque cliente.",
    Précision: "Manucure et pédicure russes : cuticules travaillées au plus près, finition nette.",
    Tenue: "Des poses pensées pour durer, et des conseils pour les faire durer encore plus.",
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
        {/* ——— Premier écran : manucure et pédicure en 3D, puis macro sur l’ongle au premier défilement ——— */}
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
                    Soins & tarifs
                  </a>
                </div>
                {note && (
                  <a href="#avis" className="alina-entree alina-entree-3 group mt-6 inline-flex items-center gap-3 text-sm">
                    <Etoiles n={note.valeur} className="text-[1.05rem] text-[var(--bordeaux)]" />
                    <span>
                      <strong className="font-semibold">{note.valeur.toLocaleString("fr-CH", { minimumFractionDigits: 1 })}/5</strong>
                      <span className="text-[var(--gris)] group-hover:text-[var(--encre)]">
                        {" "}
                        · {note.nombre} {note.detail} sur {note.source}
                      </span>
                    </span>
                  </a>
                )}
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
                  {(signature.duree || signature.prix) && (
                    <p className="alina-titre mt-5 text-3xl" data-rv style={{ "--i": 3 } as CSSProperties}>
                      {[signature.prix, signature.duree].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Nos engagements">
                    {institut.valeurs.map((v, i) => (
                      <li
                        key={v}
                        data-rv
                        style={{ "--i": 4 + i } as CSSProperties}
                        className="rounded-full border border-[var(--ligne)] bg-[rgba(248,241,236,0.7)] px-4 py-1.5 text-sm backdrop-blur"
                      >
                        {v}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8" data-rv style={{ "--i": 7 } as CSSProperties}>
                    <BoutonReservation action={action} libelle={`Réserver une ${signature.nom.toLowerCase()}`} className="max-sm:w-full" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <Bandeau mots={["Manucure russe", "Pédicure", "Semi-permanent", "Renforcement", "Restauration", "Nail art", ...institut.valeurs]} />

        {/* ——— Prestations ——— */}
        <section id="soins" aria-labelledby="titre-soins" className="scroll-mt-20 py-24 md:py-36">
          <div className="alina-wrap">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="alina-surtitre" data-rv>
                  Soins & tarifs
                </p>
                <h2 id="titre-soins" className="alina-titre mt-4 max-w-3xl text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  Mains et pieds, le même soin du détail.
                </h2>
              </div>
              <p className="max-w-sm leading-relaxed text-[var(--gris)]" data-rv style={{ "--i": 2 } as CSSProperties}>
                Réservation en ligne{liens.reservationPlateforme && ` sur ${liens.reservationPlateforme}`}, avec les disponibilités en temps réel.
              </p>
            </div>

            {vedettes.length > 0 && (
              <ul className="mt-14 grid gap-5 md:mt-20 md:grid-cols-2 md:gap-6">
                {vedettes.map((p, i) => {
                  const ph = photoDe(p.photo);
                  return (
                    <li key={p.nom} data-rv style={{ "--i": i % 2 } as CSSProperties} className={i % 2 ? "md:translate-y-16" : ""}>
                      <a
                        href={action?.href ?? "#infos"}
                        {...lienExterne}
                        className="alina-soin group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[var(--ligne)] bg-white/50"
                      >
                        {ph && (
                          <span className="relative block aspect-[16/10] overflow-hidden">
                            <span className="absolute inset-[-8%]" data-parallax="0.08">
                              <Image
                                src={ph.src}
                                alt=""
                                fill
                                quality={90}
                                sizes="(min-width: 768px) 46vw, 92vw"
                                className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.07]"
                                style={{ objectPosition: ph.cadrage ?? "50% 50%" }}
                              />
                            </span>
                            <span className="absolute top-4 left-4 rounded-full bg-[var(--creme)]/90 px-3 py-1 text-xs font-semibold tracking-[0.14em] uppercase backdrop-blur">
                              {p.groupe}
                            </span>
                            {p.signature && (
                              <span className="absolute top-4 right-4 rounded-full bg-[var(--bordeaux)] px-3 py-1 text-xs font-semibold tracking-wide text-[var(--creme)]">
                                Signature
                              </span>
                            )}
                          </span>
                        )}
                        <span className="relative flex flex-1 flex-col p-7 md:p-9">
                          <span className="flex items-start justify-between gap-6">
                            <span className="alina-titre text-[clamp(1.9rem,2.6vw,2.7rem)] leading-[1.05]">{p.nom}</span>
                            <span className="alina-titre shrink-0 text-[clamp(1.9rem,2.6vw,2.7rem)] leading-[1.05] text-[var(--bordeaux)]">{p.prix}</span>
                          </span>
                          <span className="mt-3 block max-w-xl leading-relaxed text-[var(--gris)] transition-colors duration-500 group-hover:text-[var(--encre)]">
                            {p.description}
                          </span>
                          <span className="mt-auto flex items-center justify-between pt-6 text-sm">
                            <span className="text-[var(--gris)]">{p.duree}</span>
                            <span className="inline-flex items-center gap-3 font-medium">
                              Réserver
                              <span
                                className="grid h-10 w-10 place-items-center rounded-full border border-[var(--ligne)] transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-[var(--encre)] group-hover:bg-[var(--encre)] group-hover:text-[var(--creme)]"
                                aria-hidden="true"
                              >
                                →
                              </span>
                            </span>
                          </span>
                          <span className="sr-only">{action?.externe ? " (nouvel onglet)" : ""}</span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Carte complète */}
            <div className="mt-24 grid gap-14 md:mt-40 md:grid-cols-2 md:gap-16">
              {groupes.map(({ g, liste }) => (
                <div key={g}>
                  <h3 className="alina-titre flex items-baseline justify-between border-b border-[var(--encre)] pb-4 text-[clamp(2rem,3vw,3rem)]" data-rv>
                    Beauté des {g.toLowerCase()}
                    <span className="text-base text-[var(--gris)] not-italic">{liste.length} soins</span>
                  </h3>
                  <ul className="divide-y divide-[var(--ligne)]">
                    {liste.map((p, i) => (
                      <LigneTarif key={`${g}-${p.nom}`} p={p} i={i} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between" data-rv>
              <p className="max-w-xl text-sm leading-relaxed text-[var(--gris)]">{institut.conditions[2]}</p>
              <BoutonReservation action={action} libelle="Choisir mon soin et réserver" className="max-sm:w-full" />
            </div>
          </div>
        </section>

        {/* ——— L’institut ——— */}
        <section id="institut" aria-labelledby="titre-institut" className="scroll-mt-20 overflow-hidden bg-[var(--creme-2)] py-24 md:py-36">
          <div className="alina-wrap">
            <div className="grid gap-12 md:grid-cols-12 md:items-end">
              <div className="md:col-span-6">
                <p className="alina-surtitre" data-rv>
                  L’institut
                </p>
                <h2 id="titre-institut" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  Un espace lumineux, au cœur de {institut.ville}.
                </h2>
              </div>
              <div className="max-w-xl space-y-5 leading-relaxed text-[var(--gris)] md:col-span-6" data-rv style={{ "--i": 2 } as CSSProperties}>
                <p>
                  Alina, styliste et prothésiste ongulaire indépendante, vous accueille
                  {contact.acces ? ` au ${contact.acces.replace(/\.$/, "")}` : ` à ${institut.ville}`}.
                </p>
                <p>
                  Spécialisée en manucure russe, pédicure et renforcement des ongles naturels, elle maîtrise la manucure et la pédicure russes
                  ainsi que la French, avec des conseils adaptés à vos ongles et un accueil chaleureux.
                </p>
              </div>
            </div>

            {photosInstitut.length > 0 && (
              <ul className="mt-14 grid grid-cols-2 gap-3 md:mt-20 md:grid-cols-12 md:gap-5">
                {photosInstitut.slice(0, 4).map((ph, i) => {
                  const forme = [
                    "col-span-2 aspect-[4/3] md:col-span-7 md:row-span-2 md:aspect-auto",
                    "aspect-[4/5] md:col-span-5 md:aspect-[16/10]",
                    "aspect-[4/5] md:col-span-5 md:aspect-[16/10]",
                    "col-span-2 aspect-[16/9] md:col-span-12 md:aspect-[32/9]",
                  ][i];
                  return (
                    <li key={ph.src} data-rv style={{ "--i": i } as CSSProperties} className={`group relative overflow-hidden rounded-[1.5rem] md:rounded-[2rem] ${forme}`}>
                      <div className="absolute inset-[-10%]" data-parallax={i % 2 ? "0.06" : "0.1"}>
                        <Image
                          src={ph.src}
                          alt={ph.alt}
                          fill
                          quality={90}
                          sizes={i === 0 ? "(min-width: 768px) 55vw, 100vw" : i === 3 ? "100vw" : "(min-width: 768px) 40vw, 50vw"}
                          className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
                          style={{ objectPosition: ph.cadrage ?? "50% 50%" }}
                        />
                      </div>
                      {legende(ph.src) && (
                        <span className="absolute bottom-3 left-3 rounded-full bg-[var(--creme)]/90 px-3 py-1 text-xs font-medium backdrop-blur md:bottom-5 md:left-5 md:text-sm" aria-hidden="true">
                          {legende(ph.src)}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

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
                Teintes, effets, nail art.
              </h2>
            </div>
            {liens.instagram && (
              <a href={liens.instagram} target="_blank" rel="noopener" className="alina-btn alina-btn-ligne self-start md:self-auto" data-magnet data-rv style={{ "--i": 2 } as CSSProperties}>
                <IconeInstagram className="h-5 w-5" />
                Plus de réalisations sur Instagram
                <span className="sr-only">({liens.instagramPseudo}, nouvel onglet)</span>
              </a>
            )}
          </div>

          <div className="mt-12 md:mt-16">
            {photos.length > 0 ? (
              <Galerie photos={[...photos.filter((p) => p.categorie === "Réalisations"), ...photos.filter((p) => p.categorie !== "Réalisations")]} />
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
          <section id="avis" aria-labelledby="titre-avis" className="scroll-mt-20 overflow-hidden bg-[var(--encre)] py-24 text-[var(--creme)] md:py-36">
            <div className="alina-wrap grid gap-10 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <p className="alina-surtitre !text-[var(--poudre)]" data-rv>
                  Avis clientes
                </p>
                <h2 id="titre-avis" className="alina-titre mt-4 text-[clamp(2.6rem,5vw,4.8rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  « La meilleure manucure de {institut.ville}. »
                </h2>
              </div>
              {note && (
                <div className="flex items-center gap-6 md:col-span-5 md:justify-end" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <p className="alina-titre text-[clamp(4.5rem,8vw,7.5rem)] leading-none">
                    {note.valeur.toLocaleString("fr-CH", { minimumFractionDigits: 1 })}
                    <span className="sr-only"> sur 5</span>
                  </p>
                  <div>
                    <Etoiles n={note.valeur} className="text-2xl text-[var(--poudre)]" />
                    <p className="mt-2 text-sm opacity-80">
                      {note.nombre} {note.detail}
                      <br />
                      sur {note.source}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="alina-bandeau mt-14 md:mt-20" style={{ "--duree": `${avis.length * 9}s` } as CSSProperties}>
              <div className="alina-piste">
                {[0, 1].map((copie) => (
                  <ul key={copie} className="flex shrink-0 gap-5 pr-5" aria-hidden={copie === 1 || undefined}>
                    {avis.map((r) => (
                      <li key={r.auteur} className="w-[min(82vw,26rem)] shrink-0 rounded-3xl bg-white/[0.06] p-8 ring-1 ring-white/10">
                        <figure className="flex h-full flex-col">
                          {r.note && (
                            <p className="text-[var(--poudre)]">
                              <Etoiles n={r.note} />
                              <span className="sr-only">{r.note} sur 5</span>
                            </p>
                          )}
                          <blockquote className="alina-titre mt-4 text-[1.6rem] leading-snug">« {r.texte} »</blockquote>
                          <figcaption className="mt-auto pt-6 text-sm opacity-70">
                            {r.auteur}
                            {r.source && ` · avis vérifié ${r.source}`}
                            {r.date && ` · ${r.date}`}
                          </figcaption>
                        </figure>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
            {liens.reservation && (
              <div className="alina-wrap mt-12" data-rv>
                <a href={liens.reservation} target="_blank" rel="noopener" className="alina-lien !text-[var(--poudre)]">
                  Lire tous les avis sur {liens.reservationPlateforme}
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </div>
            )}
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
                    <Ouvert horaires={horaires} className="mt-4 bg-white/10" />
                    <p className="mt-4 leading-relaxed opacity-80">
                      {liens.reservation
                        ? `Choisissez votre soin et votre créneau en ligne sur ${liens.reservationPlateforme || "la page de réservation"}. Pensez à réserver à l’avance pour garder votre horaire préféré.`
                        : "Appelez pour convenir d’un rendez-vous."}
                    </p>
                  </div>
                  <div className="mt-8 flex flex-col gap-3">
                    <a href={action.href} {...lienExterne} className="alina-btn bg-[var(--creme)] text-[var(--encre)] hover:bg-white" data-magnet>
                      {action.libelle}
                      {action.externe && <span className="sr-only"> (nouvel onglet)</span>}
                    </a>
                    {telLien && action.href !== telLien && (
                      <a href={telLien} className="alina-btn border border-white/25 text-[var(--creme)] hover:bg-white/10">
                        Appeler · {contact.telephone}
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10" data-rv style={{ "--i": 1 } as CSSProperties}>
                <h3 className="alina-titre text-3xl">Adresse</h3>
                <address className="mt-3 leading-relaxed not-italic">
                  {adresse ? (
                    <>
                      {contact.adresse.rue}
                      <br />
                      {[contact.adresse.codePostal, contact.adresse.ville].filter(Boolean).join(" ")}
                    </>
                  ) : (
                    <>
                      {institut.ville}, {institut.pays}
                    </>
                  )}
                </address>
                {contact.acces && <p className="mt-3 text-sm leading-relaxed text-[var(--gris)]">{contact.acces}</p>}
                {contact.parkings.length > 0 && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--gris)]">
                    <span className="font-medium text-[var(--encre)]">Parkings :</span> {contact.parkings.join(" · ")}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                  {itineraire && (
                    <a href={itineraire} target="_blank" rel="noopener" className="alina-lien">
                      Itinéraire<span className="sr-only"> (Google Maps, nouvel onglet)</span>
                    </a>
                  )}
                  {telLien && (
                    <a href={telLien} className="alina-lien">
                      {contact.telephone}
                    </a>
                  )}
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="alina-lien">
                      {contact.email}
                    </a>
                  )}
                </div>
              </div>

              {horaires.length > 0 && (
                <div className="rounded-3xl border border-[var(--ligne)] p-8 md:p-10" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <h3 className="alina-titre text-3xl">Horaires</h3>
                  <dl className="mt-4 divide-y divide-[var(--ligne)]">
                    {horaires.map((h) => (
                      <div key={h.libelle} className="flex justify-between gap-4 py-2.5">
                        <dt className="text-[var(--gris)]">{h.libelle}</dt>
                        <dd className="tabular-nums">{h.ouverture && h.fermeture ? `${h.ouverture} – ${h.fermeture}` : "Fermé"}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            {institut.conditions.length > 0 && (
              <ul className="mt-8 grid gap-3 text-sm text-[var(--gris)] md:grid-cols-3 md:gap-5" data-rv>
                {institut.conditions.map((c) => (
                  <li key={c} className="flex gap-3 rounded-2xl bg-[var(--creme-2)] px-5 py-4 leading-relaxed">
                    <span className="text-[var(--rose)]" aria-hidden="true">
                      ✦
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <footer className="overflow-hidden border-t border-[var(--ligne)] pt-16 pb-28 sm:pb-14">
        <div className="alina-wrap">
          <p className="alina-titre text-[clamp(3.5rem,13vw,12rem)] leading-[0.9] text-[var(--encre)]" data-rv>
            {institut.nom}
          </p>
          <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="text-sm leading-relaxed text-[var(--gris)]">
              {institut.activite}
              <br />
              {adresse || `${institut.ville}, ${institut.pays}`}
            </p>
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
              {liens.instagram && (
                <li>
                  <a href={liens.instagram} target="_blank" rel="noopener" className="alina-lien inline-flex items-center gap-2">
                    <IconeInstagram className="h-4 w-4" />
                    {liens.instagramPseudo}
                    <span className="sr-only"> sur Instagram (nouvel onglet)</span>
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
              {telLien && (
                <li>
                  <a href={telLien} className="alina-lien">
                    {contact.telephone}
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
