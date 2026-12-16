import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Entete, { BoutonReservation } from "@/components/institut/Entete";
import Galerie from "@/components/institut/Galerie";
import Mouvement from "@/components/institut/Mouvement";
import Ouvert from "@/components/institut/Ouvert";
import HeroPhotos from "@/components/institut/HeroPhotos";
import SoinsDefilants from "@/components/institut/SoinsDefilants";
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
    images: [{ url: "/institut/photos/salon-poste-manucure.jpg", width: 3840, height: 2954, alt: `${institut.nom} — le poste de manucure de l’institut` }],
  },
  icons: institut.logo ? { icon: institut.logo } : undefined,
};

export const viewport: Viewport = { themeColor: "#140e0c" };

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
    data.image = `${institut.urlSite}/institut/photos/salon-poste-manucure.jpg`;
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
          <span className="text-[0.45em] opacity-60">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="alina-bandeau py-5 text-[#1a110f] md:py-7" style={{ background: "var(--or)", "--duree": "38s" } as CSSProperties}>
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

/** Photo plein cadre en fond de section, assombrie pour la lecture. */
function FondPhoto({ src, cadrage, voile = "bg-[#140e0c]/80", flou = false }: { src: string; cadrage?: string; voile?: string; flou?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-[-12%]" data-parallax="0.15">
        <Image src={src} alt="" fill quality={flou ? 75 : 90} sizes="100vw" className={`object-cover ${flou ? "scale-110 blur-[6px]" : ""}`} style={{ objectPosition: cadrage ?? "50% 50%" }} />
      </div>
      <div className={`absolute inset-0 ${voile}`} />
    </div>
  );
}

export default function InstitutPage() {
  const action = actionReservation();
  const { contact, liens, prestations, photos, avis, horaires, note } = institut;
  const ph = (nom: string) => photos.find((p) => p.src.includes(nom));
  const vedettes = prestations.filter((p) => p.vedette).map((p) => ({ ...p, ph: photos.find((x) => x.src === p.photo) }));
  const groupes = (["Mains", "Pieds"] as const).map((g) => ({ g, liste: prestations.filter((p) => p.groupe === g) })).filter((x) => x.liste.length);
  const adresse = adresseComplete();
  const itineraire = lienItineraire();
  const telLien = contact.telephone ? `tel:${contact.telephone.replace(/[^+\d]/g, "")}` : "";
  const lienExterne = action?.externe ? { target: "_blank", rel: "noopener" } : {};

  const diapos = [
    { nom: "salon-poste-manucure", titre: "Manucure russe" },
    { nom: "nuancier-teintes", titre: "Semi-permanent & couleurs" },
    { nom: "salon-fauteuil-pedicure", titre: "Pédicure" },
    { nom: "nuancier-nail-art", titre: "French & nail art" },
    { nom: "hygiene-sterilisation", titre: "Hygiène irréprochable" },
  ].flatMap((d) => {
    const p = ph(d.nom);
    return p ? [{ src: p.src, alt: p.alt, titre: d.titre, cadrage: p.cadrage }] : [];
  });

  const salon = ph("salon-poste-manucure");
  const pedicure = ph("salon-fauteuil-pedicure");
  const hygiene = ph("hygiene-sterilisation");
  const pieds = ph("soins-pieds");
  const nuancier = ph("nuancier-teintes");
  const nailArt = ph("nuancier-nail-art");

  const nav = [
    { href: "#soins", libelle: "Soins" },
    { href: "#tarifs", libelle: "Tarifs" },
    { href: "#salon", libelle: "Le salon" },
    ...(avis.length ? [{ href: "#avis", libelle: "Avis" }] : []),
    { href: "#infos", libelle: "Infos pratiques" },
  ];
  const manifeste =
    "Des ongles fins, cassants ou rongés\u00a0? Ici, chaque soin est un travail de précision\u00a0: manucure russe, pédicure, renforcement de l’ongle naturel. Hygiène, précision, tenue.";
  const valeursTexte: Record<string, string> = {
    Hygiène: "Instruments nettoyés et stérilisés, poste préparé pour chaque cliente.",
    Précision: "Manucure et pédicure russes : cuticules travaillées au plus près.",
    Tenue: "Des poses pensées pour durer, et des conseils pour les faire durer.",
  };
  const noteTexte = note ? note.valeur.toLocaleString("fr-CH", { minimumFractionDigits: 1 }) : "";

  return (
    <div className="alina flex min-h-full flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(donneesStructurees()).replace(/</g, "\\u003c") }}
      />
      <Mouvement />
      <div className="alina-progres" aria-hidden="true" />
      <div className="alina-grain" aria-hidden="true" />
      <a
        href="#soins"
        className="sr-only z-[60] rounded-full bg-[var(--encre)] px-4 py-2 text-[var(--creme)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>

      <Entete nom={institut.nom} logo={institut.logo} liens={nav} action={action} />

      <main id="contenu">
        {/* ——— Premier écran : diaporama plein écran des photos de l’institut ——— */}
        <section id="accueil" aria-label="Accueil" className="relative h-svh min-h-[36rem]">
          <HeroPhotos diapos={diapos} />
          <div className="alina-wrap relative z-10 flex h-full flex-col justify-end pt-24 pb-12 md:pb-16">
            <div className="max-w-[56rem]">
              <p className="alina-surtitre alina-entree !text-[var(--poudre)]">
                {institut.activite} · {institut.ville}
              </p>
              <h1 className="alina-titre mt-4 text-[clamp(4rem,13vw,13rem)] leading-[0.86]">
                <TitreAnime texte={institut.nom} />
              </h1>
              <p className="alina-titre alina-entree alina-entree-2 mt-5 max-w-[40rem] text-[clamp(1.6rem,3vw,2.8rem)] italic">
                <span className="alina-or">{institut.promesse}</span>
              </p>
              <div className="alina-entree alina-entree-3 mt-8 flex flex-wrap items-center gap-3">
                <BoutonReservation action={action} className="max-sm:w-full" />
                <a href="#soins" className="alina-btn alina-btn-ligne max-sm:w-full" data-magnet>
                  Découvrir les soins
                </a>
              </div>
              {note && (
                <a href="#avis" className="alina-entree alina-entree-3 group mt-6 inline-flex items-center gap-3 text-sm">
                  <Etoiles n={note.valeur} className="text-[1.05rem] text-[var(--poudre)]" />
                  <span>
                    <strong className="font-semibold">{noteTexte}/5</strong>
                    <span className="text-[var(--gris)] group-hover:text-[var(--encre)]">
                      {" "}
                      · {note.nombre} {note.detail} sur {note.source}
                    </span>
                  </span>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ——— Manifeste : texte qui s’allume au fil de la lecture + photos superposées ——— */}
        <section id="manifeste" aria-label="L’institut en quelques mots" className="relative overflow-hidden py-28 md:py-44">
          <div className="alina-wrap grid gap-16 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <p className="alina-surtitre" data-rv>
                Bienvenue chez {institut.nom}
              </p>
              <p className="alina-titre mt-8 text-[clamp(2.2rem,4.4vw,4.6rem)] leading-[1.06]">
                {manifeste.split(" ").map((m, i) => (
                  <span key={i} className="alina-mot">
                    {m}{" "}
                  </span>
                ))}
              </p>
              <ul className="mt-14 grid gap-8 sm:grid-cols-3">
                {institut.valeurs.map((v, i) => (
                  <li key={v} data-rv style={{ "--i": i } as CSSProperties} className="border-t border-[var(--ligne)] pt-5">
                    <p className="alina-titre text-3xl">
                      <span className="mr-3 text-base text-[var(--bordeaux)] tabular-nums">0{i + 1}</span>
                      {v}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--gris)]">{valeursTexte[v]}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative h-[34rem] md:col-span-5 md:h-[44rem]">
              {hygiene && (
                <div className="absolute top-0 right-0 h-[70%] w-[78%] overflow-hidden rounded-[2rem] shadow-2xl shadow-black/50" data-rv>
                  <div className="absolute inset-[-12%]" data-parallax="0.1">
                    <Image src={hygiene.src} alt={hygiene.alt} fill quality={90} sizes="(min-width: 768px) 32vw, 78vw" className="object-cover" style={{ objectPosition: hygiene.cadrage }} />
                  </div>
                </div>
              )}
              {pieds && (
                <div className="absolute bottom-0 left-0 h-[52%] w-[60%] overflow-hidden rounded-[2rem] shadow-2xl shadow-black/60 ring-8 ring-[var(--creme)]" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <div className="absolute inset-[-12%]" data-parallax="-0.08">
                    <Image src={pieds.src} alt={pieds.alt} fill quality={90} sizes="(min-width: 768px) 25vw, 60vw" className="object-cover" style={{ objectPosition: pieds.cadrage }} />
                  </div>
                </div>
              )}
              <p className="alina-titre absolute right-0 bottom-6 max-w-[11rem] text-right text-xl text-[var(--poudre)] italic" data-rv style={{ "--i": 3 } as CSSProperties}>
                Instruments stérilisés, produits professionnels.
              </p>
            </div>
          </div>
        </section>

        <Bandeau mots={["Manucure russe", "Pédicure", "Semi-permanent", "Renforcement", "Restauration", "Nail art", ...institut.valeurs]} />

        {/* ——— Soins phares : présentation au défilement ——— */}
        <section id="soins" aria-labelledby="titre-soins" className="scroll-mt-20 py-24 md:py-36">
          <div className="alina-wrap">
            <div className="mb-10 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="alina-surtitre" data-rv>
                  Les soins
                </p>
                <h2 id="titre-soins" className="alina-titre mt-4 max-w-3xl text-[clamp(2.8rem,6vw,6rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  Mains et pieds, <em className="alina-or">le même soin du détail.</em>
                </h2>
              </div>
              <a href="#tarifs" className="alina-lien self-start md:self-auto" data-rv style={{ "--i": 2 } as CSSProperties}>
                Voir tous les tarifs
              </a>
            </div>
            <SoinsDefilants soins={vedettes} action={action} />
          </div>
        </section>

        {/* ——— Tarifs sur fond de nuancier ——— */}
        <section id="tarifs" aria-labelledby="titre-tarifs" className="relative scroll-mt-20 overflow-hidden py-24 md:py-36">
          {nuancier && <FondPhoto src={nuancier.src} cadrage={nuancier.cadrage} flou voile="bg-[linear-gradient(180deg,#140e0c_0%,rgba(20,14,12,0.86)_18%,rgba(20,14,12,0.9)_82%,#140e0c_100%)]" />}
          <div className="alina-wrap relative">
            <div className="text-center">
              <p className="alina-surtitre" data-rv>
                Carte des soins
              </p>
              <h2 id="titre-tarifs" className="alina-titre mt-4 text-[clamp(2.8rem,6vw,6rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                Les tarifs
              </h2>
            </div>
            <div className="mt-14 grid gap-6 md:mt-20 md:grid-cols-2 md:gap-8">
              {groupes.map(({ g, liste }) => (
                <div key={g} className="rounded-[2rem] border border-white/10 bg-[#140e0c]/55 p-7 backdrop-blur-xl md:p-12" data-rv>
                  <h3 className="alina-titre flex items-baseline justify-between border-b border-[var(--bordeaux)]/50 pb-5 text-[clamp(2rem,3vw,3rem)]">
                    <span>
                      Beauté des <em className="alina-or">{g.toLowerCase()}</em>
                    </span>
                    <span className="font-sans text-sm text-[var(--gris)] not-italic">{liste.length} soins</span>
                  </h3>
                  <ul className="divide-y divide-[var(--ligne)]">
                    {liste.map((p, i) => (
                      <LigneTarif key={`${g}-${p.nom}`} p={p} i={i} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-col items-center gap-5 text-center" data-rv>
              <p className="max-w-xl text-sm leading-relaxed text-[var(--gris)]">{institut.conditions[2]}</p>
              <BoutonReservation action={action} libelle="Choisir mon soin et réserver" className="max-sm:w-full" />
            </div>
          </div>
        </section>

        {/* ——— Le salon : la photo s’ouvre en plein écran au défilement ——— */}
        <section id="salon" aria-labelledby="titre-salon" className="scroll-mt-20">
          {salon && (
            <div className="alina-ouverture relative h-[115svh] min-h-[40rem] overflow-hidden">
              <Image src={salon.src} alt={salon.alt} fill quality={90} sizes="100vw" className="object-cover" style={{ objectPosition: salon.cadrage }} />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,14,12,0.88)_0%,rgba(20,14,12,0.45)_50%,rgba(20,14,12,0.1)_100%)]" />
              <div className="absolute inset-0 bg-[#140e0c]/55 md:hidden" />
              <div className="alina-wrap relative flex h-full flex-col justify-center">
                <div className="max-w-xl">
                  <p className="alina-surtitre !text-[var(--poudre)]" data-rv>
                    Le salon
                  </p>
                  <h2 id="titre-salon" className="alina-titre mt-4 text-[clamp(3rem,6.5vw,6.5rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                    Un cocon lumineux, au cœur de {institut.ville}.
                  </h2>
                  <p className="mt-6 text-[1.08em] leading-relaxed text-[var(--encre)]/85" data-rv style={{ "--i": 2 } as CSSProperties}>
                    Alina, styliste et prothésiste ongulaire indépendante, vous accueille{contact.acces ? ` au ${contact.acces.replace(/\.$/, "")}` : ` à ${institut.ville}`}.
                    Spécialisée en manucure russe, pédicure et renforcement des ongles naturels, elle prend le temps de conseiller chaque cliente.
                  </p>
                  {adresse && (
                    <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3" data-rv style={{ "--i": 3 } as CSSProperties}>
                      <span className="alina-titre text-2xl">{adresse}</span>
                      {itineraire && (
                        <a href={itineraire} target="_blank" rel="noopener" className="alina-lien">
                          Itinéraire<span className="sr-only"> (Google Maps, nouvel onglet)</span>
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="py-24 md:py-32">
            <div className="alina-wrap mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
              <h3 className="alina-titre text-[clamp(2.4rem,5vw,4.8rem)]" data-rv>
                Le salon <em className="alina-or">en images.</em>
              </h3>
              {liens.instagram && (
                <a href={liens.instagram} target="_blank" rel="noopener" className="alina-btn alina-btn-ligne self-start md:self-auto" data-magnet data-rv style={{ "--i": 1 } as CSSProperties}>
                  <IconeInstagram className="h-5 w-5" />
                  Réalisations sur Instagram
                  <span className="sr-only">({liens.instagramPseudo}, nouvel onglet)</span>
                </a>
              )}
            </div>
            {photos.length > 0 && <Galerie photos={photos} />}
          </div>
        </section>

        {/* ——— Avis sur fond de nail art ——— */}
        {avis.length > 0 && (
          <section id="avis" aria-labelledby="titre-avis" className="relative scroll-mt-20 overflow-hidden py-24 md:py-40">
            {nailArt && <FondPhoto src={nailArt.src} cadrage={nailArt.cadrage} voile="bg-[linear-gradient(180deg,#140e0c_0%,rgba(20,14,12,0.78)_25%,rgba(20,14,12,0.84)_75%,#140e0c_100%)]" />}
            <div className="alina-wrap relative grid gap-10 md:grid-cols-12 md:items-end">
              <div className="md:col-span-8">
                <p className="alina-surtitre" data-rv>
                  Avis clientes
                </p>
                <h2 id="titre-avis" className="alina-titre mt-4 text-[clamp(2.8rem,6vw,6rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
                  « La meilleure manucure <em className="alina-or">de {institut.ville}.</em> »
                </h2>
              </div>
              {note && (
                <div className="flex items-center gap-6 md:col-span-4 md:justify-end" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <p className="alina-titre alina-or text-[clamp(5rem,9vw,8.5rem)] leading-none">
                    {noteTexte}
                    <span className="sr-only"> sur 5</span>
                  </p>
                  <div>
                    <Etoiles n={note.valeur} className="text-2xl text-[var(--poudre)]" />
                    <p className="mt-2 text-sm text-[var(--gris)]">
                      {note.nombre} {note.detail}
                      <br />
                      sur {note.source}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="alina-bandeau relative mt-14 md:mt-20" style={{ "--duree": `${avis.length * 9}s` } as CSSProperties}>
              <div className="alina-piste">
                {[0, 1].map((copie) => (
                  <ul key={copie} className="flex shrink-0 gap-5 pr-5" aria-hidden={copie === 1 || undefined}>
                    {avis.map((r) => (
                      <li key={r.auteur} className="w-[min(82vw,27rem)] shrink-0 rounded-[2rem] border border-white/10 bg-[#140e0c]/60 p-8 backdrop-blur-xl">
                        <figure className="flex h-full flex-col">
                          {r.note && (
                            <p className="text-[var(--poudre)]">
                              <Etoiles n={r.note} />
                              <span className="sr-only">{r.note} sur 5</span>
                            </p>
                          )}
                          <blockquote className="alina-titre mt-4 text-[1.65rem] leading-snug">« {r.texte} »</blockquote>
                          <figcaption className="mt-auto pt-6 text-sm text-[var(--gris)]">
                            <span className="font-semibold text-[var(--encre)]">{r.auteur}</span>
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
              <div className="alina-wrap relative mt-12" data-rv>
                <a href={liens.reservation} target="_blank" rel="noopener" className="alina-lien">
                  Lire les {note?.nombre ?? ""} avis sur {liens.reservationPlateforme}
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
            <h2 id="titre-infos" className="alina-titre mt-4 text-[clamp(2.8rem,6vw,6rem)]" data-rv style={{ "--i": 1 } as CSSProperties}>
              Vous êtes <em className="alina-or">attendue.</em>
            </h2>
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              <div className="rounded-[2rem] border border-[var(--ligne)] bg-[var(--creme-2)] p-8 md:p-10" data-rv>
                <h3 className="alina-titre text-3xl">Adresse</h3>
                <address className="mt-4 text-lg leading-relaxed not-italic">
                  {adresse ? (
                    <>
                      {contact.adresse.rue}
                      <br />
                      {[contact.adresse.codePostal, contact.adresse.ville].filter(Boolean).join(" ")}
                    </>
                  ) : (
                    `${institut.ville}, ${institut.pays}`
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
                </div>
              </div>

              {horaires.length > 0 && (
                <div className="rounded-[2rem] border border-[var(--ligne)] bg-[var(--creme-2)] p-8 md:p-10" data-rv style={{ "--i": 1 } as CSSProperties}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="alina-titre text-3xl">Horaires</h3>
                    <Ouvert horaires={horaires} className="bg-white/[0.06]" />
                  </div>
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

              {institut.conditions.length > 0 && (
                <div className="rounded-[2rem] border border-[var(--ligne)] bg-[var(--creme-2)] p-8 md:p-10" data-rv style={{ "--i": 2 } as CSSProperties}>
                  <h3 className="alina-titre text-3xl">Bon à savoir</h3>
                  <ul className="mt-4 space-y-4 text-sm leading-relaxed text-[var(--gris)]">
                    {institut.conditions.map((c) => (
                      <li key={c} className="flex gap-3">
                        <span className="text-[var(--bordeaux)]" aria-hidden="true">
                          ✦
                        </span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ——— Appel final sur photo plein écran ——— */}
        {action && (
          <section aria-labelledby="titre-final" className="relative overflow-hidden">
            {pedicure && <FondPhoto src={pedicure.src} cadrage={pedicure.cadrage} voile="bg-[linear-gradient(180deg,#140e0c_0%,rgba(20,14,12,0.55)_35%,rgba(20,14,12,0.7)_100%)]" />}
            <div className="alina-wrap relative flex min-h-[85svh] flex-col items-center justify-center py-28 text-center">
              <p className="alina-surtitre !text-[var(--poudre)]" data-rv>
                Réservation en ligne · {liens.reservationPlateforme || institut.ville}
              </p>
              <h2 id="titre-final" className="alina-titre mt-6 max-w-5xl text-[clamp(3.2rem,8vw,8.5rem)] leading-[0.92]" data-rv style={{ "--i": 1 } as CSSProperties}>
                Offrez-vous <em className="alina-or">ce moment.</em>
              </h2>
              <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row" data-rv style={{ "--i": 2 } as CSSProperties}>
                <a href={action.href} {...lienExterne} className="alina-btn alina-btn-plein !min-h-14 !px-9 !text-base max-sm:w-full" data-magnet>
                  {action.libelle}
                  {action.externe && <span className="sr-only"> (nouvel onglet)</span>}
                </a>
                {telLien && action.href !== telLien && (
                  <a href={telLien} className="alina-btn alina-btn-ligne !min-h-14 max-sm:w-full" data-magnet>
                    Appeler · {contact.telephone}
                  </a>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="overflow-hidden border-t border-[var(--ligne)] pt-16 pb-28 sm:pb-14">
        <div className="alina-wrap">
          <p className="alina-titre alina-or text-[clamp(3.5rem,13vw,12rem)] leading-[0.95]" data-rv>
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
