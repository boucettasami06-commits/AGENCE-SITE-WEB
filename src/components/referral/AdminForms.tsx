"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { adminCancelReferral, adminReferralSettings, betaReferral, betaReferralSweep } from "@/app/referral-actions";
import { btn } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import type { ReferralAdmin } from "@/lib/referral/server";

const input = "w-20 rounded-lg border border-encre/15 bg-white px-2 py-1 text-right tabular-nums text-sm text-encre";
const PLAN: Record<string, string> = { starter: "Starter", pro: "Pro", business: "Business" };

function useRun() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<unknown>, ok: string) =>
    start(async () => {
      setMsg(null);
      try {
        await fn();
        setMsg({ ok: true, text: ok });
        router.refresh();
      } catch (e) {
        setMsg({ ok: false, text: errorText(e) });
      }
    });
  return { msg, pending, run };
}

const Result = ({ msg }: { msg: { ok: boolean; text: string } | null }) =>
  msg ? <p role="status" data-parrainage-resultat={msg.ok ? "ok" : "erreur"} className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-sauge-100 text-sauge" : "bg-alerte/10 text-alerte"}`}>{msg.text}</p> : null;

/** Réglages du programme : ouverture, montants, délais, plafond. Chaque enregistrement est tracé (avant / après). */
export function ReferralSettingsForm({ settings: s }: { settings: ReferralAdmin["settings"] }) {
  const { msg, pending, run } = useRun();
  const grid = (prefix: string, plans: string[], values: ReferralAdmin["settings"]["gifts"]) => (
    <div className="space-y-1.5">
      {plans.map((p) => (
        <div key={p} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-encre/80">
          <span className="w-20 font-semibold text-encre">{PLAN[p]}</span>
          <label>Jetons <input className={input} type="number" min={0} name={`${prefix}_${p}_jetons`} defaultValue={values[p]?.generation ?? 0} /></label>
          <label>Crédits CRM <input className={input} type="number" min={0} name={`${prefix}_${p}_credits`} defaultValue={values[p]?.prospect ?? 0} /></label>
        </div>
      ))}
    </div>
  );
  return (
    <form action={(form) => run(() => adminReferralSettings(form), "Réglages enregistrés.")} className="space-y-4" data-parrainage-reglages>
      <label className="flex items-center gap-2 text-sm font-semibold text-encre"><input type="checkbox" name="enabled" defaultChecked={s.enabled} /> Programme ouvert (décoché : plus aucun nouveau parrainage ni nouvelle récompense)</label>
      <div className="grid gap-4 lg:grid-cols-2">
        <fieldset className="rounded-xl border border-encre/10 p-3"><legend className="px-1 text-xs font-semibold text-encre/60 uppercase">Cadeau de bienvenue (personne invitée)</legend>{grid("cadeau", ["starter", "pro", "business"], s.gifts)}</fieldset>
        <fieldset className="rounded-xl border border-encre/10 p-3"><legend className="px-1 text-xs font-semibold text-encre/60 uppercase">Récompense du parrain Pro / Business</legend>{grid("recompense", ["pro", "business"], s.rewards)}</fieldset>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-encre/80">
        <label>Réduction Starter (€) <input className={input} name="starter_discount" inputMode="decimal" defaultValue={s.starter_discount_cents / 100} /></label>
        <label>Réduction premier mois Pro (€) <input className={input} name="pro_discount" inputMode="decimal" defaultValue={s.pro_discount_cents / 100} /></label>
        <label>Délai de validation (jours) <input className={input} type="number" name="validation_days" defaultValue={s.validation_days} /></label>
        <label>Validité des bonus (mois) <input className={input} type="number" name="bonus_validity_months" defaultValue={s.bonus_validity_months} /></label>
        <label>Validité des réductions (mois) <input className={input} type="number" name="discount_validity_months" defaultValue={s.discount_validity_months} /></label>
        <label>Plafond par parrain et par mois <input className={input} type="number" name="monthly_cap" defaultValue={s.monthly_cap} /></label>
      </div>
      <div className="flex flex-wrap items-center gap-3"><button className={btn.copper} disabled={pending}>Enregistrer les réglages</button><Result msg={msg} /></div>
    </form>
  );
}

/** Annulation tracée : un motif est demandé, puis la base retire les bonus restants et note l'opération. */
export function CancelButton({ referral, reward, label }: { referral?: string; reward?: string; label: string }) {
  const { msg, pending, run } = useRun();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  if (!open) return <button type="button" className="text-xs font-semibold text-alerte underline" onClick={() => setOpen(true)} data-annuler>{label}</button>;
  return (
    <span className="flex flex-wrap items-center gap-2">
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motif (obligatoire)" aria-label="Motif de l'annulation" className="w-56 rounded-lg border border-encre/15 bg-white px-2 py-1 text-sm text-encre" />
      <button type="button" disabled={pending || reason.trim().length < 3} className={btn.small} onClick={() => run(() => adminCancelReferral({ referral, reward, reason }), "Annulé.")}>Confirmer</button>
      <button type="button" className="text-xs text-encre/60 underline" onClick={() => setOpen(false)}>Fermer</button>
      <Result msg={msg} />
    </span>
  );
}

/** Environnement bêta : parrainage de test entre deux comptes de test, et passage des validations. */
export function BetaReferralForm({ accounts }: { accounts: { owner: string; profile: string }[] }) {
  const { msg, pending, run } = useRun();
  const [referrer, setReferrer] = useState(accounts[0]?.owner ?? "");
  const [referred, setReferred] = useState(accounts[1]?.owner ?? "");
  const select = "rounded-lg border border-encre/15 bg-white px-2 py-1.5 text-sm text-encre";
  const options = accounts.map((a) => <option key={a.owner} value={a.owner}>{PLAN[a.profile] ?? a.profile}</option>);
  return (
    <div className="space-y-3" data-beta-parrainage>
      <div className="flex flex-wrap items-center gap-3 text-sm text-encre/80">
        <label>Parrain <select className={select} value={referrer} onChange={(e) => setReferrer(e.target.value)}>{options}</select></label>
        <label>Personne invitée <select className={select} value={referred} onChange={(e) => setReferred(e.target.value)}>{options}</select></label>
        <button type="button" className={btn.small} disabled={pending || referrer === referred} onClick={() => run(() => betaReferral(referrer, referred), "Parrainage de test créé : la personne invitée est « inscrite ». Simulez ensuite son paiement, puis avancez le temps.")}>Créer le parrainage de test</button>
        <button type="button" className={btn.small} disabled={pending} onClick={() => run(() => betaReferralSweep(referrer), "Validations passées pour le parrain.")}>Passer les validations</button>
      </div>
      <Result msg={msg} />
    </div>
  );
}
