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
import { SantaHat } from "@/components/landing/Noel";
import { Decor } from "@/components/verre/Decor";
import { Lueur } from "@/components/verre/Lueur";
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

const pill = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition";
const cta =
  "inline-flex items-center justify-center gap-2.5 rounded-full bg-ciel px-5 py-3.5 text-[15px] whitespace-nowrap font-semibold sm:px-8 sm:py-4 sm:text-lg text-white shadow-[0_22px_40px_-18px_rgb(42_92_240/0.75),inset_0_1px_0_rgb(255_255_255/0.35)] transition hover:-translate-y-0.5 hover:bg-ciel-600";
const h2 = "text-4xl leading-[1.08] font-semibold tracking-[-0.045em] text-balance text-encre sm:text-5xl";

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
    <div className="wc vr-accueil flex min-h-full flex-col text-nuit">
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
      <Decor />
      <Lueur />
      <LandingHeader />
      <main className="flex-1">
        {/* Héros : ciel, titre centré, film de démonstration */}
        <section className="relative isolate overflow-hidden">
          <div className="relative z-10 mx-auto max-w-6xl px-5 pt-32 pb-20 text-center sm:px-8 sm:pt-40 sm:pb-28">
            <p className="animate-fade-up inline-flex items-center gap-2 vr-verre rounded-full px-4 py-1.5 text-sm font-medium text-encre-700">
              <span className="h-1.5 w-1.5 rounded-full bg-ciel-300" /> Websolt · Pour les indépendants et les agences web
            </p>
            <h1 className="animate-fade-up mx-auto mt-7 max-w-4xl text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.05em] text-balance text-encre [animation-delay:80ms] sm:text-6xl lg:text-[4.6rem]">
              <span className="relative inline-block">
                <SantaHat className="absolute -top-[0.42em] -left-[0.34em] h-[0.72em] w-auto -rotate-[18deg] drop-shadow-[0_4px_8px_rgb(35_48_92/0.25)]" />V
              </span>
              endez des sites web aux commerces de votre ville.
            </h1>
            <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-encre-600 [animation-delay:160ms] sm:text-xl">
              Websolt trouve vos prospects, crée leur site de démo et vous aide à le leur vendre.
            </p>
            <div className="animate-fade-up mt-9 [animation-delay:240ms]">
              <a href="/demarrer" className={cta}>
                Essayer avec des données de démo <Arrow />
              </a>
              <p className="mt-4 text-sm text-encre-600">Sans inscription · Sans carte bancaire · Essai immédiat</p>
            </div>
            <div className="animate-fade-up relative mt-14 [animation-delay:340ms] sm:mt-16">
              <HeroMotion>
                <DemoVideo />
              </HeroMotion>
            </div>
          </div>
        </section>

        {/* Démonstration interactive : de la recherche du prospect au suivi du client */}
        <section id="parcours" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <p className="text-sm font-semibold text-ciel">Démonstration</p>
            <h2 className={`${h2} mt-3 max-w-3xl`}>Du premier prospect au client fidèle, tout se passe dans Websolt.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-encre-600">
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
              <a href="/demarrer" className={`${pill} bg-ciel px-6 py-3 text-base text-white hover:bg-ciel-600`}>
                Essayer avec des données de démo <Arrow />
              </a>
              <a href="/demo?ville=Lyon" className={`${pill} px-6 py-3 text-base bg-white/75 text-encre ring-1 ring-encre/10 hover:bg-white`}>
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
              <p className="mt-4 text-lg text-encre-600">
                Restaurant, salon de coiffure, artisan… Un modèle pensé pour chaque commerce que vous prospectez.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap justify-center gap-2.5">
              {examples.map((e, i) => (
                <Link
                  key={e.id}
                  href={`/exemples/${e.id}`}
                  className={`${pill} ${i === 0 ? "bg-encre text-ivoire hover:bg-encre-700" : "bg-white/75 text-encre-700 ring-1 ring-encre/8 hover:bg-white"}`}
                >
                  {e.label}
                </Link>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Link href="/modeles" data-to-gallery className={`${pill} bg-ciel px-6 py-3 text-base text-white hover:bg-ciel-600`}>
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
          <div className="vr-verre relative isolate mx-auto max-w-6xl rounded-[36px] px-5 py-20 text-center sm:px-8 sm:py-28">
            <div className="relative z-10">
              <h2 className={h2}>Réservez le nom de domaine de votre client</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-encre-600">Tapez le nom de son commerce : vous savez tout de suite si l&apos;adresse est libre en .fr, .com et .net, avec d&apos;autres noms libres à proposer et un lien direct pour l&apos;acheter.</p>
              <div className="mt-9">
                <DomainSearch />
              </div>
              <p className="mt-6 text-sm text-encre-600">Votre client a déjà un nom de domaine ? Vous pourrez le connecter à son site.</p>
            </div>
          </div>
        </section>

        {/* Appel final */}
        <section className="px-3 pb-10 sm:px-6">
          <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[36px] bg-encre px-5 py-20 text-center sm:px-8 sm:py-28">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_90%_at_15%_0%,rgb(86_130_255/0.55),transparent_70%),radial-gradient(ellipse_50%_80%_at_90%_10%,rgb(255_176_130/0.42),transparent_70%),radial-gradient(ellipse_60%_70%_at_70%_110%,rgb(110_214_190/0.4),transparent_70%)]" aria-hidden />
            <h2 className={`${h2} text-white!`}>Votre première démo est à dix minutes d&apos;ici.</h2>
            <p className="mx-auto mt-4 max-w-lg text-lg text-white/80">Choisissez une ville, enregistrez un commerce, publiez son site de démo.</p>
            <a href="/demarrer" className={`${cta} mt-9 bg-white! text-encre!`}>
              Essayer avec des données de démo <Arrow />
            </a>
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <h2 className={`${h2} text-center`}>Encore des questions sur Websolt ?</h2>
            <div className="mt-12 space-y-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group rounded-3xl bg-white/80 ring-1 ring-encre/6 transition-shadow open:bg-white open:shadow-[var(--vr-ombre)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cuivre-100 text-ciel-700 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed text-encre-600">{a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link href="/faq" className="font-semibold text-ciel-700 underline-offset-4 hover:underline">Voir toutes les questions →</Link>
            </p>
          </div>
        </section>
      </main>

      <footer className="relative isolate overflow-hidden text-encre">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 sm:grid-cols-3 sm:px-8">
          {[
            ["Produit", [["Explorateur", "/#explorateur"], ["Modèles", "/#exemples"], ["Comment ça marche", "/#parcours"], ["Démo", "/demo"]]],
            ["Exemples", examples.map((e) => [e.label, `/exemples/${e.id}`])],
            ["Compte", [["Connexion", "/connexion"], ["Questions fréquentes", "/faq"], ["Conditions générales", "/conditions"], ["Confidentialité", "/confidentialite"], ["Cookies", "/cookies"], ["Mentions légales", "/mentions-legales"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="font-bold">{title as string}</p>
              <ul className="mt-4 space-y-2.5 text-encre-600">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <a href={href} className="transition hover:text-encre">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-6xl px-5 text-sm text-encre-500 sm:px-8">Photos : Unsplash (licence libre) · Planète : Solar System Scope (CC BY 4.0) · Données de démo fictives</p>
        <p className="mt-6 -mb-[0.22em] text-center text-[23vw] leading-none font-semibold tracking-[-0.07em] text-white/80 select-none" aria-hidden>
          Websolt
        </p>
      </footer>
    </div>
  );
}
