import READY_TRADES from "@/lib/catalog/data/ready.json";
import type { Metadata } from "next";
import Link from "next/link";
import { DomainSearch } from "@/components/landing/DomainSearch";
import { ExampleCard } from "@/components/landing/ExampleCard";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { DemoVideo } from "@/components/landing/DemoVideo";
import { SiteRenderer } from "@/components/templates";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { estimatePrice, euros } from "@/lib/pricing";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { HeroMotion } from "@/components/landing/HeroMotion";
import { Gift, SantaHat } from "@/components/landing/Noel";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { Sky, SnowHills } from "@/components/landing/Sky";
import { sampleContent, starterContent, TEMPLATES } from "@/lib/sites/content";
import { appUrl } from "@/lib/site-url";

const STEPS = [
  {
    title: "Choisissez votre zone",
    text: "Un pays, une ville ou un code postal, puis le métier visé : barbier, restaurant, plombier, fleuriste… ou tous les commerces.",
  },
  {
    title: "Repérez les commerces sans site",
    text: "Websolt fait ressortir ceux pour qui aucun site n'a été détecté, et ceux dont le site est à refaire : lent, daté ou pas adapté au téléphone.",
  },
  {
    title: "Découvrez-les",
    text: "Adresse, téléphone quand il est connu, état du site et prix de vente estimé : tout ce qu'il faut pour préparer votre appel.",
  },
  {
    title: "Créez leur site et proposez-le",
    text: "Un site unique est composé pour le commerce. Vous publiez la démo et vous envoyez le lien : le commerçant découvre son futur site.",
  },
  {
    title: "Suivez chaque prospect",
    text: "À contacter, relances, client : chaque commerce avance dans votre tableau, avec vos notes, vos dates de rappel et votre message prêt à envoyer.",
  },
  {
    title: "Envoyez devis et facture",
    text: "Le devis est prérempli avec vos coordonnées et celles du commerce. Le commerçant l'accepte en ligne, la facture suit en un clic.",
  },
  {
    title: "Mettez son site en ligne",
    text: "Vérifiez que son nom de domaine est libre, rattachez-le : le site quitte le mode démo et s'ouvre aux moteurs de recherche.",
  },
];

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
  "inline-flex items-center justify-center gap-3 rounded-2xl bg-ciel px-6 py-3.5 text-base font-semibold sm:px-8 sm:py-4 sm:text-lg text-white shadow-[0_14px_30px_-10px_rgb(42_99_214/0.8),inset_0_1px_0_rgb(255_255_255/0.35)] ring-1 ring-white/40 transition hover:-translate-y-0.5 hover:bg-ciel-600";
const h2 = "text-4xl leading-[1.1] font-bold tracking-[-0.03em] sm:text-5xl";
const stars = {
  backgroundImage:
    "radial-gradient(circle, rgb(255 255 255 / .8) 0.8px, transparent 1.3px), radial-gradient(circle, rgb(255 255 255 / .45) 0.7px, transparent 1.2px), radial-gradient(circle, rgb(255 255 255 / .3) 0.6px, transparent 1.1px)",
  backgroundSize: "170px 150px, 110px 190px, 70px 90px",
  backgroundPosition: "10px 20px, 60px 90px, 30px 40px",
};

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
  const price = estimatePrice("coiffure", "aucun");
  // Commerce fictif de l'animation (numéro dans une plage réservée à la fiction).
  const barber = starterContent(
    "coiffure",
    { name: "Barbier des Pentes", activity: "Barbier", address: "14 montée de la Grande-Côte", postalCode: "69001", city: "Lyon", phone: "04 65 71 20 48", fictitious: true },
    { seed: 20261211 },
  );
  const motion = {
    price: price ? `${euros(price[0])} – ${euros(price[1])}` : "",
    total: price ? `${(price[0] + 120).toLocaleString("fr-FR")},00 €` : "",
    desktop: (
      <ScaledFrame width={1280} maxHeight={250} interactive={false}>
        <SiteRenderer template="coiffure" content={barber} hd={false} />
      </ScaledFrame>
    ),
    mobile: (
      <ScaledFrame width={390} maxHeight={190} interactive={false}>
        <SiteRenderer template="coiffure" content={barber} hd={false} />
      </ScaledFrame>
    ),
  };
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
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <LandingHeader />
      <main className="flex-1">
        {/* Héros : ciel, titre centré, film de démonstration */}
        <section className="relative isolate overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden><SnowHills /></div>
          <div className="relative z-10 mx-auto max-w-6xl px-5 pt-32 pb-20 text-center sm:px-8 sm:pt-40 sm:pb-28">
            <p className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white/85 ring-1 ring-white/20 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-ciel-300 shadow-[0_0_8px_2px_rgb(157_188_250/0.8)]" /> Websolt · Pour les indépendants et les agences web
            </p>
            <h1 className="animate-fade-up mx-auto mt-7 max-w-4xl text-[2.6rem] leading-[1.06] font-bold tracking-[-0.035em] text-white [text-shadow:0_0_40px_rgb(157_188_250/0.45)] [animation-delay:80ms] sm:text-6xl lg:text-[4.6rem]">
              <span className="relative inline-block">
                <SantaHat className="absolute -top-[0.42em] -left-[0.34em] h-[0.72em] w-auto -rotate-[18deg] drop-shadow-[0_4px_10px_rgb(0_0_0/0.35)]" />V
              </span>
              endez des sites web aux commerces de votre ville.
            </h1>
            <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/75 [animation-delay:160ms] sm:text-xl">
              Websolt trouve vos prospects, crée leur site de démo et vous aide à le leur vendre.
            </p>
            <div className="animate-fade-up mt-9 [animation-delay:240ms]">
              <a href="/demarrer" className={cta}>
                Essayer avec des données de démo <Arrow />
              </a>
              <p className="mt-4 text-sm text-white/60">Sans inscription · Sans carte bancaire · Essai immédiat</p>
            </div>
            <div className="animate-fade-up relative mt-14 [animation-delay:340ms] sm:mt-16">
              <HeroMotion>
                <DemoVideo />
              </HeroMotion>
              {/* Cadeaux posés dans la neige */}
              <Gift className="dv-bob absolute -bottom-6 -left-3 z-10 h-14 w-auto [--r:-8deg] sm:-left-10 sm:h-24" />
              <Gift className="dv-bob absolute -bottom-4 left-10 z-10 h-9 w-auto [--r:6deg] [animation-delay:1.2s] sm:left-12 sm:h-14" box="#3d7bf0" ribbon="#fff" />
              <Gift className="dv-bob absolute -right-3 -bottom-6 z-10 h-12 w-auto [--r:7deg] [animation-delay:.6s] sm:-right-9 sm:h-20" box="#2fa36b" ribbon="#e5484d" />
            </div>
          </div>
        </section>

        {/* Parcours animé */}
        <section id="parcours" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className={`${h2} max-w-xl`}>Trouvez, créez et vendez en quelques clics.</h2>
            <div id="explorateur" className="mt-10 scroll-mt-24">
              <HowItWorks
                steps={STEPS}
                sky={<Sky />}
                {...motion}
              />
            </div>
            <div className="mt-10">
              <a href="/demo?ville=Lyon" className={`${pill} bg-ciel-50 px-6 py-3 text-base text-ciel-700 ring-1 ring-ciel-100 hover:bg-ciel-100`}>
                Essayer l&apos;explorateur de démo <Arrow />
              </a>
            </div>
          </div>
        </section>

        {/* Modèles */}
        <section id="exemples" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className={h2}>Le bon site pour le bon commerce.</h2>
              <p className="mt-4 text-lg text-nuit/65">
                Restaurant, salon de coiffure, artisan… Un modèle pensé pour chaque commerce que vous prospectez.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap justify-center gap-2.5">
              {examples.map((e, i) => (
                <Link
                  key={e.id}
                  href={`/exemples/${e.id}`}
                  className={`${pill} ${i === 0 ? "bg-nuit text-white hover:bg-nuit/90" : "bg-ciel-50 text-nuit/80 ring-1 ring-ciel-100 hover:bg-ciel-100"}`}
                >
                  {e.label}
                </Link>
              ))}
            </div>
            <div className="mt-6 text-center">
              <Link href="/modeles" data-to-gallery className={`${pill} bg-ciel px-6 py-3 text-base text-white ring-1 ring-white/40 hover:bg-ciel-600`}>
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
          <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[36px] px-5 py-20 text-center sm:px-8 sm:py-28">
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
          <div className="absolute inset-0 -z-10" style={stars} aria-hidden />
          <div className="mx-auto max-w-3xl px-5 pt-24 pb-10 text-center sm:px-8 sm:pt-32">
            <h2 className={h2}>Votre première démo est à dix minutes d&apos;ici.</h2>
            <p className="mx-auto mt-4 max-w-lg text-lg text-white/65">Choisissez une ville, enregistrez un commerce, publiez son site de démo.</p>
            <a href="/demarrer" className={`${cta} mt-9`}>
              Essayer avec des données de démo <Arrow />
            </a>
          </div>
          <div className="relative h-56 sm:h-72" aria-hidden>
            <div className="absolute inset-x-[-20%] top-24 h-[160%] rounded-[50%] bg-white shadow-[0_-30px_80px_10px_rgb(61_123_240/0.9),0_-90px_160px_40px_rgb(61_123_240/0.35)]" />
          </div>
        </section>

        {/* Questions */}
        <section id="questions" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <h2 className={`${h2} text-center`}>Encore des questions sur Websolt ?</h2>
            <div className="mt-12 space-y-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group rounded-2xl bg-ciel-50 ring-1 ring-ciel-100 open:bg-white open:shadow-[0_10px_40px_-20px_rgb(38_51_122/0.4)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-ciel-700 ring-1 ring-ciel-100 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed text-nuit/70">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative isolate overflow-hidden bg-[#04050c]/55 text-white">
        <div className="absolute inset-0 -z-10" style={stars} aria-hidden />
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 sm:grid-cols-3 sm:px-8">
          {[
            ["Produit", [["Explorateur", "/#explorateur"], ["Modèles", "/#exemples"], ["Comment ça marche", "/#parcours"], ["Démo", "/demo"]]],
            ["Exemples", examples.map((e) => [e.label, `/exemples/${e.id}`])],
            ["Compte", [["Connexion", "/connexion"], ["Questions fréquentes", "/#questions"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="font-bold">{title as string}</p>
              <ul className="mt-4 space-y-2.5 text-white/65">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <a href={href} className="transition hover:text-white">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-6xl px-5 text-sm text-white/40 sm:px-8">Photos : Unsplash (licence libre) · Planètes et Voie lactée : Solar System Scope (CC BY 4.0) · Données de démo fictives</p>
        <p className="mt-6 -mb-[0.22em] text-center text-[23vw] leading-none font-extrabold tracking-[-0.05em] text-white select-none" aria-hidden>
          Websolt
        </p>
      </footer>
    </div>
  );
}
