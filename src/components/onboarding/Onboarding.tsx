"use client";

import type { ReactNode } from "react";
import { GoogleButton } from "@/components/app/GoogleButton";
import { OfferCards } from "@/components/billing/OfferCards";
import type { Promo } from "@/lib/billing/promo";
import type { Plan as Offer } from "@/lib/billing/plans";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { signUpOnboarding } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";
import { BackButton, BackStep } from "@/components/ui/BackButton";

type Answers = {
  objectif: string;
  equipe: string;
  prenom: string;
  nomEquipe: string;
  experience: string;
  freins: string[];
  presentation: string[];
  temps: string;
  revenu: number;
  prix: number;
};

const OBJECTIFS = [
  ["revenus", "Générer des revenus en vendant des sites web"],
  ["entreprise", "Créer un site pour mon entreprise"],
  ["clients", "Créer des sites pour mes clients"],
];
const EXPERIENCES = [
  ["zero", "Non, je pars complètement de zéro"],
  ["cree", "J'ai déjà créé des sites, mais jamais vendu"],
  ["vendu", "Oui, j'ai déjà vendu des sites"],
];
const FREINS = [
  ["trouver", "Je ne sais pas comment trouver des clients"],
  ["creer", "Je ne sais pas créer de sites web"],
  ["convaincre", "Je ne sais pas comment convaincre les clients"],
  ["telephone", "Je ne suis pas à l'aise au téléphone"],
  ["prix", "Je ne sais pas à quel prix vendre mes sites"],
];
const PRESENTATIONS = [
  ["email", "Par e-mail, tranquillement"],
  ["telephone", "Par téléphone, je suis à l'aise pour parler"],
  ["visite", "Directement chez les commerçants"],
  ["guide", "Je ne sais pas, j'ai besoin d'être guidé"],
];
const TEMPS = [
  ["3", "Moins de 3 heures", "Quelques créneaux dans la semaine"],
  ["10", "Entre 3 et 10 heures", "Une ou deux soirées et un bout de week-end"],
  ["10+", "Plus de 10 heures", "Je veux en faire une vraie activité"],
];
/** Répartition indicative d'une semaine, en minutes, selon le temps disponible. */
const PLANS: Record<string, [string, number, string][]> = {
  "3": [
    ["Trouver des commerces sans site", 20, "bg-cuivre-300"],
    ["Créer leurs démos avec Websolt", 40, "bg-cuivre"],
    ["Envoyer les démos", 30, "bg-cuivre-800"],
    ["Relancer les commerçants intéressés", 30, "bg-encre"],
  ],
  "10": [
    ["Trouver des commerces sans site", 45, "bg-cuivre-300"],
    ["Créer leurs démos avec Websolt", 120, "bg-cuivre"],
    ["Envoyer les démos", 90, "bg-cuivre-800"],
    ["Relancer et présenter les sites", 105, "bg-encre"],
  ],
  "10+": [
    ["Trouver des commerces sans site", 90, "bg-cuivre-300"],
    ["Créer leurs démos avec Websolt", 240, "bg-cuivre"],
    ["Envoyer les démos", 180, "bg-cuivre-800"],
    ["Relancer et présenter les sites", 210, "bg-encre"],
  ],
};

const ALL_STEPS = ["objectif", "equipe", "experience", "fonctionnement", "freins", "presentation", "temps", "semaine", "revenu", "inscription", "plan"] as const;
const STORAGE = "dv_onboarding";

const title = "text-balance";
const next =
  "inline-flex w-full max-w-xs items-center justify-center bg-ciel px-8 py-4 text-lg font-semibold text-[#fff] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40";

function fmtMin(m: number) {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? `${h} h${r ? ` ${String(r).padStart(2, "0")}` : ""}` : `${r} min`;
}

function Option({ label, hint, selected, multi, onClick }: { label: string; hint?: string; selected: boolean; multi?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-4 border-b px-4 py-4 text-left text-lg tracking-[-0.015em] transition-colors ${
        selected
          ? "border-ciel bg-ciel text-[#fff]"
          : "border-white/20 text-white hover:border-white hover:bg-white/[0.05]"
      }`}
    >
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className={`mt-0.5 block text-sm ${selected ? "text-[#fff]" : "text-white/70"}`}>{hint}</span>}
      </span>
      <span className={`grid h-5 w-5 shrink-0 place-items-center border ${multi ? "rounded-md" : "rounded-full"} ${selected ? "border-[#fff] bg-[#fff] text-ciel" : "border-white/50"}`}>
        {selected && (
          <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m2.5 6.2 2.4 2.4 4.6-5" />
          </svg>
        )}
      </span>
    </button>
  );
}

/** Dernière étape : la liste se coche progressivement, puis le plan s'affiche. */
function Plan({ lines, href, account, children }: { lines: string[]; href: string; account: boolean; children?: ReactNode }) {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDone((d) => (d >= lines.length ? d : d + 1)), 650);
    return () => clearInterval(t);
  }, [lines.length]);
  const ready = done >= lines.length;
  const pct = Math.round((done / lines.length) * 100);

  return (
    <div className="w-full max-w-3xl">
      <h1 className={title} aria-live="polite">{ready ? "Votre plan personnalisé est prêt." : "On adapte Websolt à vos objectifs…"}</h1>
      <div className="mt-8 flex items-center gap-3">
        <div className="h-4 flex-1 overflow-hidden bg-white/10">
          <div className={`h-full rounded-full transition-[width] duration-500 ${ready ? "bg-white" : "bg-ciel"}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="w-14 text-right text-sm whitespace-nowrap tabular-nums text-white/60">{pct} %</span>
      </div>
      <ul className="mt-6 divide-y divide-white/15 border-y border-white text-left">
        {lines.map((l, i) => (
          <li key={l} className={`flex items-center gap-3 py-3 text-lg transition ${i < done ? "text-white" : "text-white/35"}`}>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full transition ${i < done ? "bg-white text-ivoire" : "border border-white/25"}`}>
              {i < done && (
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m2.5 6.2 2.4 2.4 4.6-5" />
                </svg>
              )}
            </span>
            {l}
          </li>
        ))}
      </ul>
      <div className={`mt-8 transition duration-500 ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <a href={href} className={next} tabIndex={ready ? 0 : -1}>
          {account ? "Ouvrir mon espace" : "Ouvrir mon espace de démo"}
        </a>
        <p className="mt-3 text-sm text-white/45">{account ? "Votre compte est créé : vos prospects et vos démos sont conservés." : "Sans inscription · commerces fictifs clairement identifiés"}</p>
      </div>
      {ready && children && <div className="w-[min(72rem,calc(100vw-2*var(--marge)))]">{children}</div>}
    </div>
  );
}

const field =
  "w-full border border-white/40 bg-ivoire px-4 py-3 text-white outline-none transition-colors hover:border-white focus:border-ciel focus:ring-1 focus:ring-ciel";

/** Création du compte, juste après l'objectif de revenus. */
function SignUp({ prenom, equipe, revenu, prix, demoHref, onDone, onSkip }: { prenom: string; equipe: string; revenu: number; prix: number; demoHref: string; onDone: (href: string) => void; onSkip?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  if (confirm)
    return (
      <div className="w-full max-w-xl">
        <h1 className={title}>Vérifiez votre boîte e-mail</h1>
        <p className="mt-5 text-white/75">
          Votre compte est créé. Un message vient d&apos;être envoyé à <strong className="text-white">{email}</strong> : cliquez sur le lien qu&apos;il contient, puis connectez-vous.
        </p>
        <Link href="/connexion" className={`${next} mt-8`}>Se connecter</Link>
      </div>
    );
  return (
    <form
      className="w-full max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          try {
            const r = await signUpOnboarding({ email, password, prenom, equipe, revenu, prix });
            if (r.error) setError(r.error);
            else if (r.confirm) setConfirm(true);
            else onDone(r.href ?? "/app");
          } catch {
            setError("L'inscription n'a pas abouti. Réessayez dans un instant.");
          }
        });
      }}
    >
      <h1 className={title}>Créez votre compte</h1>
      <p className="mt-4 text-white/70">Pour garder vos prospects, vos démos et vos devis, et retrouver votre plan personnalisé.</p>
      <GoogleButton className="mt-8" />
      <p className="mt-5 flex items-center gap-3 text-xs text-white/45 before:h-px before:flex-1 before:bg-white/15 after:h-px after:flex-1 after:bg-white/15">ou avec votre e-mail</p>
      <div className="mt-5 space-y-3 text-left">
        <div>
          <label htmlFor="ob-email" className="mb-1.5 block text-sm font-medium text-white/70">E-mail</label>
          <input id="ob-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr" className={field} />
        </div>
        <div>
          <label htmlFor="ob-password" className="mb-1.5 block text-sm font-medium text-white/70">Mot de passe</label>
          <input id="ob-password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8 caractères minimum" className={field} />
        </div>
      </div>
      {error && <p role="alert" className="mt-4 border-l-4 border-alerte pl-3 text-sm font-semibold text-alerte">{error}</p>}
      <button disabled={pending} className={`${next} mt-6 w-full disabled:opacity-60`}>{pending ? "Création du compte…" : "Créer mon compte"}</button>
      <p className="mt-5 text-sm text-white/50">
        Déjà un compte ? <Link href="/connexion" className="font-medium text-white/80 underline hover:text-white">Se connecter</Link>
        <span className="mx-2">·</span>
        {onSkip ? (
          <button type="button" onClick={onSkip} className="underline hover:text-white/80" data-sans-compte>Essayer sans compte</button>
        ) : (
          <a href={demoHref} className="underline hover:text-white/80">Essayer sans compte</a>
        )}
      </p>
    </form>
  );
}

export function Onboarding({ plans = [], checkout = false, promo = null }: { plans?: Offer[]; checkout?: boolean; promo?: Promo | null }) {
  const [accountHref, setAccountHref] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [a, setA] = useState<Answers>({
    objectif: "",
    equipe: "",
    prenom: "",
    nomEquipe: "",
    experience: "",
    freins: [],
    presentation: [],
    temps: "",
    revenu: 1000,
    prix: 800,
  });
  // La question « seul ou en équipe » ne concerne que ceux qui vendent des sites.
  const STEPS = ALL_STEPS.filter((s) => s !== "equipe" || a.objectif === "revenus" || a.objectif === "clients");
  const step = STEPS[i];
  const enEquipe = STEPS.includes("equipe") && a.equipe === "equipe" && a.prenom.trim().length > 0;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(a));
    } catch {
      /* stockage indisponible : sans conséquence */
    }
  }, [a]);

  const go = (d: number) => setI((x) => Math.min(STEPS.length - 1, Math.max(0, x + d)));
  /** Choix unique : on enregistre puis on avance tout seul. */
  const pick = (key: "objectif" | "experience" | "temps", value: string) => {
    setA((s) => ({ ...s, [key]: value }));
    setTimeout(() => go(1), 260);
  };
  const toggle = (key: "freins" | "presentation", value: string) =>
    setA((s) => ({ ...s, [key]: s[key].includes(value) ? s[key].filter((v) => v !== value) : [...s[key], value] }));

  const plan = PLANS[a.temps || "3"];
  const total = plan.reduce((n, [, m]) => n + m, 0);
  const sites = Math.max(1, Math.ceil(a.revenu / a.prix));
  const demoHref = enEquipe ? `/demo?prenom=${encodeURIComponent(a.prenom.trim())}&equipe=${encodeURIComponent(a.nomEquipe.trim())}` : "/demo";

  const planLines = [
    a.objectif === "entreprise" ? "Un parcours pour créer le site de votre entreprise" : a.objectif === "clients" ? "Un parcours pour créer les sites de vos clients" : "Un plan pour développer une nouvelle source de revenus",
    a.experience === "vendu" ? "Un parcours direct, sans les bases" : "Un parcours adapté aux débutants",
    a.freins.includes("creer") || a.experience === "zero" ? "Des modèles prêts à remplir, sans coder" : "Des modèles prêts à adapter à chaque commerce",
    `Une semaine type d'environ ${fmtMin(total)}`,
    a.presentation.includes("guide") || a.presentation.length === 0 ? "Un message de prospection prêt à envoyer" : "Un message de prospection à adapter à votre façon de présenter",
    `Un objectif personnel de ${a.revenu.toLocaleString("fr-FR")} € par mois`,
    accountHref ? "Votre espace personnel, prêt à l'emploi" : "Un espace de démo prêt à explorer",
    ...(enEquipe ? ["Un espace à son nom pour chaque prospecteur de l'équipe"] : []),
  ];

  return (
    <div className="ws-d ws-inverse flex min-h-dvh flex-col overflow-x-clip bg-ivoire font-ui text-white">

      <header className="flex min-h-14 items-center gap-3 border-b border-white px-[var(--marge)] py-2 sm:gap-6">
        {/* Flèche de retour : l'étape précédente, réponses conservées ; à la première étape, la page d'accueil. */}
        {step === "plan" && accountHref ? null : i > 0 ? (
          <BackStep onBack={() => go(-1)} tone="sombre" hideLabel />
        ) : (
          <BackButton href="/" history={false} label="Accueil" tone="sombre" hideLabel />
        )}
        <Logo className="h-6 sm:h-7" />
        <div className="mx-auto hidden w-full max-w-md items-center gap-1.5 sm:flex" aria-hidden>
          {STEPS.map((s, k) => (
            <span key={s} className={`h-2 flex-1 transition-colors duration-300 ${k <= i ? "bg-ciel" : "bg-white/12"}`} />
          ))}
        </div>
        <span className="ml-auto hidden shrink-0 text-sm tabular-nums text-white/50 min-[360px]:inline sm:ml-0">
          {i + 1}/{STEPS.length}
        </span>
        {i < STEPS.indexOf("inscription") && (
          <button type="button" onClick={() => setI(STEPS.indexOf("inscription"))} className="ml-auto shrink-0 border border-white px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ivoire min-[360px]:ml-0 sm:px-4">
            Passer
          </button>
        )}
      </header>

      <main className="flex flex-1 items-start px-[var(--marge)] py-10 sm:py-16">
        <div key={step} className="animate-fade-up w-full max-w-5xl">
          {step === "objectif" && (
            <div>
              <h1 className={title}>Quel est votre objectif avec Websolt ?</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">On adapte votre espace en fonction de votre réponse.</p>
              <div role="radiogroup" className="mt-10 max-w-3xl border-t border-white">
                {OBJECTIFS.map(([v, l]) => <Option key={v} label={l} selected={a.objectif === v} onClick={() => pick("objectif", v)} />)}
              </div>
            </div>
          )}

          {step === "equipe" && (
            <div>
              <h1 className={title}>Vous prospectez seul ou à plusieurs ?</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">En équipe, chaque prospecteur a son espace à son nom et ses propres prospects à appeler.</p>
              <div role="radiogroup" className="mt-10 max-w-3xl border-t border-white">
                <Option label="Je suis seul" hint="Un seul espace, le vôtre" selected={a.equipe === "seul"} onClick={() => { setA((s) => ({ ...s, equipe: "seul" })); setTimeout(() => go(1), 260); }} />
                <Option label="Nous sommes plusieurs" hint="Un espace par prospecteur, un suivi commun" selected={a.equipe === "equipe"} onClick={() => setA((s) => ({ ...s, equipe: "equipe" }))} />
              </div>
              {a.equipe === "equipe" && (
                <div className="animate-fade-up mt-6 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-white/70">Votre prénom</span>
                    <input
                      value={a.prenom} maxLength={40} autoComplete="given-name" placeholder="Sami"
                      onChange={(e) => setA((s) => ({ ...s, prenom: e.target.value }))}
                      className="w-full border border-white/40 bg-ivoire px-4 py-3 outline-none hover:border-white focus:border-ciel"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-white/70">Nom de l&apos;équipe (facultatif)</span>
                    <input
                      value={a.nomEquipe} maxLength={60} placeholder="Agence Dupont"
                      onChange={(e) => setA((s) => ({ ...s, nomEquipe: e.target.value }))}
                      className="w-full border border-white/40 bg-ivoire px-4 py-3 outline-none hover:border-white focus:border-ciel"
                    />
                  </label>
                  <p className="text-sm text-white/45 sm:col-span-2">Vous inviterez vos prospecteurs par un simple lien, une fois votre espace ouvert.</p>
                </div>
              )}
              {a.equipe === "equipe" && (
                <button type="button" disabled={!a.prenom.trim()} onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
              )}
            </div>
          )}

          {step === "experience" && (
            <div>
              <h1 className={title}>Avez-vous déjà vendu un site internet ?</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">Pas besoin d&apos;avoir de l&apos;expérience pour se lancer.</p>
              <div role="radiogroup" className="mt-10 max-w-3xl border-t border-white">
                {EXPERIENCES.map(([v, l]) => <Option key={v} label={l} selected={a.experience === v} onClick={() => pick("experience", v)} />)}
              </div>
            </div>
          )}

          {step === "fonctionnement" && (
            <div>
              <h1 className={title}>Voici comment ça fonctionne.</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">Vous choisissez le commerce, Websolt prépare son site.</p>
              <ol className="mt-12 grid gap-6 text-left sm:grid-cols-3">
                {[
                  ["Trouver", "Repérez autour de vous les commerces pour qui aucun site n'a été détecté."],
                  ["Créer", "Un site unique est composé pour chaque commerce : nom, adresse et téléphone sont déjà remplis."],
                  ["Partager", "Publiez la démo et envoyez vous-même le lien au commerçant."],
                ].map(([t, d], k) => (
                  <li key={t} className="border-t border-white pt-4">
                    <span className="block text-6xl leading-none font-semibold tracking-[-0.05em] text-ciel">{k + 1}</span>
                    <p className="mt-6 text-2xl font-semibold tracking-[-0.03em]">{t}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/60">{d}</p>
                  </li>
                ))}
              </ol>
              <button type="button" onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
            </div>
          )}

          {step === "freins" && (
            <div>
              <h1 className={title}>Qu&apos;est-ce qui vous empêche de vous lancer aujourd&apos;hui ?</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">Vous pouvez en choisir plusieurs.</p>
              <div className="mt-10 max-w-3xl border-t border-white">
                {FREINS.map(([v, l]) => <Option key={v} multi label={l} selected={a.freins.includes(v)} onClick={() => toggle("freins", v)} />)}
              </div>
              <button type="button" onClick={() => go(1)} className={`${next} mt-8`}>{a.freins.length ? "Continuer" : "Rien de tout ça, continuer"}</button>
            </div>
          )}

          {step === "presentation" && (
            <div>
              <h1 className={title}>Une fois le site créé, comment aimeriez-vous le présenter ?</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">Vous pouvez en choisir plusieurs.</p>
              <div className="mt-10 grid border-t border-white sm:grid-cols-2 sm:gap-x-6">
                {PRESENTATIONS.map(([v, l]) => <Option key={v} multi label={l} selected={a.presentation.includes(v)} onClick={() => toggle("presentation", v)} />)}
              </div>
              <button type="button" disabled={!a.presentation.length} onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
            </div>
          )}

          {step === "temps" && (
            <div>
              <h1 className={title}>Combien de temps avez-vous pour cette activité ?</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">Par semaine.</p>
              <div role="radiogroup" className="mt-10 max-w-3xl border-t border-white">
                {TEMPS.map(([v, l, h]) => <Option key={v} label={l} hint={h} selected={a.temps === v} onClick={() => pick("temps", v)} />)}
              </div>
            </div>
          )}

          {step === "semaine" && (
            <div>
              <h1 className={title}>Une activité qui tient dans votre semaine.</h1>
              <p className="mt-5 max-w-2xl text-xl leading-snug text-white/75">Une répartition indicative, adaptée au temps que vous avez.</p>
              <div className="mt-10 max-w-3xl border-t border-white pt-5">
                <div className="flex h-48 items-end gap-2 border-b border-white" aria-hidden>
                  {plan.map(([l, m, c]) => (
                    <div key={l} className={`flex-1 ${c}`} style={{ height: `${Math.round((m / Math.max(...plan.map((p) => p[1]))) * 100)}%` }} />
                  ))}
                </div>
                <ul className="mt-5 space-y-2.5 text-left text-sm">
                  {plan.map(([l, m, c]) => (
                    <li key={l} className="flex items-center gap-3">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${c}`} />
                      <span className="text-white/85">{l}</span>
                      <span className="ml-auto whitespace-nowrap tabular-nums text-white/55">{fmtMin(m)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-white/10 pt-4 font-semibold">Environ {fmtMin(total)} par semaine</p>
              </div>
              <button type="button" onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
            </div>
          )}

          {step === "revenu" && (
            <div>
              <h1 className={title}>Combien aimeriez-vous gagner en plus chaque mois ?</h1>
              <p className="mt-10 -ml-[0.04em] text-[clamp(4.5rem,15vw,12rem)] leading-[0.85] font-semibold tracking-[-0.06em]">
                {a.revenu.toLocaleString("fr-FR")} €
              </p>
              <div className="mt-10 max-w-3xl">
                <input
                  type="range" min={200} max={10000} step={100} value={a.revenu}
                  onChange={(e) => setA((s) => ({ ...s, revenu: Number(e.target.value) }))}
                  aria-label="Objectif mensuel en euros"
                  className="w-full"
                />
                <div className="mt-1 flex justify-between text-xs text-white/40"><span>200 €</span><span>10 000 €</span></div>
              </div>
              <p className="mt-6 text-white/75">
                soit environ <strong className="text-white">{sites} site{sites > 1 ? "s" : ""} vendu{sites > 1 ? "s" : ""}</strong> par mois, à{" "}
                <label className="inline-flex items-center gap-1">
                  <input
                    type="number" min={100} max={10000} step={50} value={a.prix}
                    onChange={(e) => setA((s) => ({ ...s, prix: Math.min(10000, Math.max(100, Number(e.target.value) || 100)) }))}
                    aria-label="Prix de vente d'un site en euros"
                    className="w-20 border-0 border-b border-white bg-ivoire px-1 py-1 text-center font-semibold text-white outline-none focus:border-ciel"
                  />
                  € le site
                </label>
              </p>
              <p className="mt-2 text-sm text-white/40">Simple calcul à partir du prix que vous indiquez : ce n&apos;est pas une promesse de revenus.</p>
              <button type="button" onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
            </div>
          )}

          {step === "inscription" && (
            <SignUp
              prenom={enEquipe ? a.prenom.trim() : ""}
              equipe={a.nomEquipe.trim()}
              revenu={a.revenu}
              prix={a.prix}
              demoHref={demoHref}
              onDone={(href) => {
                setAccountHref(href);
                go(1);
              }}
              onSkip={() => go(1)}
            />
          )}

          {step === "plan" && (
            <Plan lines={planLines} href={accountHref ?? demoHref} account={accountHref !== null}>
              {plans.some((p) => p.priceCents > 0) && (
                <section className="mt-12 text-left" data-offres-onboarding>
                  <h2 className="mb-9 text-4xl font-semibold text-white">Choisissez votre offre</h2>
                  <OfferCards plans={plans} ready={checkout} promo={promo} demoHref={demoHref} />
                  <p className="mt-5 text-xs text-white/70">
                    Prix TTC.{" "}
                    <a href="/conditions#credits" className="underline underline-offset-4 hover:text-white">Conditions d&apos;utilisation des crédits</a>
                    {!checkout && " · Les abonnements ouvrent prochainement : vous pouvez explorer l'espace de démonstration en attendant."}
                  </p>
                </section>
              )}
            </Plan>
          )}
        </div>
      </main>

    </div>
  );
}
