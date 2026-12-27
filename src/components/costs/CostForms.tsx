"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { costAddInvoice, costAddProvider, costDeleteInvoice, costSaveAlerts, costSaveFx, costSaveGoogle, costSaveProvider, costSaveRate, costSaveVercel, costSetInvoicePaid, costSync } from "@/app/cost-actions";
import { btn } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";

const field = "rounded-lg border border-encre/15 bg-white px-2.5 py-1.5 text-sm text-encre";
const num = `${field} w-24 text-right tabular-nums`;
const lbl = "flex flex-col gap-1 text-xs font-medium text-encre/60";

/** Enregistre puis recharge les chiffres de la page ; affiche le résultat ou l'erreur à côté du bouton. */
function useSave() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<unknown>, ok: string | ((r: unknown) => string) = "Enregistré.") =>
    start(async () => {
      setMsg(null);
      try {
        const r = await fn();
        setMsg(typeof ok === "function" ? ok(r) : ok);
        router.refresh();
      } catch (e) {
        setMsg(errorText(e));
      }
    });
  return { msg, pending, run };
}
const Note = ({ msg }: { msg: string | null }) => (msg ? <span role="status" className="text-xs text-encre/65">{msg}</span> : null);

const STATE = { ok: "relevé", non_configure: "clé non configurée", echec: "échec", manuel: "taux saisi à la main" } as const;

export function SyncButton() {
  const { msg, pending, run } = useSave();
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={btn.small}
        disabled={pending}
        data-couts-sync
        onClick={() =>
          run(costSync, (r) => {
            const x = r as Awaited<ReturnType<typeof costSync>>;
            return `Anthropic : ${STATE[x.anthropic.state]} · Vercel : ${STATE[x.vercel.state]} · Taux : ${STATE[x.fx.state]}${x.alerts ? ` · ${x.alerts} alerte${x.alerts > 1 ? "s" : ""} envoyée${x.alerts > 1 ? "s" : ""}` : ""}`;
          })
        }
      >
        {pending ? "Synchronisation…" : "Synchroniser maintenant"}
      </button>
      <Note msg={msg} />
    </span>
  );
}

export function GoogleForm({ value, keyPresent }: { value: { enabled: boolean; photos: boolean; globalMonthlyCap: number; userMonthlyCap: number; cacheDays: number }; keyPresent: boolean }) {
  const [v, setV] = useState(value);
  const { msg, pending, run } = useSave();
  return (
    <div className="space-y-3" data-couts-google>
      <label className="flex items-start gap-2 text-sm text-encre">
        <input type="checkbox" className="mt-0.5" checked={v.enabled} onChange={(e) => setV({ ...v, enabled: e.target.checked, photos: e.target.checked && v.photos })} />
        <span>
          <strong className="font-semibold">Activer les recherches Google Places (service payant)</strong>
          <span className="block text-xs text-encre/60">Tant que cette case est décochée, aucun appel ne part chez Google, même si une clé est configurée. La prospection gratuite fonctionne dans les deux cas.</span>
        </span>
      </label>
      <label className="flex items-start gap-2 text-sm text-encre">
        <input type="checkbox" className="mt-0.5" disabled={!v.enabled} checked={v.photos} onChange={(e) => setV({ ...v, photos: e.target.checked })} />
        <span>
          Photos de la fiche Google dans les sites créés
          <span className="block text-xs text-encre/60">Chaque site créé consomme une à deux recherches, puis un appel par photo affichée aux visiteurs. Décoché par défaut.</span>
        </span>
      </label>
      <div className="flex flex-wrap items-end gap-4">
        <label className={lbl}>Plafond global / mois<input className={num} type="number" min={0} value={v.globalMonthlyCap} onChange={(e) => setV({ ...v, globalMonthlyCap: Number(e.target.value) })} /></label>
        <label className={lbl}>Plafond par compte / mois<input className={num} type="number" min={0} value={v.userMonthlyCap} onChange={(e) => setV({ ...v, userMonthlyCap: Number(e.target.value) })} /></label>
        <label className={lbl}>Mémoire des numéros (jours)<input className={num} type="number" min={0} max={365} value={v.cacheDays} onChange={(e) => setV({ ...v, cacheDays: Number(e.target.value) })} /></label>
        <button type="button" className={btn.small} disabled={pending} onClick={() => run(() => costSaveGoogle(v), (r) => ((r as { keyMissing?: boolean }).keyMissing ? "Enregistré. La clé Google n'est pas configurée : aucune recherche ne partira tant qu'elle manque." : "Enregistré. Pris en compte en une minute au plus."))}>Enregistrer</button>
        <Note msg={msg} />
      </div>
      {!keyPresent && <p className="text-xs text-cuivre-800">Clé Google absente du serveur (GOOGLE_PLACES_API_KEY) : le réglage est mémorisé mais reste sans effet.</p>}
    </div>
  );
}

export function ProviderForm({ id, value, currency, removable }: { id: string; value: { monthlyCap: number | null; balance: number | null; lowBalance: number | null; note: string | null; active: boolean }; currency: string; removable: boolean }) {
  const s = (n: number | null) => (n === null ? "" : String(n).replace(".", ","));
  const [v, setV] = useState({ monthlyCap: s(value.monthlyCap), balance: s(value.balance), lowBalance: s(value.lowBalance), note: value.note ?? "", active: value.active });
  const { msg, pending, run } = useSave();
  const sign = currency === "USD" ? "$" : "€";
  return (
    <div className="flex flex-wrap items-end gap-3" data-couts-fournisseur={id}>
      <label className={lbl}>Plafond mensuel ({sign})<input className={num} inputMode="decimal" value={v.monthlyCap} onChange={(e) => setV({ ...v, monthlyCap: e.target.value })} placeholder="aucun" /></label>
      <label className={lbl}>Solde actuel ({sign})<input className={num} inputMode="decimal" value={v.balance} onChange={(e) => setV({ ...v, balance: e.target.value })} placeholder="à saisir" /></label>
      <label className={lbl}>Alerte sous ({sign})<input className={num} inputMode="decimal" value={v.lowBalance} onChange={(e) => setV({ ...v, lowBalance: e.target.value })} placeholder="aucune" /></label>
      <label className={`${lbl} min-w-48 flex-1`}>Note<input className={field} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} maxLength={400} /></label>
      {removable && <label className="flex items-center gap-1.5 pb-2 text-xs text-encre/70"><input type="checkbox" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} />suivi</label>}
      <button type="button" className={btn.small} disabled={pending} onClick={() => run(() => costSaveProvider(id, v))}>Enregistrer</button>
      <Note msg={msg} />
    </div>
  );
}

export function AddProviderForm() {
  const [v, setV] = useState({ name: "", currency: "EUR" });
  const { msg, pending, run } = useSave();
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className={lbl}>Autre service payant<input className={`${field} w-56`} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="Nom du service" maxLength={60} /></label>
      <label className={lbl}>Devise<select className={field} value={v.currency} onChange={(e) => setV({ ...v, currency: e.target.value })}><option value="EUR">€</option><option value="USD">$</option></select></label>
      <button type="button" className={btn.small} disabled={pending || v.name.trim().length < 2} onClick={() => run(async () => { await costAddProvider(v); setV({ name: "", currency: "EUR" }); }, "Service ajouté.")}>Ajouter</button>
      <Note msg={msg} />
    </div>
  );
}

export function RateRow({ provider, sku, label, unit, price, free, verified, currency }: { provider: string; sku: string; label: string; unit: string; price: number | null; free: number; verified: boolean; currency: string }) {
  const [v, setV] = useState({ price: price === null ? "" : String(price).replace(".", ","), freeMonthly: free, verified });
  const { msg, pending, run } = useSave();
  return (
    <tr className="border-t border-encre/10 align-middle" data-couts-tarif={sku}>
      <td className="py-2 pr-3 text-encre/80">{label}<span className="block text-xs text-encre/45">par {unit}</span></td>
      <td className="py-2 pr-3"><input className={num} inputMode="decimal" value={v.price} onChange={(e) => setV({ ...v, price: e.target.value })} placeholder="à saisir" aria-label={`Prix en ${currency}`} /> <span className="text-xs text-encre/50">{currency === "USD" ? "$" : "€"}</span></td>
      <td className="py-2 pr-3"><input className={num} type="number" min={0} value={v.freeMonthly} onChange={(e) => setV({ ...v, freeMonthly: Number(e.target.value) })} aria-label="Unités gratuites par mois" /></td>
      <td className="py-2 pr-3"><label className="flex items-center gap-1.5 text-xs text-encre/70"><input type="checkbox" checked={v.verified} onChange={(e) => setV({ ...v, verified: e.target.checked })} />vérifié par moi</label></td>
      <td className="py-2"><button type="button" className={btn.small} disabled={pending} onClick={() => run(() => costSaveRate(provider, sku, v))}>Enregistrer</button> <Note msg={msg} /></td>
    </tr>
  );
}

export function InvoiceForm({ providers, today }: { providers: { id: string; name: string; currency: string }[]; today: string }) {
  const empty = { providerId: providers[0]?.id ?? "", label: "", periodStart: `${today.slice(0, 7)}-01`, periodEnd: today, amount: "", currency: providers[0]?.currency ?? "EUR", status: "payee", dueDate: "", paidAt: today, reference: "" };
  const [v, setV] = useState(empty);
  const { msg, pending, run } = useSave();
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  return (
    <div className="flex flex-wrap items-end gap-3" data-couts-facture>
      <label className={lbl}>Fournisseur<select className={field} value={v.providerId} onChange={(e) => setV({ ...v, providerId: e.target.value, currency: providers.find((p) => p.id === e.target.value)?.currency ?? v.currency })}>{providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label className={lbl}>Montant<input className={num} inputMode="decimal" value={v.amount} onChange={set("amount")} placeholder="0,00" /></label>
      <label className={lbl}>Devise<select className={field} value={v.currency} onChange={set("currency")}><option value="EUR">€</option><option value="USD">$</option></select></label>
      <label className={lbl}>Période du<input className={field} type="date" value={v.periodStart} onChange={set("periodStart")} /></label>
      <label className={lbl}>au<input className={field} type="date" value={v.periodEnd} onChange={set("periodEnd")} /></label>
      <label className={lbl}>État<select className={field} value={v.status} onChange={set("status")}><option value="payee">payée</option><option value="a_payer">à payer</option></select></label>
      {v.status === "a_payer" ? (
        <label className={lbl}>Échéance<input className={field} type="date" value={v.dueDate} onChange={set("dueDate")} /></label>
      ) : (
        <label className={lbl}>Payée le<input className={field} type="date" value={v.paidAt} onChange={set("paidAt")} /></label>
      )}
      <label className={lbl}>N° de facture<input className={`${field} w-36`} value={v.reference} onChange={set("reference")} maxLength={80} /></label>
      <label className={`${lbl} min-w-40 flex-1`}>Libellé<input className={field} value={v.label} onChange={set("label")} maxLength={120} placeholder="Abonnement, consommation…" /></label>
      <button type="button" className={btn.small} disabled={pending || !v.amount.trim() || !v.providerId} onClick={() => run(async () => { await costAddInvoice(v); setV({ ...empty, providerId: v.providerId, currency: v.currency }); }, "Facture enregistrée.")}>Ajouter la facture</button>
      <Note msg={msg} />
    </div>
  );
}

export function InvoiceActions({ id, paid, manual }: { id: string; paid: boolean; manual: boolean }) {
  const { msg, pending, run } = useSave();
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <button type="button" className={btn.small} disabled={pending} onClick={() => run(() => costSetInvoicePaid(id, !paid), paid ? "Remise à payer." : "Marquée payée.")}>{paid ? "Remettre à payer" : "Marquer payée"}</button>
      {manual && <button type="button" className={btn.small} disabled={pending} onClick={() => { if (window.confirm("Supprimer cette facture saisie ?")) run(() => costDeleteInvoice(id), "Supprimée."); }}>Supprimer</button>}
      <Note msg={msg} />
    </span>
  );
}

export function BudgetForm({ alerts, fx, teamShare }: { alerts: { budgetPct: number; dueDays: number; monthlyBudget: number | null }; fx: { usdEur: number | null; source: string | null }; teamShare: number }) {
  const [a, setA] = useState({ budgetPct: alerts.budgetPct, dueDays: alerts.dueDays, monthlyBudget: alerts.monthlyBudget === null ? "" : String(alerts.monthlyBudget).replace(".", ",") });
  const [rate, setRate] = useState(fx.source === "manuel" && fx.usdEur ? String(fx.usdEur).replace(".", ",") : "");
  const [share, setShare] = useState(teamShare);
  const one = useSave();
  const two = useSave();
  const three = useSave();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3" data-couts-alertes>
        <label className={lbl}>Budget mensuel global (€)<input className={num} inputMode="decimal" value={a.monthlyBudget} onChange={(e) => setA({ ...a, monthlyBudget: e.target.value })} placeholder="aucun" /></label>
        <label className={lbl}>Alerter à (% du plafond)<input className={num} type="number" min={10} max={100} value={a.budgetPct} onChange={(e) => setA({ ...a, budgetPct: Number(e.target.value) })} /></label>
        <label className={lbl}>Prévenir avant échéance (jours)<input className={num} type="number" min={0} max={60} value={a.dueDays} onChange={(e) => setA({ ...a, dueDays: Number(e.target.value) })} /></label>
        <button type="button" className={btn.small} disabled={one.pending} onClick={() => one.run(() => costSaveAlerts(a))}>Enregistrer</button>
        <Note msg={one.msg} />
      </div>
      <div className="flex flex-wrap items-end gap-3" data-couts-taux>
        <label className={lbl}>Taux manuel : euros pour 1 dollar<input className={num} inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="taux BCE" /></label>
        <button type="button" className={btn.small} disabled={two.pending} onClick={() => two.run(() => costSaveFx({ usdEur: rate }), rate.trim() ? "Taux manuel enregistré." : "Retour au taux de la BCE, relevé à la prochaine synchronisation.")}>Enregistrer</button>
        <Note msg={two.msg} />
      </div>
      <div className="flex flex-wrap items-end gap-3" data-couts-vercel>
        <label className={lbl}>Part des frais d&apos;équipe Vercel attribuée à Websolt (%)<input className={num} type="number" min={0} max={100} value={share} onChange={(e) => setShare(Number(e.target.value))} /></label>
        <button type="button" className={btn.small} disabled={three.pending} onClick={() => three.run(() => costSaveVercel({ teamShare: share }), "Enregistré. Appliqué aux prochains relevés ; « Synchroniser maintenant » recalcule le mois en cours et le précédent.")}>Enregistrer</button>
        <Note msg={three.msg} />
      </div>
    </div>
  );
}
