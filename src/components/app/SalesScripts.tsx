"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { btn, input, label } from "@/components/ui/styles";
import { fillVars, type CallScript } from "@/lib/script-vars";
import type * as Methods from "@/lib/sales-methods";

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function Copy({ text }: { text: string }) {
  const [state, setState] = useState<"" | "ok" | "non">("");
  return (
    <button type="button" className={`${btn.small} shrink-0`} onClick={() => navigator.clipboard.writeText(text).then(() => setState("ok"), () => setState("non")).then(() => setTimeout(() => setState(""), 1800))}>
      {state === "ok" ? "Copié ✓" : state === "non" ? "Copie refusée" : "Copier"}
    </button>
  );
}

const TABS = [["script", "Script d'appel"], ["situations", "Messages et situations"], ["objections", "Objections"], ["methodes", "Méthodes"]] as const;

/** Scripts et méthodes : on choisit un domaine, on personnalise, on copie. Rien n'est envoyé ni enregistré. */
/** Textes envoyés par le serveur, une fois le droit vérifié. */
export type SalesTexts = Pick<typeof Methods, "METHODS" | "OBJECTIONS" | "SITUATIONS" | "TIMING"> & { DEFAULT_SCRIPTS: CallScript[] };

export function SalesScripts({ caller, texts: { DEFAULT_SCRIPTS, METHODS, OBJECTIONS, SITUATIONS, TIMING } }: { caller: string; texts: SalesTexts }) {
  const [family, setFamily] = useState(DEFAULT_SCRIPTS[0].famille);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("script");
  const [vars, setVars] = useState({ appelant: caller, nom: "", contact: "", ville: "", prix: "" });
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const s = DEFAULT_SCRIPTS.find((x) => x.famille === family) ?? DEFAULT_SCRIPTS[0];
  const fill = (t: string) => fillVars(t, vars);
  const wanted = fold(query.trim());
  const objections = useMemo(() => OBJECTIONS.filter((o) => !wanted || fold(`${o.objection} ${o.hidden} ${o.answer}`).includes(wanted)), [wanted, OBJECTIONS]);
  const pill = (on: boolean) => `shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${on ? "bg-cuivre text-white" : "text-encre/80 ring-1 ring-encre/20 hover:bg-encre/10"}`;
  const title = "font-semibold text-encre";
  const list = (items: string[], ordered = false) => <ul className={`mt-2 space-y-2 pl-5 text-encre/85 ${ordered ? "list-decimal" : "list-disc"}`}>{items.map((t) => <li key={t}>{fill(t)}</li>)}</ul>;

  return (
    <div className="space-y-6" data-scripts>
      <section>
        <h2 className="mb-2.5 text-sm font-semibold text-encre/70">Domaine du commerce</h2>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_SCRIPTS.map((x) => <button key={x.famille} type="button" aria-pressed={x.famille === family} className={pill(x.famille === family)} onClick={() => setFamily(x.famille)} data-domaine={x.famille}>{x.famille}</button>)}
        </div>
      </section>

      <section className="rounded-2xl border border-encre/10 bg-white p-4 sm:p-5">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 text-left font-semibold text-encre">
          Personnaliser les textes <span className="text-sm font-normal text-encre/60">{open ? "Fermer" : "Prénom, commerce, ville, prix"}</span>
        </button>
        {open && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {([["appelant", "Votre prénom", "Léa"], ["contact", "Prénom du gérant", "Karim"], ["nom", "Nom du commerce", "Atelier Nord"], ["ville", "Ville", "Vevey"], ["prix", "Votre prix", "900 €"]] as const).map(([k, l, ex]) => (
              <label key={k} className="block"><span className={label}>{l}</span><input className={input} value={vars[k]} maxLength={60} placeholder={ex} onChange={(e) => setVars({ ...vars, [k]: e.target.value })} data-variable={k} /></label>
            ))}
          </div>
        )}
      </section>

      <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Type de contenu">
        {TABS.map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${tab === id ? "bg-encre text-ivoire" : "text-encre/75 hover:bg-encre/10"}`} onClick={() => setTab(id)} data-onglet={id}>{l}</button>)}
      </div>

      {tab === "script" && (
        <article className="space-y-6 rounded-2xl border border-encre/10 bg-white p-5 sm:p-7" data-script-domaine={s.famille}>
          <div>
            <h2 className="font-display text-2xl text-encre">{s.famille}</h2>
            {s.categories.length > 0 && <p className="mt-1 text-sm text-encre/60">{s.categories.join(", ")}</p>}
            <p className="mt-3 text-encre/80"><strong className="text-encre">Quand appeler :</strong> {TIMING[s.famille]}</p>
          </div>
          <section><div className="flex items-start justify-between gap-3"><h3 className={title}>1. L&apos;accroche</h3><Copy text={fill(s.accroche)} /></div><p className="mt-2 rounded-xl bg-cuivre/15 px-4 py-3 text-lg text-encre" data-accroche>{fill(s.accroche)}</p></section>
          <section><h3 className={title}>2. Les questions à poser</h3>{list(s.questions)}</section>
          <section><h3 className={title}>3. Ce qu&apos;il vit peut-être</h3><p className="mt-1 text-sm text-encre/60">Des hypothèses à lui faire confirmer, jamais des affirmations.</p>{list(s.problemes)}</section>
          <section><h3 className={title}>4. Vos arguments</h3>{list(s.arguments)}</section>
          <section>
            <h3 className={title}>5. Ses objections</h3>
            <div className="mt-2 space-y-2">
              {s.objections.map((o) => <details key={o.objection} className="rounded-xl border border-encre/10 px-4 py-3"><summary className="cursor-pointer font-semibold text-encre">{o.objection}</summary><p className="mt-2 text-encre/85">{fill(o.reponse)}</p></details>)}
            </div>
          </section>
          <section><h3 className={title}>6. La proposition</h3><p className="mt-2 text-encre/85">{fill(s.proposition)}</p></section>
          <section><div className="flex items-start justify-between gap-3"><h3 className={title}>7. La conclusion</h3><Copy text={fill(s.conclusion)} /></div><p className="mt-2 rounded-xl bg-cuivre/15 px-4 py-3 text-lg text-encre">{fill(s.conclusion)}</p></section>
          <Link href="/app/appels" className={btn.copper}>Démarrer mes appels</Link>
        </article>
      )}

      {tab === "situations" && (
        <div className="space-y-8">
          {SITUATIONS.map((g) => (
            <section key={g.id}>
              <h2 className="mb-3 text-xl font-semibold text-encre">{g.label}</h2>
              <ul className="grid gap-3 lg:grid-cols-2">
                {g.items.map((x) => (
                  <li key={x.title} className="rounded-2xl border border-encre/10 bg-white p-5">
                    <div className="flex items-start justify-between gap-3"><div><h3 className={title}>{x.title}</h3><p className="text-sm text-encre/60">{x.when}</p></div><Copy text={fill(x.text)} /></div>
                    <p className="mt-3 whitespace-pre-line text-encre/90">{fill(x.text)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {tab === "objections" && (
        <div className="space-y-4">
          <input type="search" className={input} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Chercher une objection : prix, temps, Instagram…" aria-label="Chercher une objection" data-chercher-objection />
          <ul className="grid gap-3 lg:grid-cols-2">
            {objections.map((o) => (
              <li key={o.objection} className="rounded-2xl border border-encre/10 bg-white p-5" data-objection>
                <h2 className="text-lg font-semibold text-encre">« {o.objection.replace(/\.$/, "")} »</h2>
                <dl className="mt-3 space-y-2.5 text-encre/85">
                  <div><dt className="text-sm font-semibold text-encre">Ce que cela cache</dt><dd>{o.hidden}</dd></div>
                  <div><dt className="text-sm font-semibold text-encre">À demander</dt><dd className="mt-1 rounded-xl bg-cuivre/15 px-3 py-2 text-encre">{o.ask}</dd></div>
                  <div><dt className="text-sm font-semibold text-encre">À répondre</dt><dd>{o.answer}</dd></div>
                  <div><dt className="text-sm font-semibold text-encre">À éviter</dt><dd>{o.avoid}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
          {!objections.length && <p className="text-encre/70">Aucune objection trouvée. Essayez un seul mot.</p>}
        </div>
      )}

      {tab === "methodes" && (
        <div className="space-y-5">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {METHODS.map((m) => (
              <li key={m.title} className="rounded-2xl border border-encre/10 bg-white p-5"><h2 className="text-lg font-semibold text-encre">{m.title}</h2><p className="text-sm text-encre/60">{m.about}</p><ol className="mt-3 list-decimal space-y-1.5 pl-5 text-encre/85">{m.steps.map((x) => <li key={x}>{x}</li>)}</ol></li>
            ))}
          </ul>
          <p className="text-encre/75">Pour les travailler pas à pas : <Link href="/app/formation" className="font-semibold text-cuivre-800 underline underline-offset-4">la formation</Link> et ses <Link href="/app/formation?vue=situations" className="font-semibold text-cuivre-800 underline underline-offset-4">mises en situation</Link>.</p>
        </div>
      )}
    </div>
  );
}
