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
import { Ciel } from "@/components/galactic/Ciel";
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

const h2 = "gx-titre text-[2rem] sm:text-[2.9rem]";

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
    <div className="dv-cosmos gx flex min-h-full flex-col font-ui text-nuit">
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
      <Ciel />
      <LandingHeader />
      <main className="flex-1">
        {/* Héros : titre à gauche, planète à droite, film de démonstration dessous */}
        <section className="gx-accueil">
          <img src="/galactic/planete-xl.webp" alt="" className="gx-accueil-planete" />
          <div className="mx-auto max-w-6xl px-5 pt-32 pb-20 sm:px-8 sm:pt-40 sm:pb-28">
            <p className="animate-fade-up text-[15px] font-medium text-[#b9adff]">Websolt · Pour les indépendants et les agences web</p>
            <h1 className="mt-5 max-w-[46rem] text-[2.5rem] leading-[1.05] text-balance sm:text-6xl lg:text-[4.35rem]">Vendez des sites web aux commerces de votre ville.</h1>
            <p className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-[#cdd1ec] [animation-delay:160ms] sm:text-xl">
              Websolt trouve vos prospects, crée leur site de démo et vous aide à le leur vendre.
            </p>
            <div className="animate-fade-up mt-9 [animation-delay:240ms]">
              <a href="/demarrer" className="gx-cta max-sm:w-full">
                Essayer avec des données de démo <Arrow />
              </a>
              <p className="mt-4 text-sm text-[#a3a9c9]">Sans inscription · Sans carte bancaire · Essai immédiat</p>
            </div>
            <div className="animate-fade-up mt-14 [animation-delay:340ms] sm:mt-20">
              <HeroMotion>
                <DemoVideo />
              </HeroMotion>
            </div>
          </div>
        </section>

        {/* Démonstration interactive : de la recherche du prospect au suivi du client */}
        <section id="parcours" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-[15px] font-medium text-[#b9adff]">Démonstration</p>
            <h2 className={`${h2} mt-3 max-w-3xl`}>Du premier prospect au client fidèle, tout se passe dans Websolt.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#bcc1e0]">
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
              <a href="/demarrer" className="gx-cta max-sm:w-full">
                Essayer avec des données de démo <Arrow />
              </a>
              <a href="/demo?ville=Lyon" className="gx-cta gx-cta-2 max-sm:w-full">
                Ouvrir l&apos;explorateur de démo
              </a>
            </div>
          </div>
        </section>

        {/* Modèles */}
        <section id="exemples" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              <div className="max-w-[34rem]">
                <h2 className={h2}>Le bon site pour le bon commerce.</h2>
                <p className="mt-4 text-lg leading-relaxed text-[#bcc1e0]">
                  Restaurant, salon de coiffure, artisan… Un modèle pensé pour chaque commerce que vous prospectez.
                </p>
              </div>
              <Link href="/modeles" data-to-gallery className="gx-cta max-sm:w-full">
                Ouvrir la galerie : {GALLERY_COUNT} métiers, trois styles chacun <Arrow />
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {examples.map((e) => (
                <Link
                  key={e.id}
                  href={`/exemples/${e.id}`}
                  className="gx-carte inline-flex min-h-11 items-center !rounded-[10px] px-4 text-sm font-semibold text-[#d5d8f0] transition hover:!border-[#9580ff]/60 hover:text-white"
                >
                  {e.label}
                </Link>
              ))}
            </div>
            <div className="mt-8 grid gap-5 font-sans text-encre md:grid-cols-3">
              {examples.map((e) => (
                <ExampleCard key={e.id} template={e.id} content={e.content} label={`${e.label} · modèle ${e.name}`} name={e.content.businessName} />
              ))}
            </div>
          </div>
        </section>

        {/* Nom de domaine du client */}
        <section id="domaine" className="scroll-mt-20 px-3 pb-20 sm:px-6 sm:pb-28">
          <div className="gx-nebuleuse mx-auto max-w-6xl px-5 py-16 text-center sm:px-8 sm:py-24">
            <div>
              <h2 className={`${h2} text-white`}>Réservez le nom de domaine de votre client</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">Tapez le nom de son commerce : vous savez tout de suite si l&apos;adresse est libre en .fr, .com et .net, avec d&apos;autres noms libres à proposer et un lien direct pour l&apos;acheter.</p>
              <div className="mt-9">
                <DomainSearch />
              </div>
              <p className="mt-6 text-sm text-white/75">Votre client a déjà un nom de domaine ? Vous pourrez le connecter à son site.</p>
            </div>
          </div>
        </section>

        {/* Appel final : l'horizon de la planète */}
        <section className="overflow-hidden text-white">
          <div className="mx-auto max-w-3xl px-5 pt-16 text-center sm:px-8 sm:pt-24">
            <h2 className={h2}>Votre première démo est à dix minutes d&apos;ici.</h2>
            <p className="mx-auto mt-4 max-w-lg text-lg text-[#bcc1e0]">Choisissez une ville, enregistrez un commerce, publiez son site de démo.</p>
            <a href="/demarrer" className="gx-cta mt-9 max-sm:w-full">
              Essayer avec des données de démo <Arrow />
            </a>
          </div>
          <div className="gx-horizon" aria-hidden>
            <img src="/galactic/horizon.webp" alt="" loading="lazy" />
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 px-5 sm:px-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className={h2}>Encore des questions sur Websolt ?</h2>
              <p className="mt-6">
                <Link href="/faq" className="font-semibold text-[#b9adff] underline-offset-4 hover:underline">Voir toutes les questions →</Link>
              </p>
            </div>
            <div className="gx-filet border-t">
              {FAQ.map(([q, a]) => (
                <details key={q} className="gx-question">
                  <summary>{q}<i aria-hidden /></summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="gx-pied overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 sm:grid-cols-3 sm:px-8">
          {[
            ["Produit", [["Explorateur", "/#explorateur"], ["Modèles", "/#exemples"], ["Comment ça marche", "/#parcours"], ["Démo", "/demo"]]],
            ["Exemples", examples.map((e) => [e.label, `/exemples/${e.id}`])],
            ["Compte", [["Connexion", "/connexion"], ["Questions fréquentes", "/faq"], ["Conditions générales", "/conditions"], ["Confidentialité", "/confidentialite"], ["Cookies", "/cookies"], ["Mentions légales", "/mentions-legales"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="font-semibold">{title as string}</p>
              <ul className="mt-4 space-y-2.5 text-[#a3a9c9]">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <a href={href} className="transition hover:text-white">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-6xl px-5 text-sm text-[#8a91b4] sm:px-8">Photos : Unsplash (licence libre) · Planètes et Voie lactée : Solar System Scope (CC BY 4.0) · Données de démo fictives</p>
        <p className="gx-marque mt-6 -mb-[0.12em]" aria-hidden>
          Websolt
        </p>
      </footer>
    </div>
  );
}
