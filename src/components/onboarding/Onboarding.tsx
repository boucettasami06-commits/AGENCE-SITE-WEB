"use client";

import type { ReactNode } from "react";
import { GoogleButton } from "@/components/app/GoogleButton";
import { OfferCards, recommendPlan } from "@/components/billing/OfferCards";
import type { Plan as Offer } from "@/lib/billing/plans";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { signUpOnboarding } from "@/app/actions";
import { Logo } from "@/components/ui/Logo";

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
    ["Trouver des commerces sans site", 20, "bg-violet-300"],
    ["Créer leurs démos avec Websolt", 40, "bg-amber-300"],
    ["Envoyer les démos", 30, "bg-sky-300"],
    ["Relancer les commerçants intéressés", 30, "bg-emerald-300"],
  ],
  "10": [
    ["Trouver des commerces sans site", 45, "bg-violet-300"],
    ["Créer leurs démos avec Websolt", 120, "bg-amber-300"],
    ["Envoyer les démos", 90, "bg-sky-300"],
    ["Relancer et présenter les sites", 105, "bg-emerald-300"],
  ],
  "10+": [
    ["Trouver des commerces sans site", 90, "bg-violet-300"],
    ["Créer leurs démos avec Websolt", 240, "bg-amber-300"],
    ["Envoyer les démos", 180, "bg-sky-300"],
    ["Relancer et présenter les sites", 210, "bg-emerald-300"],
  ],
};

const ALL_STEPS = ["objectif", "equipe", "experience", "fonctionnement", "freins", "presentation", "temps", "semaine", "revenu", "inscription", "plan"] as const;
const STORAGE = "dv_onboarding";

const stars = {
  backgroundImage:
    "radial-gradient(circle, rgb(255 255 255 / .8) 0.8px, transparent 1.3px), radial-gradient(circle, rgb(255 255 255 / .45) 0.7px, transparent 1.2px), radial-gradient(circle, rgb(255 255 255 / .3) 0.6px, transparent 1.1px)",
  backgroundSize: "170px 150px, 110px 190px, 70px 90px",
  backgroundPosition: "10px 20px, 60px 90px, 30px 40px",
};
const title = "text-balance text-3xl leading-[1.12] font-bold tracking-[-0.03em] [text-shadow:0_0_28px_rgb(157_188_250/0.45)] sm:text-[2.6rem]";
const next =
  "inline-flex w-full max-w-xs items-center justify-center rounded-2xl bg-ciel px-8 py-3.5 text-base font-semibold text-white shadow-[0_0_40px_-6px_rgb(61_123_240/0.9),inset_0_1px_0_rgb(255_255_255/0.35)] transition hover:bg-ciel-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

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
      className={`flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition ${
        selected
          ? "border-ciel-300 bg-ciel text-white shadow-[0_0_36px_-6px_rgb(61_123_240/0.9)]"
          : "border-white/12 bg-white/[0.04] text-white/90 hover:border-white/30 hover:bg-white/[0.08]"
      }`}
    >
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className={`mt-0.5 block text-sm ${selected ? "text-white/80" : "text-white/50"}`}>{hint}</span>}
      </span>
      <span className={`grid h-5 w-5 shrink-0 place-items-center border ${multi ? "rounded-md" : "rounded-full"} ${selected ? "border-white bg-white text-ciel" : "border-white/30"}`}>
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
    <div className="mx-auto w-full max-w-xl text-center">
      <h1 className={title} aria-live="polite">{ready ? "Votre plan personnalisé est prêt." : "On adapte Websolt à vos objectifs…"}</h1>
      <div className="mt-8 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full transition-[width] duration-500 ${ready ? "bg-emerald-400" : "bg-ciel"}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="w-14 text-right text-sm whitespace-nowrap tabular-nums text-white/60">{pct} %</span>
      </div>
      <ul className="mt-5 space-y-1 rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-left">
        {lines.map((l, i) => (
          <li key={l} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${i < done ? "text-white" : "text-white/35"}`}>
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full transition ${i < done ? "bg-emerald-400 text-[#04050c]" : "border border-white/25"}`}>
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
      {ready && children && <div className="relative left-1/2 w-[min(64rem,calc(100vw-2.5rem))] -translate-x-1/2">{children}</div>}
    </div>
  );
}

const field =
  "w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-white/35 outline-none transition focus:border-ciel-300 focus:bg-white/15";

/** Création du compte, juste après l'objectif de revenus. */
function SignUp({ prenom, equipe, revenu, prix, demoHref, onDone, onSkip }: { prenom: string; equipe: string; revenu: number; prix: number; demoHref: string; onDone: (href: string) => void; onSkip?: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  if (confirm)
    return (
      <div className="mx-auto w-full max-w-md text-center">
        <h1 className={title}>Vérifiez votre boîte e-mail</h1>
        <p className="mt-5 text-white/75">
          Votre compte est créé. Un message vient d&apos;être envoyé à <strong className="text-white">{email}</strong> : cliquez sur le lien qu&apos;il contient, puis connectez-vous.
        </p>
        <Link href="/connexion" className={`${next} mt-8`}>Se connecter</Link>
      </div>
    );
  return (
    <form
      className="mx-auto w-full max-w-md text-center"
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
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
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

export function Onboarding({ plans = [], checkout = false }: { plans?: Offer[]; checkout?: boolean }) {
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
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[#04050c] bg-[linear-gradient(rgb(4_5_12/0.6),rgb(4_5_12/0.75)),url(/galaxie/hd.webp)] bg-cover bg-center font-ui text-white">
      <div className="absolute inset-0 -z-10" style={stars} aria-hidden />
      <div className="absolute top-[-30%] left-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 rounded-full bg-ciel/15 blur-[120px]" aria-hidden />

      <header className="flex items-center gap-4 px-5 py-5 sm:px-8">
        <Logo light />
        <div className="mx-auto hidden w-full max-w-md items-center gap-1.5 sm:flex" aria-hidden>
          {STEPS.map((s, k) => (
            <span key={s} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${k <= i ? "bg-ciel-400" : "bg-white/12"}`} />
          ))}
        </div>
        <span className="ml-auto shrink-0 text-sm tabular-nums text-white/50 sm:ml-0">
          {i + 1}/{STEPS.length}
        </span>
        {i < STEPS.indexOf("inscription") && (
          <button type="button" onClick={() => setI(STEPS.indexOf("inscription"))} className="shrink-0 rounded-full border border-white/15 px-4 py-1.5 text-sm font-medium text-white/70 transition hover:border-white/40 hover:text-white">
            Passer
          </button>
        )}
      </header>

      <main className="flex flex-1 items-center px-5 py-8 sm:px-8">
        <div key={step} className="animate-fade-up mx-auto w-full max-w-2xl">
          {step === "objectif" && (
            <div className="text-center">
              <h1 className={title}>Quel est votre objectif avec Websolt ?</h1>
              <p className="mt-3 text-white/55">On adapte votre espace en fonction de votre réponse.</p>
              <div role="radiogroup" className="mx-auto mt-8 max-w-lg space-y-3">
                {OBJECTIFS.map(([v, l]) => <Option key={v} label={l} selected={a.objectif === v} onClick={() => pick("objectif", v)} />)}
              </div>
            </div>
          )}

          {step === "equipe" && (
            <div className="text-center">
              <h1 className={title}>Vous prospectez seul ou à plusieurs ?</h1>
              <p className="mt-3 text-white/55">En équipe, chaque prospecteur a son espace à son nom et ses propres prospects à appeler.</p>
              <div role="radiogroup" className="mx-auto mt-8 max-w-lg space-y-3">
                <Option label="Je suis seul" hint="Un seul espace, le vôtre" selected={a.equipe === "seul"} onClick={() => { setA((s) => ({ ...s, equipe: "seul" })); setTimeout(() => go(1), 260); }} />
                <Option label="Nous sommes plusieurs" hint="Un espace par prospecteur, un suivi commun" selected={a.equipe === "equipe"} onClick={() => setA((s) => ({ ...s, equipe: "equipe" }))} />
              </div>
              {a.equipe === "equipe" && (
                <div className="animate-fade-up mx-auto mt-6 grid max-w-lg gap-3 text-left sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-white/70">Votre prénom</span>
                    <input
                      value={a.prenom} maxLength={40} autoComplete="given-name" placeholder="Sami"
                      onChange={(e) => setA((s) => ({ ...s, prenom: e.target.value }))}
                      className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 outline-none placeholder:text-white/30 focus:border-ciel-300"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-white/70">Nom de l&apos;équipe (facultatif)</span>
                    <input
                      value={a.nomEquipe} maxLength={60} placeholder="Agence Dupont"
                      onChange={(e) => setA((s) => ({ ...s, nomEquipe: e.target.value }))}
                      className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 outline-none placeholder:text-white/30 focus:border-ciel-300"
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
            <div className="text-center">
              <h1 className={title}>Avez-vous déjà vendu un site internet ?</h1>
              <p className="mt-3 text-white/55">Pas besoin d&apos;avoir de l&apos;expérience pour se lancer.</p>
              <div role="radiogroup" className="mx-auto mt-8 max-w-lg space-y-3">
                {EXPERIENCES.map(([v, l]) => <Option key={v} label={l} selected={a.experience === v} onClick={() => pick("experience", v)} />)}
              </div>
            </div>
          )}

          {step === "fonctionnement" && (
            <div className="text-center">
              <h1 className={title}>Voici comment ça fonctionne.</h1>
              <p className="mt-3 text-white/55">Vous choisissez le commerce, Websolt prépare son site.</p>
              <ol className="mt-8 grid gap-3 text-left sm:grid-cols-3">
                {[
                  ["Trouver", "Repérez autour de vous les commerces pour qui aucun site n'a été détecté."],
                  ["Créer", "Un site unique est composé pour chaque commerce : nom, adresse et téléphone sont déjà remplis."],
                  ["Partager", "Publiez la démo et envoyez vous-même le lien au commerçant."],
                ].map(([t, d], k) => (
                  <li key={t} className="rounded-2xl border border-white/12 bg-white/[0.04] p-5">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-ciel text-sm font-bold shadow-[0_0_24px_-4px_rgb(61_123_240/0.9)]">{k + 1}</span>
                    <p className="mt-4 text-lg font-bold">{t}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/60">{d}</p>
                  </li>
                ))}
              </ol>
              <button type="button" onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
            </div>
          )}

          {step === "freins" && (
            <div className="text-center">
              <h1 className={title}>Qu&apos;est-ce qui vous empêche de vous lancer aujourd&apos;hui ?</h1>
              <p className="mt-3 text-white/55">Vous pouvez en choisir plusieurs.</p>
              <div className="mx-auto mt-8 max-w-lg space-y-3">
                {FREINS.map(([v, l]) => <Option key={v} multi label={l} selected={a.freins.includes(v)} onClick={() => toggle("freins", v)} />)}
              </div>
              <button type="button" onClick={() => go(1)} className={`${next} mt-8`}>{a.freins.length ? "Continuer" : "Rien de tout ça, continuer"}</button>
            </div>
          )}

          {step === "presentation" && (
            <div className="text-center">
              <h1 className={title}>Une fois le site créé, comment aimeriez-vous le présenter ?</h1>
              <p className="mt-3 text-white/55">Vous pouvez en choisir plusieurs.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {PRESENTATIONS.map(([v, l]) => <Option key={v} multi label={l} selected={a.presentation.includes(v)} onClick={() => toggle("presentation", v)} />)}
              </div>
              <button type="button" disabled={!a.presentation.length} onClick={() => go(1)} className={`${next} mt-8`}>Continuer</button>
            </div>
          )}

          {step === "temps" && (
            <div className="text-center">
              <h1 className={title}>Combien de temps avez-vous pour cette activité ?</h1>
              <p className="mt-3 text-white/55">Par semaine.</p>
              <div role="radiogroup" className="mx-auto mt-8 max-w-lg space-y-3">
                {TEMPS.map(([v, l, h]) => <Option key={v} label={l} hint={h} selected={a.temps === v} onClick={() => pick("temps", v)} />)}
              </div>
            </div>
          )}

          {step === "semaine" && (
            <div className="text-center">
              <h1 className={title}>Une activité qui tient dans votre semaine.</h1>
              <p className="mt-3 text-white/55">Une répartition indicative, adaptée au temps que vous avez.</p>
              <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-white/12 bg-white/[0.04] p-5">
                <div className="flex h-28 items-end gap-3" aria-hidden>
                  {plan.map(([l, m, c]) => (
                    <div key={l} className={`flex-1 rounded-xl ${c} shadow-[0_0_30px_-8px_currentColor]`} style={{ height: `${Math.round((m / Math.max(...plan.map((p) => p[1]))) * 100)}%` }} />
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
            <div className="text-center">
              <h1 className={title}>Combien aimeriez-vous gagner en plus chaque mois ?</h1>
              <p className="mt-8 text-6xl font-bold tracking-tight tabular-nums [text-shadow:0_0_40px_rgb(157_188_250/0.6)]">
                {a.revenu.toLocaleString("fr-FR")} €
              </p>
              <div className="mx-auto mt-8 max-w-lg">
                <input
                  type="range" min={200} max={10000} step={100} value={a.revenu}
                  onChange={(e) => setA((s) => ({ ...s, revenu: Number(e.target.value) }))}
                  aria-label="Objectif mensuel en euros"
                  className="w-full accent-ciel-400"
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
                    className="w-20 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-center font-semibold text-white outline-none focus:border-ciel-300"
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
                  <h2 className="text-center text-2xl font-semibold text-white">Choisissez votre offre</h2>
                  <p className="mx-auto mt-2 mb-8 max-w-xl text-center text-sm text-white/60">
                    Pour {sites} vente{sites > 1 ? "s" : ""} par mois, comptez environ {sites * 5} démonstrations de sites : l&apos;offre conseillée en tient compte. Simple ordre de grandeur, pas une promesse de résultat.
                  </p>
                  <OfferCards plans={plans} ready={checkout} recommended={recommendPlan(plans, sites)} />
                  <p className="mt-5 text-center text-xs text-white/50">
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

      <footer className="px-5 pb-6 sm:px-8">
        {step === "plan" && accountHref ? null : i > 0 ? (
          <button type="button" onClick={() => go(-1)} className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/75 transition hover:border-white/40 hover:text-white">
            ← Retour
          </button>
        ) : (
          <Link href="/" className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/75 transition hover:border-white/40 hover:text-white">
            ← Accueil
          </Link>
        )}
      </footer>
    </div>
  );
}
