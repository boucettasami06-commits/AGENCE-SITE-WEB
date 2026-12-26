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
import { HeroMotion } from "@/components/landing/HeroMotion";
import { Sky } from "@/components/landing/Sky";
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

const pill = "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition";
const cta =
  "wb-accent inline-flex items-center justify-center gap-2.5 rounded-[10px] px-5 py-3 text-base font-medium text-[#fff] transition active:scale-[0.98] sm:px-6";
const h2 = "text-[1.9rem] leading-[1.12] font-semibold tracking-[-0.03em] text-balance sm:text-[2.6rem]";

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
    <div className="dv-cosmos flex min-h-full flex-col font-ui text-nuit">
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
                logo: `${appUrl()}/brand/websolt.webp`,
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
        {/* Héros : titre centré sur graphite, film de démonstration */}
        <section className="relative isolate overflow-hidden">
          <Sky className="wb-grid-hero" />
          <div className="relative z-10 mx-auto max-w-6xl px-5 pt-28 pb-16 text-center sm:px-8 sm:pt-36 sm:pb-24">
            <p className="animate-fade-up inline-flex items-center gap-2 rounded-lg border border-[#ffffff]/10 bg-[#15171a] px-3 py-1.5 text-[13px] font-medium text-[#cfd3db]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5b8cff]" /> Websolt · Pour les indépendants et les agences web
            </p>
            <h1 className="animate-fade-up mx-auto mt-7 max-w-4xl text-[2.5rem] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-[#fff] [animation-delay:80ms] sm:text-6xl lg:text-[4.4rem]">
              Vendez des sites web aux commerces de votre ville.
            </h1>
            <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#a0a6b1] [animation-delay:160ms]">
              Websolt trouve vos prospects, crée leur site de démo et vous aide à le leur vendre.
            </p>
            <div className="animate-fade-up mt-8 [animation-delay:240ms]">
              <a href="/demarrer" className={cta}>
                Essayer avec des données de démo <Arrow />
              </a>
              <p className="mt-4 text-sm text-[#868c98]">Sans inscription · Sans carte bancaire · Essai immédiat</p>
            </div>
            <div className="animate-fade-up relative mt-14 [animation-delay:340ms] sm:mt-16">
              <HeroMotion>
                <DemoVideo />
              </HeroMotion>
            </div>
          </div>
        </section>

        {/* Démonstration interactive : de la recherche du prospect au suivi du client */}
        <section id="parcours" className="scroll-mt-20 border-t border-[#ffffff]/6 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-sm font-medium text-[#8fb0ff]">Démonstration</p>
            <h2 className={`${h2} mt-3 max-w-3xl`}>Du premier prospect au client fidèle, tout se passe dans Websolt.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#a0a6b1]">
              Suivez un barbier lyonnais à chaque étape, ou choisissez directement celle qui vous intéresse.
            </p>
            <div id="explorateur" className="mt-10 scroll-mt-24 sm:mt-12">
              <ProductTour
                price={tourPrice}
                site={tourSite}
                preview={<SiteRenderer template="coiffure" content={barber} hd={false} />}
              />
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="/demarrer" className={cta}>
                Essayer avec des données de démo <Arrow />
              </a>
              <a href="/demo?ville=Lyon" className={`${pill} rounded-[10px] border border-[#ffffff]/12 bg-[#15171a] px-5 py-3 text-base text-[#eceef2] hover:border-[#ffffff]/25`}>
                Ouvrir l&apos;explorateur de démo
              </a>
            </div>
          </div>
        </section>

        {/* Modèles */}
        <section id="exemples" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={h2}>Le bon site pour le bon commerce.</h2>
              <p className="mt-4 text-lg text-[#a0a6b1]">
                Restaurant, salon de coiffure, artisan… Un modèle pensé pour chaque commerce que vous prospectez.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap justify-center gap-2.5">
              {examples.map((e, i) => (
                <Link
                  key={e.id}
                  href={`/exemples/${e.id}`}
                  className={`${pill} ${i === 0 ? "bg-[#eceef2] text-[#0a0b0d] hover:bg-[#cfd3db]" : "border border-[#ffffff]/10 bg-[#15171a] text-[#cfd3db] hover:border-[#ffffff]/25"}`}
                >
                  {e.label}
                </Link>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Link href="/modeles" data-to-gallery className={cta}>
                Ouvrir la galerie : {GALLERY_COUNT} métiers, trois styles chacun <Arrow />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 font-sans text-encre md:grid-cols-3">
              {examples.map((e) => (
                <ExampleCard key={e.id} template={e.id} content={e.content} label={`${e.label} · modèle ${e.name}`} name={e.content.businessName} />
              ))}
            </div>
          </div>
        </section>

        {/* Nom de domaine du client */}
        <section id="domaine" className="scroll-mt-20 px-3 pb-20 sm:px-6 sm:pb-28">
          <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[18px] border border-[#ffffff]/8 bg-[#101114] px-5 py-16 text-center sm:px-8 sm:py-20">
            <Sky />
            <div className="relative z-10">
              <h2 className={`${h2} text-white`}>Réservez le nom de domaine de votre client</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">Tapez le nom de son commerce : vous savez tout de suite si l&apos;adresse est libre en .fr, .com et .net, avec d&apos;autres noms libres à proposer et un lien direct pour l&apos;acheter.</p>
              <div className="mt-9">
                <DomainSearch />
              </div>
              <p className="mt-6 text-sm text-white/75">Votre client a déjà un nom de domaine ? Vous pourrez le connecter à son site.</p>
            </div>
          </div>
        </section>

        {/* Appel final : horizon de nuit */}
        <section className="relative isolate overflow-hidden text-white">
          <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 sm:py-28">
            <h2 className={h2}>Votre première démo est à dix minutes d&apos;ici.</h2>
            <p className="mx-auto mt-4 max-w-lg text-lg text-white/65">Choisissez une ville, enregistrez un commerce, publiez son site de démo.</p>
            <a href="/demarrer" className={`${cta} mt-8`}>
              Essayer avec des données de démo <Arrow />
            </a>
          </div>
          <div className="wb-beam absolute inset-x-[10%] bottom-0 h-px" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-64 bg-[radial-gradient(45%_70%_at_50%_100%,rgb(91_140_255/0.22),rgb(139_108_255/0.08)_60%,transparent_80%)]" aria-hidden />
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <h2 className={`${h2} text-center`}>Encore des questions sur Websolt ?</h2>
            <div className="mt-12 space-y-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group rounded-xl border border-[#ffffff]/8 bg-[#15171a] transition-colors hover:border-[#ffffff]/15 open:border-[#5b8cff]/40">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-medium [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#1b1d21] text-[#a0a6b1] ring-1 ring-[#ffffff]/10 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#a0a6b1]">{a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link href="/faq" className="font-semibold text-ciel-700 underline-offset-4 hover:underline">Voir toutes les questions →</Link>
            </p>
          </div>
        </section>
      </main>

      <footer className="relative isolate overflow-hidden border-t border-[#ffffff]/6 bg-[#08090a] text-[#eceef2]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 sm:grid-cols-3 sm:px-8">
          {[
            ["Produit", [["Explorateur", "/#explorateur"], ["Modèles", "/#exemples"], ["Comment ça marche", "/#parcours"], ["Démo", "/demo"]]],
            ["Exemples", examples.map((e) => [e.label, `/exemples/${e.id}`])],
            ["Compte", [["Connexion", "/connexion"], ["Questions fréquentes", "/faq"], ["Conditions générales", "/conditions"], ["Confidentialité", "/confidentialite"], ["Cookies", "/cookies"], ["Mentions légales", "/mentions-legales"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="text-sm font-medium">{title as string}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#a0a6b1]">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <a href={href} className="transition hover:text-white">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-6xl px-5 text-sm text-[#868c98] sm:px-8">Photos : Unsplash (licence libre) · Planètes et Voie lactée : Solar System Scope (CC BY 4.0) · Données de démo fictives</p>
        <p className="mt-6 -mb-[0.22em] bg-gradient-to-b from-[#2a2d33] to-[#101114] bg-clip-text text-center text-[23vw] leading-none font-semibold tracking-[-0.06em] text-transparent select-none" aria-hidden>
          Websolt
        </p>
      </footer>
    </div>
  );
}
