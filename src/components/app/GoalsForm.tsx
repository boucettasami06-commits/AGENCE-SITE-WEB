"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveGoals } from "@/app/actions";
import { btn, card, input, label } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import { DEFAULT_RATES, formatMoney, GOAL_TRADE_IDEAS, goalPlan, MAX_CITIES, MAX_TRADES } from "@/lib/goals";
import type { SalesGoals } from "@/lib/types";

/** Liste d'étiquettes : on tape, puis « Ajouter » ou Entrée. */
function Tags({ id, title, values, onChange, max, placeholder, ideas, addLabel }: { id: string; title: string; values: string[]; onChange: (v: string[]) => void; max: number; placeholder: string; ideas?: string[]; addLabel: string }) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const t = raw.replace(/\s+/g, " ").trim();
    if (!t || values.length >= max || values.some((v) => v.toLowerCase() === t.toLowerCase())) return setText("");
    onChange([...values, t]);
    setText("");
  };
  const full = values.length >= max;
  return (
    <div data-tags={id}>
      <label className={label} htmlFor={id}>{title}</label>
      {values.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {values.map((v) => (
            <li key={v} className="inline-flex items-center gap-1 rounded-full bg-cuivre/15 py-1 pr-1 pl-3 text-sm font-semibold text-encre ring-1 ring-cuivre/30">
              {v}
              <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Retirer ${v}`} className="grid size-6 place-items-center rounded-full text-encre/60 hover:bg-encre/10 hover:text-encre">×</button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          list={ideas ? `${id}-idees` : undefined}
          value={text}
          disabled={full}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(text);
            }
          }}
          placeholder={full ? `${max} au maximum` : placeholder}
          className={input}
          autoComplete="off"
        />
        <button type="button" onClick={() => add(text)} disabled={full || !text.trim()} className={`${btn.small} shrink-0 px-4 py-2`}>+ {addLabel}</button>
      </div>
      {ideas && (
        <datalist id={`${id}-idees`}>
          {ideas.filter((i) => !values.includes(i)).map((i) => <option key={i} value={i} />)}
        </datalist>
      )}
    </div>
  );
}

const pctField = "w-20 rounded-lg border border-encre/15 bg-white px-2.5 py-1.5 text-right text-sm text-encre tabular-nums outline-none focus:border-cuivre";

/** Questionnaire et réglages de l'objectif commercial. */
export function GoalsForm({ initial, welcome }: { initial: SalesGoals | null; welcome: boolean }) {
  const router = useRouter();
  const [g, setG] = useState<Omit<SalesGoals, "setAt">>({
    monthly: initial?.monthly ?? 3000,
    currency: initial?.currency ?? "EUR",
    cities: initial?.cities ?? [],
    trades: initial?.trades ?? [],
    avgPrice: initial?.avgPrice ?? 900,
    daysPerWeek: initial?.daysPerWeek ?? 5,
    rates: initial?.rates ?? DEFAULT_RATES,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof g>(k: K, v: (typeof g)[K]) => setG((s) => ({ ...s, [k]: v }));
  const valid = g.monthly >= 100 && g.avgPrice >= 50 && Object.values(g.rates).every((r) => r >= 1 && r <= 100);
  const plan = valid ? goalPlan(g, g.rates) : null;
  const m = (n: number) => formatMoney(n, g.currency);

  return (
    <form
      className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          try {
            await saveGoals(g);
            router.push("/app/objectifs");
            router.refresh();
          } catch (err) {
            setError(errorText(err, "Enregistrement impossible."));
          }
        });
      }}
    >
      <div className={`${card} space-y-6 p-5 sm:p-6`}>
        {welcome && <p className="rounded-xl bg-cuivre/10 px-4 py-3 text-sm text-encre ring-1 ring-cuivre/25">Bienvenue ! Indiquez où et quoi prospecter : Websolt prépare votre plan de la semaine et les commerces à appeler en premier.</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="g-monthly">Chiffre d&apos;affaires visé par mois</label>
            <div className="flex gap-2">
              <input id="g-monthly" type="number" inputMode="numeric" min={100} step={100} value={g.monthly || ""} onChange={(e) => set("monthly", Number(e.target.value))} className={input} required />
              <div className="flex shrink-0 rounded-xl bg-encre/5 p-1 text-sm font-semibold" role="group" aria-label="Devise">
                {(["EUR", "CHF"] as const).map((c) => (
                  <button key={c} type="button" aria-pressed={g.currency === c} onClick={() => set("currency", c)} className={`rounded-lg px-3 py-1.5 ${g.currency === c ? "bg-cuivre text-white shadow-sm" : "text-encre/60"}`}>{c === "EUR" ? "€" : "CHF"}</button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className={label} htmlFor="g-price">Prix moyen d&apos;un site vendu</label>
            <input id="g-price" type="number" inputMode="numeric" min={50} step={50} value={g.avgPrice || ""} onChange={(e) => set("avgPrice", Number(e.target.value))} className={input} required />
          </div>
        </div>

        <Tags id="g-cities" title={`Villes à prospecter (${g.cities.length}/${MAX_CITIES})`} values={g.cities} onChange={(v) => set("cities", v)} max={MAX_CITIES} placeholder="Ex. Lyon, Genève, Nîmes…" addLabel="Ajouter une ville" />
        <Tags id="g-trades" title={`Métiers ciblés (${g.trades.length}/${MAX_TRADES})`} values={g.trades} onChange={(v) => set("trades", v)} max={MAX_TRADES} placeholder="Ex. Barbier, Restaurant…" ideas={GOAL_TRADE_IDEAS} addLabel="Ajouter" />

        <div>
          <span className={label}>Jours de prospection par semaine</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Jours de prospection par semaine">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <button key={d} type="button" aria-pressed={g.daysPerWeek === d} onClick={() => set("daysPerWeek", d)} className={`size-10 rounded-full text-sm font-semibold ring-1 transition ${g.daysPerWeek === d ? "bg-cuivre text-white ring-cuivre" : "text-encre/70 ring-encre/15 hover:ring-encre/40"}`}>{d}</button>
            ))}
          </div>
        </div>

        <details className="rounded-xl ring-1 ring-encre/10">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-encre">Taux de conversion (réglages avancés)</summary>
          <div className="space-y-3 px-4 pb-4 text-sm text-encre/75">
            {([
              ["contactToRdv", "Appels qui débouchent sur un rendez-vous"],
              ["rdvToQuote", "Rendez-vous qui débouchent sur un devis"],
              ["quoteToSale", "Devis acceptés"],
            ] as const).map(([k, t]) => (
              <label key={k} className="flex items-center justify-between gap-3">
                <span>{t}</span>
                <span className="flex items-center gap-1.5"><input type="number" min={1} max={100} value={g.rates[k] || ""} onChange={(e) => set("rates", { ...g.rates, [k]: Number(e.target.value) })} className={pctField} /> %</span>
              </label>
            ))}
            <p className="text-xs text-encre/55">Des moyennes de départ. Dès que vous avez assez d&apos;appels et de devis enregistrés, le plan utilise vos vrais taux.</p>
          </div>
        </details>

        <div className="flex flex-wrap items-center gap-3">
          <button disabled={pending || !valid} className={btn.copper}>{pending ? "Enregistrement…" : "Enregistrer mon objectif"}</button>
          {initial && <button type="button" onClick={() => router.push("/app/objectifs")} className={btn.ghost}>Annuler</button>}
          {error && <span role="alert" className="text-sm text-alerte">{error}</span>}
        </div>
      </div>

      <aside className={`${card} h-fit p-5 lg:sticky lg:top-20`} aria-live="polite">
        <p className="text-xs font-semibold tracking-wide text-cuivre uppercase">Estimation</p>
        {plan ? (
          <>
            <p className="mt-2 text-sm text-encre/70">Pour {m(g.monthly)} par mois à {m(g.avgPrice)} le site :</p>
            <ol className="mt-4 space-y-2.5" data-plan-preview>
              {[
                [plan.sales, `site${plan.sales > 1 ? "s" : ""} vendu${plan.sales > 1 ? "s" : ""}`],
                [plan.quotes, "devis envoyés"],
                [plan.rdv, "rendez-vous"],
                [plan.contacts, "appels passés"],
              ].map(([n, t]) => (
                <li key={t} className="flex items-baseline gap-3"><span className="w-14 text-right font-display text-2xl text-encre tabular-nums">{n}</span><span className="text-sm text-encre/70">{t} par mois</span></li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl bg-encre/5 px-3 py-2.5 text-sm text-encre">Soit environ <strong>{plan.perDay} appel{plan.perDay > 1 ? "s" : ""} par jour</strong>, {g.daysPerWeek} jour{g.daysPerWeek > 1 ? "s" : ""} par semaine.</p>
            <p className="mt-3 text-xs text-encre/50">Calcul à partir des taux indiqués : une estimation pour vous organiser, pas une garantie de résultat.</p>
          </>
        ) : (
          <p className="mt-2 text-sm text-encre/60">Indiquez un objectif et un prix pour voir le plan.</p>
        )}
      </aside>
    </form>
  );
}
