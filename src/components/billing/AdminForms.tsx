"use client";

import { useState, useTransition } from "react";
import { adminAdjust, adminSavePack, adminSavePlan, adminClearError } from "@/app/billing-actions";
import { btn } from "@/components/ui/styles";
import type { Pack } from "@/lib/billing/engine";
import type { Plan, PlanFeatures } from "@/lib/billing/plans";
import { errorText } from "@/lib/errors";

const input = "w-24 rounded-lg border border-encre/15 bg-white px-2 py-1 text-right tabular-nums text-sm text-encre";
const euros = (c: number) => (c / 100).toFixed(2);
const cents = (v: string) => Math.round(Number(v.replace(",", ".")) * 100);

function useSave() {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<unknown>, ok = "Enregistré.") =>
    start(async () => {
      setMsg(null);
      try {
        await fn();
        setMsg(ok);
      } catch (e) {
        setMsg(errorText(e));
      }
    });
  return { msg, pending, run };
}

export function PlanForm({ plan }: { plan: Plan }) {
  const [v, setV] = useState({ price: euros(plan.priceCents), p: plan.prospectQuota, g: plan.generationQuota, rm: plan.rolloverMonths, rf: plan.rolloverCapFactor, whop: plan.whopPlanId ?? "" });
  const [f, setF] = useState<PlanFeatures>(plan.features);
  const { msg, pending, run } = useSave();
  const num = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: k === "price" || k === "whop" ? e.target.value : Number(e.target.value) });
  const styles = ["studio", "immersif", "signature"] as const;
  return (
    <div className="rounded-xl border border-encre/10 p-4" data-admin-plan={plan.id}>
      <p className="font-semibold text-encre">{plan.name}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-encre/70">
        <label>Prix TTC (€) <input className={input} value={v.price} onChange={num("price")} inputMode="decimal" /></label>
        <label>Crédits CRM/mois <input className={input} type="number" value={v.p} onChange={num("p")} /></label>
        <label>Jetons/mois <input className={input} type="number" value={v.g} onChange={num("g")} /></label>
        <label>Report (mois) <input className={input} type="number" value={v.rm} onChange={num("rm")} /></label>
        <label>Plafond (× quota) <input className={input} type="number" step="0.5" value={v.rf} onChange={num("rf")} /></label>
        <label>Produit Whop <input className={`${input} w-40 text-left`} value={v.whop} onChange={num("whop")} placeholder="plan_…" /></label>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-encre/70">
        <label>CRM <select className={input} value={f.crm} onChange={(e) => setF({ ...f, crm: e.target.value as PlanFeatures["crm"] })}><option value="basique">basique</option><option value="complet">complet</option><option value="avance">avancé</option></select></label>
        <label>Utilisateurs <input className={`${input} w-14`} type="number" min={1} max={25} value={f.users} onChange={(e) => setF({ ...f, users: Number(e.target.value) })} /></label>
        <label>Automatisations <select className={input} value={f.automations} onChange={(e) => setF({ ...f, automations: e.target.value as PlanFeatures["automations"] })}><option value="aucune">aucune</option><option value="limitees">limitées</option><option value="avancees">avancées</option></select></label>
        {([["businessPlan", "Business plan"], ["quotes", "Devis et factures"], ["team", "Équipe"], ["scripts", "Scripts commerciaux"], ["fromProspect", "Site depuis un prospect"]] as const).map(([k, label]) => (
          <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} />{label}</label>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-encre/70">
        <span>Modèles :</span>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={f.styles === null} onChange={(e) => setF({ ...f, styles: e.target.checked ? null : [...styles] })} />tous</label>
        {f.styles !== null && styles.map((s) => (
          <label key={s} className="flex items-center gap-1.5"><input type="checkbox" checked={f.styles!.includes(s)} onChange={(e) => setF({ ...f, styles: e.target.checked ? [...f.styles!, s] : f.styles!.filter((x) => x !== s) })} />{s}</label>
        ))}
        <label>Au choix <input className={`${input} w-14`} type="number" min={0} max={3} value={f.styleChoice} onChange={(e) => setF({ ...f, styleChoice: Number(e.target.value) })} /></label>
        <label className="flex items-center gap-1.5"><input type="checkbox" checked={f.sectors === null} onChange={(e) => setF({ ...f, sectors: e.target.checked ? null : ["restauration", "beaute", "alimentation", "habitat", "boutiques", "sante"] })} />tous les métiers</label>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          className={btn.small}
          disabled={pending}
          onClick={() => run(() => adminSavePlan(plan.id, { priceCents: cents(v.price), prospectQuota: v.p, generationQuota: v.g, rolloverMonths: v.rm, rolloverCapFactor: v.rf, features: f, whopPlanId: v.whop || null }))}
        >
          Enregistrer {plan.name}
        </button>
        {msg && <span className="text-xs text-encre/60">{msg}</span>}
      </div>
    </div>
  );
}

export function PackRow({ pack }: { pack: Pack & { active: boolean } }) {
  const [v, setV] = useState({ name: pack.name, q: pack.quantity, price: euros(pack.priceCents), m: pack.validityMonths, active: pack.active, whop: pack.whopPlanId ?? "" });
  const { msg, pending, run } = useSave();
  return (
    <tr className="border-t border-encre/5" data-admin-pack={pack.id}>
      <td className="py-2"><input className={`${input} w-44 text-left`} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></td>
      <td><input className={input} type="number" value={v.q} onChange={(e) => setV({ ...v, q: Number(e.target.value) })} /></td>
      <td><input className={input} value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} inputMode="decimal" /></td>
      <td><input className={`${input} w-16`} type="number" value={v.m} onChange={(e) => setV({ ...v, m: Number(e.target.value) })} /></td>
      <td className="text-center"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} aria-label="Pack proposé" /></td>
      <td><input className={`${input} w-32 text-left`} value={v.whop} onChange={(e) => setV({ ...v, whop: e.target.value })} placeholder="plan_…" /></td>
      <td className="whitespace-nowrap">
        <button type="button" className={btn.small} disabled={pending} onClick={() => run(() => adminSavePack(pack.id, { name: v.name, quantity: v.q, priceCents: cents(v.price), validityMonths: v.m, active: v.active, whopPlanId: v.whop || null }))}>OK</button>
        {msg && <span className="ml-2 text-xs text-encre/60">{msg}</span>}
      </td>
    </tr>
  );
}

export function AdjustForm() {
  const [v, setV] = useState({ ownerId: "", wallet: "prospect" as "prospect" | "generation", delta: 0, note: "" });
  const { msg, pending, run } = useSave();
  return (
    <div className="flex flex-wrap items-end gap-3 text-sm text-encre/70" data-admin-ajustement>
      <label className="flex flex-col">Identifiant du compte<input className={`${input} w-80 text-left`} value={v.ownerId} onChange={(e) => setV({ ...v, ownerId: e.target.value.trim() })} placeholder="uuid" /></label>
      <label className="flex flex-col">Portefeuille<select className={input} value={v.wallet} onChange={(e) => setV({ ...v, wallet: e.target.value as "prospect" | "generation" })}><option value="prospect">prospects</option><option value="generation">générations</option></select></label>
      <label className="flex flex-col">Crédits (+/−)<input className={input} type="number" value={v.delta} onChange={(e) => setV({ ...v, delta: Number(e.target.value) })} /></label>
      <label className="flex flex-col">Motif (obligatoire)<input className={`${input} w-64 text-left`} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} /></label>
      <button type="button" className={btn.small} disabled={pending} onClick={() => run(async () => { const r = await adminAdjust(v); return r; }, "Ajustement enregistré dans l'historique.")}>Ajuster</button>
      {msg && <span className="text-xs text-encre/60">{msg}</span>}
    </div>
  );
}

/** Bouton « Réglée » d'une ligne du journal des pannes. */
export function ClearErrorButton({ id }: { id: number }) {
  const { msg, pending, run } = useSave();
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" className={btn.small} disabled={pending} onClick={() => run(() => adminClearError(id), "Retirée.")} data-panne-reglee>Réglée</button>
      {msg && <span className="text-xs text-encre/60">{msg}</span>}
    </span>
  );
}
