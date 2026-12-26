import READY_TRADES from "@/lib/catalog/data/ready.json";
import type { Metadata } from "next";
import Link from "next/link";
import { DomainSearch } from "@/components/landing/DomainSearch";
import { ExampleCard } from "@/components/landing/ExampleCard";
import { ProductTour } from "@/components/landing/ProductTour";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { btn } from "@/components/ui/styles";
import { DemoVideo } from "@/components/landing/DemoVideo";
import { SiteRenderer } from "@/components/templates";
import { estimatePrice, euros } from "@/lib/pricing";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { HeroMotion } from "@/components/landing/HeroMotion";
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

const primary = `${btn.copper} px-5 py-2.5 text-[15px]`;
const secondary = `${btn.ghost} px-5 py-2.5 text-[15px]`;
const h2 = "text-[clamp(1.75rem,1.3rem+1.8vw,2.6rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-encre";
const lead = "text-[17px] leading-relaxed text-pretty text-encre-600";

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
    <div className="dv-clean dv-public flex min-h-full flex-col">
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
        {/* Héros : le titre, puis le film de démonstration */}
        <section className="mx-auto max-w-6xl px-5 pt-14 pb-20 sm:px-8 sm:pt-24 sm:pb-28">
          <div className="grid items-end gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div>
              <p className="cp-fade text-sm font-medium text-cuivre-800">Websolt · Pour les indépendants et les agences web</p>
              <h1 className="cp-fade mt-4 text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-encre">
                Vendez des sites web aux commerces de votre ville.
              </h1>
            </div>
            <div className="cp-fade lg:pb-2">
              <p className="text-lg leading-relaxed text-pretty text-encre-600">
                Websolt trouve vos prospects, crée leur site de démo et vous aide à le leur vendre.
              </p>
              <a href="/demarrer" className={`${primary} mt-6`}>
                Essayer avec des données de démo <Arrow />
              </a>
              <p className="mt-3 text-[13px] text-encre-500">Sans inscription · Sans carte bancaire · Essai immédiat</p>
            </div>
          </div>
          <div className="mt-12 sm:mt-16">
            <HeroMotion>
              <DemoVideo />
            </HeroMotion>
          </div>
        </section>

        {/* Démonstration interactive : de la recherche du prospect au suivi du client */}
        <section id="parcours" className="scroll-mt-16 border-y border-encre/8 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-sm font-medium text-cuivre-800">Démonstration</p>
            <h2 className={`${h2} mt-3 max-w-3xl`}>Du premier prospect au client fidèle, tout se passe dans Websolt.</h2>
            <p className={`${lead} mt-4 max-w-2xl`}>
              Suivez un barbier lyonnais à chaque étape, ou choisissez directement celle qui vous intéresse.
            </p>
            <div id="explorateur" className="mt-10 scroll-mt-24 sm:mt-14">
              <ProductTour
                price={tourPrice}
                site={tourSite}
                preview={<SiteRenderer template="coiffure" content={barber} hd={false} />}
              />
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="/demarrer" className={primary}>
                Essayer avec des données de démo <Arrow />
              </a>
              <a href="/demo?ville=Lyon" className={secondary}>
                Ouvrir l&apos;explorateur de démo
              </a>
            </div>
          </div>
        </section>

        {/* Modèles */}
        <section id="exemples" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              <div className="max-w-2xl">
                <h2 className={h2}>Le bon site pour le bon commerce.</h2>
                <p className={`${lead} mt-4`}>
                  Restaurant, salon de coiffure, artisan… Un modèle pensé pour chaque commerce que vous prospectez.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {examples.map((e) => (
                  <Link key={e.id} href={`/exemples/${e.id}`} className="rounded-lg border border-encre/12 bg-white px-3 py-1.5 text-sm font-medium text-encre-600 transition hover:border-encre/25 hover:text-encre">
                    {e.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {examples.map((e) => (
                <ExampleCard key={e.id} template={e.id} content={e.content} label={`${e.label} · modèle ${e.name}`} name={e.content.businessName} />
              ))}
            </div>
            <Link href="/modeles" data-to-gallery className={`${secondary} mt-8`}>
              Ouvrir la galerie : {GALLERY_COUNT} métiers, trois styles chacun <Arrow />
            </Link>
          </div>
        </section>

        {/* Nom de domaine du client */}
        <section id="domaine" className="scroll-mt-16 border-t border-encre/8 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className={h2}>Réservez le nom de domaine de votre client</h2>
            <p className={`${lead} mx-auto mt-4 max-w-xl`}>Tapez le nom de son commerce : vous savez tout de suite si l&apos;adresse est libre en .fr, .com et .net, avec d&apos;autres noms libres à proposer et un lien direct pour l&apos;acheter.</p>
            <div className="mt-9">
              <DomainSearch />
            </div>
            <p className="mt-6 text-sm text-encre-500">Votre client a déjà un nom de domaine ? Vous pourrez le connecter à son site.</p>
          </div>
        </section>

        {/* Appel final */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-7 rounded-2xl bg-cuivre-100 px-6 py-12 sm:px-12 sm:py-16">
            <div className="max-w-xl">
              <h2 className={h2}>Votre première démo est à dix minutes d&apos;ici.</h2>
              <p className={`${lead} mt-3`}>Choisissez une ville, enregistrez un commerce, publiez son site de démo.</p>
            </div>
            <a href="/demarrer" className={primary}>
              Essayer avec des données de démo <Arrow />
            </a>
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
            <div>
              <h2 className={h2}>Encore des questions sur Websolt ?</h2>
              <p className="mt-5">
                <Link href="/faq" className="text-[15px] font-medium text-cuivre-800 underline-offset-4 hover:underline">Voir toutes les questions →</Link>
              </p>
            </div>
            <div className="divide-y divide-encre/10 border-y border-encre/10">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[17px] font-medium text-encre transition-colors hover:text-cuivre-800 [&::-webkit-details-marker]:hidden">
                    {q}
                    <Icon name="plus" className="h-5 w-5 text-encre-500 transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="max-w-[60ch] pb-6 leading-relaxed text-encre-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-encre/8 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div><Logo light={false} className="h-7" /></div>
          {[
            ["Produit", [["Explorateur", "/#explorateur"], ["Modèles", "/#exemples"], ["Comment ça marche", "/#parcours"], ["Démo", "/demo"]]],
            ["Exemples", examples.map((e) => [e.label, `/exemples/${e.id}`])],
            ["Compte", [["Connexion", "/connexion"], ["Questions fréquentes", "/faq"], ["Conditions générales", "/conditions"], ["Confidentialité", "/confidentialite"], ["Cookies", "/cookies"], ["Mentions légales", "/mentions-legales"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="text-sm font-semibold text-encre">{title as string}</p>
              <ul className="mt-3 space-y-1 text-sm text-encre-600">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <a href={href} className="inline-block py-1 transition hover:text-encre">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-6xl border-t border-encre/8 px-5 py-6 text-[13px] text-encre-500 sm:px-8">Photos : Unsplash (licence libre) · Planètes et Voie lactée : Solar System Scope (CC BY 4.0) · Données de démo fictives</p>
      </footer>
    </div>
  );
}
