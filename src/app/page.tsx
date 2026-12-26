import READY_TRADES from "@/lib/catalog/data/ready.json";
import type { Metadata } from "next";
import Link from "next/link";
import { DomainSearch } from "@/components/landing/DomainSearch";
import { ExampleCard } from "@/components/landing/ExampleCard";
import { ProductTour } from "@/components/landing/ProductTour";
import { DemoVideo } from "@/components/landing/DemoVideo";
import { SiteRenderer } from "@/components/templates";
import { estimatePrice, euros } from "@/lib/pricing";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { sampleContent, starterContent, TEMPLATES } from "@/lib/sites/content";
import { appUrl } from "@/lib/site-url";

// L'accueil est la page de référence de la marque : une seule adresse officielle, celle de la racine du site.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Websolt",
    locale: "fr_FR",
    url: "/",
    title: "Websolt – Créez des sites internet à vendre",
    description: "Websolt est l'outil des indépendants et des agences web pour créer des sites internet et les vendre : trouvez les commerces sans site, générez leur site vitrine, partagez la démo, envoyez le devis.",
  },
};

const FAQ = [
  ["Qu'est-ce que Websolt ?", "Un outil pour les indépendants et les agences web : il repère les commerces locaux sans site ou dont le site est à refaire, prépare leur site vitrine à partir d'un modèle et vous donne un lien de démo personnalisé à leur montrer avant la vente."],
  ["Faut-il savoir coder ?", "Non. Le site est composé automatiquement selon le métier du commerce ; vous complétez les textes, les horaires, les prestations et les photos dans l'éditeur, puis vous publiez."],
  ["Les commerces affichés sont-ils réels ?", "Oui. En France, ils proviennent du registre officiel des entreprises (SIRENE), complété par OpenStreetMap ; dans les autres pays francophones, d'OpenStreetMap. Chaque fiche affiche sa source. Un jeu de commerces fictifs reste disponible pour s'entraîner."],
  ["Websolt contacte-t-il les commerçants à ma place ?", "Non. Websolt prépare un message modifiable avec le lien de la démo. C'est vous qui l'envoyez, quand et comme vous le souhaitez."],
  ["Les démos apparaissent-elles sur Google ?", "Non. Les aperçus partagés ne sont pas indexés par les moteurs de recherche et portent la mention « démonstration »."],
  ["Comment suivre mes prospects ?", "Chaque commerce enregistré a sa fiche : statut (à contacter, démo prête, démo envoyée, client), notes, date de relance et lien de la démo."],
];

const link = "underline-offset-4 transition-colors hover:text-cuivre hover:underline";
const cta =
  "inline-flex items-center justify-center gap-3 bg-cuivre px-6 py-4 text-lg font-semibold text-[#fff] transition-colors hover:bg-encre sm:px-8";
const ghost = "inline-flex items-center justify-center gap-3 border border-encre px-6 py-4 text-lg font-semibold text-encre transition-colors hover:bg-encre hover:text-ivoire sm:px-8";
/** Titre de chapitre : grand, serré, aligné sur la marge. */
const h2 = "ws-libre text-[clamp(2.6rem,6.2vw,6rem)] leading-[0.92] font-semibold tracking-[-0.05em] text-balance";

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

/** Nombre de métiers affichés dans la galerie de modèles. */
const GALLERY_COUNT = (READY_TRADES as string[]).length;

export default function Home() {
  // Le barbier de la démo a un site à refaire : fourchette « refonte ».
  const price = estimatePrice("coiffure", "faible");
  // Commerce fictif de l'animation (numéro dans une plage réservée à la fiction).
  const barber = starterContent(
    "coiffure",
    { name: "Barbier des Pentes", activity: "Barbier", address: "14 montée de la Grande-Côte", postalCode: "69001", city: "Lyon", phone: "04 65 71 20 48", fictitious: true },
    { seed: 20261211 },
  );
  // Démo interactive : même commerce fictif, même fourchette de prix que le reste de l'accueil.
  const tourPrice = price ? `${euros(price[0])} – ${euros(price[1])}` : "";
  const tourSite = price ? price[0] : 900;
  const examples = TEMPLATES.map((t) => ({ ...t, content: sampleContent(t.id) }));
  return (
    <div className="ws-d flex min-h-full flex-col">
      {/* Données structurées : le nom du site et son adresse officielle, pour les moteurs de recherche. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${appUrl()}/#site`,
                name: "Websolt",
                alternateName: ["websolt.app", "Websolt app"],
                url: `${appUrl()}/`,
                inLanguage: "fr-FR",
                publisher: { "@id": `${appUrl()}/#organisation` },
                description: "Websolt permet de créer des sites internet et de les vendre : recherche de commerces sans site, site vitrine généré en quelques minutes, démo à partager, devis et factures.",
              },
              {
                "@type": "Organization",
                "@id": `${appUrl()}/#organisation`,
                name: "Websolt",
                url: `${appUrl()}/`,
                logo: `${appUrl()}/brand/websolt-suisse.webp`,
              },
              {
                "@type": "SoftwareApplication",
                name: "Websolt",
                url: `${appUrl()}/`,
                applicationCategory: "BusinessApplication",
                operatingSystem: "Web",
                inLanguage: "fr-FR",
                publisher: { "@id": `${appUrl()}/#organisation` },
                description: "Logiciel pour indépendants et agences web : trouver les commerces sans site, générer leur site vitrine, partager la démo, suivre les prospects, envoyer devis et factures.",
              },
            ],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <LandingHeader />
      <main className="flex-1">
        {/* Une : le titre en très grand, le propos et l'action sur la grille, puis le film en pleine largeur. */}
        <section className="px-[var(--marge)] pt-24 sm:pt-32">
          <p className="flex items-center gap-2.5 text-[15px] font-medium text-encre">
            <span className="size-2 bg-cuivre" aria-hidden /> Websolt · Pour les indépendants et les agences web
          </p>
          <h1 className="ws-libre mt-6 max-w-[13ch] text-[clamp(3.1rem,10.4vw,11rem)] leading-[0.86] font-semibold tracking-[-0.06em] text-balance text-encre sm:max-w-none lg:-ml-[0.04em]">
            Vendez des sites web aux commerces de votre ville.
          </h1>
          <div className="mt-8 grid gap-x-6 gap-y-8 border-t border-encre pt-5 sm:mt-12 lg:grid-cols-12">
            <p className="max-w-xl text-xl leading-snug tracking-[-0.015em] text-encre sm:text-2xl lg:col-span-6">
              Websolt trouve vos prospects, crée leur site de démo et vous aide à le leur vendre.
            </p>
            <div className="lg:col-span-6 lg:justify-self-end">
              <a href="/demarrer" className={cta}>
                Essayer avec des données de démo <Arrow />
              </a>
              <p className="mt-3 text-[15px] text-encre/70">Sans inscription · Sans carte bancaire · Essai immédiat</p>
            </div>
          </div>
          <div className="mt-10 -mx-[var(--marge)] sm:mx-0 sm:mt-14">
            <DemoVideo />
          </div>
        </section>

        {/* Démonstration interactive : de la recherche du prospect au suivi du client */}
        <section id="parcours" className="scroll-mt-16 px-[var(--marge)] pt-24 sm:pt-36">
          <div className="border-t border-encre pt-4">
            <p className="text-[15px] font-medium text-encre">Démonstration</p>
            <div className="mt-6 grid gap-x-6 gap-y-6 lg:grid-cols-12 lg:items-end">
              <h2 className={`${h2} lg:col-span-9`}>Du premier prospect au client fidèle, tout se passe dans Websolt.</h2>
              <p className="max-w-xl text-lg leading-snug text-encre/80 lg:col-span-3">
                Suivez un barbier lyonnais à chaque étape, ou choisissez directement celle qui vous intéresse.
              </p>
            </div>
            <div id="explorateur" className="mt-12 scroll-mt-20 sm:mt-16">
              <ProductTour
                price={tourPrice}
                site={tourSite}
                preview={<SiteRenderer template="coiffure" content={barber} hd={false} />}
              />
            </div>
            <div className="mt-12 flex flex-wrap gap-3">
              <a href="/demarrer" className={cta}>
                Essayer avec des données de démo <Arrow />
              </a>
              <a href="/demo?ville=Lyon" className={ghost}>
                Ouvrir l&apos;explorateur de démo
              </a>
            </div>
          </div>
        </section>

        {/* Modèles */}
        <section id="exemples" className="scroll-mt-16 px-[var(--marge)] pt-24 sm:pt-36">
          <div className="border-t border-encre pt-5">
            <div className="grid gap-x-6 gap-y-6 lg:grid-cols-12 lg:items-end">
              <h2 className={`${h2} lg:col-span-8`}>Le bon site pour le bon commerce.</h2>
              <p className="max-w-xl text-lg leading-snug text-encre/80 lg:col-span-4">
                Restaurant, salon de coiffure, artisan… Un modèle pensé pour chaque commerce que vous prospectez.
              </p>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              {examples.map((e) => (
                <Link key={e.id} href={`/exemples/${e.id}`} className="border-t-4 border-transparent pt-2 text-lg font-semibold tracking-[-0.02em] text-encre transition-colors hover:border-cuivre">
                  {e.label}
                </Link>
              ))}
              <Link href="/modeles" data-to-gallery className={`${ghost} sm:ml-auto`}>
                Ouvrir la galerie : {GALLERY_COUNT} métiers, trois styles chacun <Arrow />
              </Link>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-3">
              {examples.map((e) => (
                <ExampleCard key={e.id} template={e.id} content={e.content} label={`${e.label} · modèle ${e.name}`} name={e.content.businessName} />
              ))}
            </div>
          </div>
        </section>

        {/* Nom de domaine du client : l'aplat bleu de la page */}
        <section id="domaine" className="mt-24 scroll-mt-14 bg-cuivre px-[var(--marge)] py-16 text-[#fff] sm:mt-36 sm:py-24">
          <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
            <h2 className={`${h2} lg:col-span-7`}>Réservez le nom de domaine de votre client</h2>
            <div className="min-w-0 lg:col-span-5">
              <p className="max-w-xl text-lg leading-snug">Tapez le nom de son commerce : vous savez tout de suite si l&apos;adresse est libre en .fr, .com et .net, avec d&apos;autres noms libres à proposer et un lien direct pour l&apos;acheter.</p>
              <div className="mt-8">
                <DomainSearch />
              </div>
              <p className="mt-6 text-[15px]">Votre client a déjà un nom de domaine ? Vous pourrez le connecter à son site.</p>
            </div>
          </div>
        </section>

        {/* Appel final : l'aplat noir */}
        <section className="bg-encre px-[var(--marge)] py-16 text-ivoire sm:py-28">
          <h2 className="ws-libre max-w-[16ch] text-[clamp(3rem,9.2vw,9.5rem)] leading-[0.88] font-semibold tracking-[-0.055em] text-balance">Votre première démo est à dix minutes d&apos;ici.</h2>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-8 border-t border-ivoire pt-5">
            <p className="max-w-md text-xl leading-snug">Choisissez une ville, enregistrez un commerce, publiez son site de démo.</p>
            <a href="/demarrer" className="inline-flex items-center justify-center gap-3 bg-cuivre px-6 py-4 text-lg font-semibold text-[#fff] transition-colors hover:bg-ivoire hover:text-encre sm:px-8">
              Essayer avec des données de démo <Arrow />
            </a>
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-16 px-[var(--marge)] pt-16 sm:pt-28">
          <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="ws-libre text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">Encore des questions sur Websolt ?</h2>
              <p className="mt-6">
                <Link href="/faq" className="text-lg font-semibold text-cuivre-800 underline-offset-4 hover:underline">Voir toutes les questions →</Link>
              </p>
            </div>
            <div className="border-t border-encre lg:col-span-7">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group border-b border-encre">
                  <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-5 text-xl leading-tight font-semibold tracking-[-0.025em] transition-colors hover:text-cuivre sm:text-2xl [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="shrink-0 text-3xl leading-none font-normal text-cuivre transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="max-w-2xl pb-7 text-[17px] leading-relaxed text-encre/80">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="px-[var(--marge)] pt-20 sm:pt-32">
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-3">
          {[
            ["Produit", [["Explorateur", "/#explorateur"], ["Modèles", "/#exemples"], ["Comment ça marche", "/#parcours"], ["Démo", "/demo"]]],
            ["Exemples", examples.map((e) => [e.label, `/exemples/${e.id}`])],
            ["Compte", [["Connexion", "/connexion"], ["Questions fréquentes", "/faq"], ["Conditions générales", "/conditions"], ["Confidentialité", "/confidentialite"], ["Cookies", "/cookies"], ["Mentions légales", "/mentions-legales"]]],
          ].map(([title, links]) => (
            <div key={title as string} className="border-t border-encre pt-3">
              <p className="font-semibold">{title as string}</p>
              <ul className="mt-3 space-y-1.5 text-[17px]">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <a href={href} className={link}>{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-14 text-[13px] text-encre/70">Photos : Unsplash (licence libre) · Planètes et Voie lactée : Solar System Scope (CC BY 4.0) · Données de démo fictives</p>
        <p className="mt-4 -mb-[0.13em] -ml-[0.04em] overflow-hidden text-[25.5vw] leading-[0.95] font-semibold tracking-[-0.07em] text-encre select-none" aria-hidden>
          Websolt
        </p>
      </footer>
    </div>
  );
}
