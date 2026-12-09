import Link from "next/link";
import { ExampleCard } from "@/components/landing/ExampleCard";
import { ExplorerPreview } from "@/components/landing/ExplorerPreview";
import { Logo } from "@/components/ui/Logo";
import { btn } from "@/components/ui/styles";
import { sampleContent, TEMPLATES } from "@/lib/sites/content";

const STEPS = [
  {
    n: "01",
    title: "Trouver un commerce",
    text: "Cherchez par ville ou code postal, choisissez un rayon et un métier. Devanto signale les commerces sans site détecté : ce sont vos meilleures pistes.",
    img: "/photos/restaurant-terrasse.jpg",
  },
  {
    n: "02",
    title: "Créer sa démo",
    text: "Choisissez un modèle — restaurant, salon de coiffure ou artisan. Le nom, l'adresse et le téléphone sont déjà remplis : il reste les horaires, les prix et les photos.",
    img: "/photos/coiffure-brushing.jpg",
  },
  {
    n: "03",
    title: "Partager le lien",
    text: "Publiez l'aperçu, copiez votre message de prospection avec le lien et envoyez-le vous-même. Le commerçant découvre son futur site sur son téléphone.",
    img: "/photos/artisan-menuiserie.jpg",
  },
];

export default function Home() {
  const examples = TEMPLATES.map((t) => ({ ...t, content: sampleContent(t.id) }));
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-encre/5 bg-ivoire/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-encre/70 md:flex">
            <a href="#parcours" className="hover:text-encre">Comment ça marche</a>
            <a href="#explorateur" className="hover:text-encre">Explorateur</a>
            <a href="#exemples" className="hover:text-encre">Exemples</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/connexion" className="hidden px-3 text-sm font-semibold text-encre/80 hover:text-encre sm:block">
              Connexion
            </Link>
            <a href="/demo" className={btn.primary}>
              Essayer la démo
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Héros */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-14 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-28">
            <div>
              <p className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-cuivre-800 ring-1 ring-cuivre/25">
                <span className="h-1.5 w-1.5 rounded-full bg-cuivre" /> Pour les indépendants et les agences web
              </p>
              <h1 className="animate-fade-up mt-6 font-display text-[2.7rem] leading-[1.02] font-medium tracking-tight text-encre [animation-delay:80ms] sm:text-6xl lg:text-[4.3rem]">
                Montrez au commerçant <em className="text-cuivre">son</em> site avant même de le lui vendre.
              </h1>
              <p className="animate-fade-up mt-6 max-w-xl text-lg leading-relaxed text-encre/70 [animation-delay:160ms]">
                Devanto repère les commerces de votre secteur sans site internet, prépare leur site vitrine en quelques minutes
                et vous donne un lien de démo personnalisé à envoyer. Moins de discours, plus de rendez-vous.
              </p>
              <div className="animate-fade-up mt-9 flex flex-wrap gap-3 [animation-delay:240ms]">
                <a href="/demo" className={`${btn.copper} px-6 py-3 text-base`}>
                  Essayer avec des données de démo
                </a>
                <a href="#exemples" className={`${btn.ghost} px-6 py-3 text-base`}>
                  Voir des exemples
                </a>
              </div>
              <p className="mt-4 text-sm text-encre/50">Sans inscription · commerces fictifs clairement identifiés</p>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="absolute -top-8 -right-10 h-64 w-64 rounded-full bg-cuivre-100 blur-3xl" />
              <div className="relative overflow-hidden rounded-[32px] shadow-[0_40px_90px_-40px_rgb(20_33_61/0.6)]">
                <img src="/photos/restaurant-salle.jpg" alt="Salle d'un restaurant de quartier" className="aspect-[5/4] w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-encre-900/70 via-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-ivoire">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-cuivre-300">Démo publiée</p>
                    <p className="font-display text-2xl">Maison Ondine · Lyon 2e</p>
                  </div>
                  <span className="rounded-full bg-ivoire/15 px-3 py-1 text-xs backdrop-blur">devanto.app/s/maison-ondine</span>
                </div>
              </div>
              <div className="animate-fade-up absolute -bottom-8 -left-4 w-[230px] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-encre/5 [animation-delay:400ms] sm:-left-10">
                <p className="text-xs font-semibold uppercase tracking-wide text-encre/50">Suivi</p>
                {[
                  ["À contacter", "12", "bg-encre-100 text-encre-700"],
                  ["Démo prête", "4", "bg-cuivre-100 text-cuivre-800"],
                  ["Démo envoyée", "7", "bg-ivoire-300 text-encre"],
                  ["Client", "2", "bg-sauge-100 text-sauge"],
                ].map(([l, n, cls]) => (
                  <div key={l} className="mt-2 flex items-center justify-between text-sm">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{l}</span>
                    <span className="font-semibold tabular-nums text-encre">{n}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3 étapes */}
        <section id="parcours" className="scroll-mt-20 bg-encre py-20 text-ivoire sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cuivre-300">Le parcours</p>
              <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Trois étapes, de la rue au rendez-vous.</h2>
            </div>
            <ol className="mt-14 grid gap-6 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="group overflow-hidden rounded-[24px] bg-encre-700/50 ring-1 ring-ivoire/10">
                  <div className="relative h-48 overflow-hidden">
                    <img src={s.img} alt="" className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-105" />
                    <span className="absolute top-4 left-4 rounded-full bg-ivoire px-3 py-1 font-display text-sm font-semibold text-encre">{s.n}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-2xl">{s.title}</h3>
                    <p className="mt-3 leading-relaxed text-ivoire/70">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Explorateur */}
        <section id="explorateur" className="scroll-mt-20 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cuivre">Explorateur</p>
              <h2 className="mt-3 font-display text-4xl leading-tight text-encre sm:text-5xl">Votre secteur, commerce par commerce.</h2>
              <p className="mt-5 text-lg leading-relaxed text-encre/70">
                La liste et la carte avancent ensemble. Pour chaque commerce : activité, adresse, téléphone quand il est connu,
                source de la donnée et présence d&apos;un site. Un clic l&apos;ajoute à vos prospects.
              </p>
              <ul className="mt-6 space-y-2 text-encre/80">
                <li>• Recherche par ville ou code postal, rayon de 2 à 20 km</li>
                <li>• Filtre par métier : restauration, coiffure, artisans</li>
                <li>• Mode réel branché sur un fournisseur autorisé, configuré côté serveur</li>
              </ul>
              <a href="/demo?ville=Lyon" className={`${btn.primary} mt-8`}>Ouvrir l&apos;explorateur de démo</a>
            </div>
            <ExplorerPreview />
          </div>
        </section>

        {/* Exemples */}
        <section id="exemples" className="scroll-mt-20 border-t border-encre/5 bg-ivoire-200/60 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cuivre">Modèles</p>
                <h2 className="mt-3 font-display text-4xl leading-tight text-encre sm:text-5xl">Trois sites d&apos;exemple, prêts à adapter.</h2>
              </div>
              <p className="max-w-sm text-encre/60">Cliquez pour ouvrir chaque exemple en grand, sur ordinateur ou sur téléphone.</p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {examples.map((e) => (
                <ExampleCard key={e.id} template={e.id} content={e.content} label={`${e.label} · modèle ${e.name}`} name={e.content.businessName} />
              ))}
            </div>
          </div>
        </section>

        {/* Engagements */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-3">
            {[
              ["Vous gardez la main", "Aucun message n'est envoyé à votre place : Devanto prépare le texte et le lien, vous choisissez quand et comment les transmettre."],
              ["Des démos discrètes", "Les aperçus partagés ne sont pas indexés par les moteurs de recherche et portent la mention « démonstration »."],
              ["Des données sourcées", "Chaque commerce affiche sa source. En démo, tout est fictif ; en mode réel, seul un fournisseur autorisé est interrogé."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[24px] border border-encre/10 bg-white p-7">
                <h3 className="font-display text-xl text-encre">{t}</h3>
                <p className="mt-2 leading-relaxed text-encre/65">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-5 pb-20 sm:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-encre px-8 py-16 text-center text-ivoire sm:py-20">
            <img src="/photos/coiffure-barbier.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-4xl leading-tight sm:text-5xl">Votre première démo est à dix minutes d&apos;ici.</h2>
              <a href="/demo" className={`${btn.copper} mt-8 px-7 py-3.5 text-base`}>Essayer avec des données de démo</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-encre/10 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-encre/50 sm:flex-row sm:px-8">
          <Logo />
          <p>Photos : Unsplash (licence libre) · Données de démo fictives</p>
        </div>
      </footer>
    </div>
  );
}
