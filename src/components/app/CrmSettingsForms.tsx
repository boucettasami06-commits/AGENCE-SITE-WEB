"use client";

import { GxIcon } from "@/components/galactic/icons";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { runAutomationsNow, saveAutomations, saveCommissionRates } from "@/app/actions";
import { btn } from "@/components/ui/styles";
import { RULE_KEYS, RULES } from "@/lib/crm-auto";
import type { AutomationRule, CrmSettings } from "@/lib/types";

export function RatesForm({ people, rates, canEdit }: { people: { id: string; name: string }[]; rates: Record<string, number>; canEdit: boolean }) {
  const router = useRouter();
  const [v, setV] = useState(() => Object.fromEntries(people.map((p) => [p.id, String(rates[p.id] ?? 0)])));
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          await saveCommissionRates(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Number(x.replace(",", ".")) || 0])));
          setSaved(true);
          router.refresh();
        });
      }}
    >
      {people.map((p) => (
        <label key={p.id} className="flex items-center justify-between gap-4 text-sm">
          <span className="font-semibold text-encre">{p.name}</span>
          <span className="flex items-center gap-2">
            <input aria-label={`Taux de ${p.name}`} inputMode="decimal" disabled={!canEdit} value={v[p.id]} onChange={(e) => { setSaved(false); setV({ ...v, [p.id]: e.target.value }); }} className="w-20 rounded-xl border border-encre/15 bg-white px-3 py-2 text-right tabular-nums outline-none focus:border-cuivre disabled:opacity-60" />
            <span className="text-encre/55">%</span>
          </span>
        </label>
      ))}
      {canEdit ? <button className={btn.primary} disabled={pending}>{pending ? "Enregistrement…" : saved ? "Taux enregistrés" : "Enregistrer les taux"}</button> : <p className="text-xs text-encre/55">Seul un administrateur de l&apos;équipe modifie les taux.</p>}
    </form>
  );
}

export function AutomationsForm({ rules, canEdit, locked = {} }: { rules: CrmSettings["automations"]; canEdit: boolean; locked?: Partial<Record<AutomationRule, string>> }) {
  const router = useRouter();
  const [v, setV] = useState(rules);
  const [state, setState] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (k: AutomationRule, patch: Partial<{ on: boolean; days: number }>) => { setState(null); setV({ ...v, [k]: { ...v[k], ...patch } }); };
  return (
    <div>
      <ul className="space-y-3" data-rules>
        {RULE_KEYS.map((k) => (
          <li key={k} className="flex flex-wrap items-start gap-4 rounded-2xl border border-encre/10 bg-white p-4">
            <input type="checkbox" aria-label={`Activer : ${RULES[k].label}`} disabled={!canEdit || Boolean(locked[k])} checked={v[k].on && !locked[k]} onChange={(e) => set(k, { on: e.target.checked })} className="mt-1 size-4 accent-[#7657ff]" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-encre">{RULES[k].label}{locked[k] && <span className="ml-2 rounded-full bg-encre/8 px-2 py-0.5 text-xs font-medium text-encre/60" data-regle-verrouillee><GxIcon name="verrou" className="mr-1 inline-block h-[1.1em] w-[1.1em] align-[-0.15em]" />Offre {locked[k]}</span>}</p>
              <p className="text-sm text-encre/60">{RULES[k].detail.replace("N jours", `${v[k].days} jour${v[k].days > 1 ? "s" : ""}`)}</p>
            </div>
            {RULES[k].hasDays && (
              <label className="flex items-center gap-2 text-sm text-encre/60">
                <input type="number" min={0} max={90} disabled={!canEdit} aria-label={`Délai en jours : ${RULES[k].label}`} value={v[k].days} onChange={(e) => set(k, { days: Number(e.target.value) })} className="w-16 rounded-xl border border-encre/15 bg-white px-2 py-1.5 text-right tabular-nums outline-none focus:border-cuivre disabled:opacity-60" />
                jours
              </label>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {canEdit && (
          <button className={btn.primary} disabled={pending} onClick={() => start(async () => { await saveAutomations(v); setState("Règles enregistrées."); router.refresh(); })}>Enregistrer</button>
        )}
        <button
          className={btn.ghost}
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await runAutomationsNow();
              const n = Object.values(r).reduce((a, b) => a + b, 0);
              setState(n ? `${n} rappel${n > 1 ? "s" : ""} créé${n > 1 ? "s" : ""}.` : "Rien à signaler : aucun rappel à créer.");
              router.refresh();
            })
          }
        >
          Exécuter maintenant
        </button>
        {state && <p className="text-sm font-semibold text-sauge" role="status">{state}</p>}
      </div>
    </div>
  );
}
