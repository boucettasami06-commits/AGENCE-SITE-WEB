"use client";

import { useState, type FormEvent } from "react";
import { useSiteLive } from "@/components/site/SiteLive";
import type { BookingMode } from "@/lib/types";

interface Props {
  mode: BookingMode;
  /** Prestations proposées dans les listes (nom et prix). */
  options: { name: string; price: string }[];
  /** Commerce fictif : la démonstration n'envoie rien et le dit. */
  demo: boolean;
  business: string;
  phone: string;
  email: string;
  submitLabel: string;
  /** Formulaire posé sur un fond sombre. */
  dark?: boolean;
}

const TIMES_TABLE = ["12:00", "12:30", "13:00", "13:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];
const TIMES_PICKUP = ["Dès que possible", "11:30", "12:00", "12:30", "13:00", "18:30", "19:00", "19:30", "20:00", "20:30"];
const euros = (price: string) => {
  const m = /(\d+(?:[.,]\d+)?)\s*€/.exec(price);
  return m ? Number(m[1].replace(",", ".")) : null;
};

/**
 * Action commerciale d'un site : réserver, prendre rendez-vous, demander un devis, commander…
 * Aucune demande n'est envoyée par le site : en démonstration, on l'explique ; pour un vrai commerce,
 * la demande s'ouvre dans la messagerie du visiteur (ou l'invite à appeler), prête à partir.
 */
export function Booking({ mode, options, demo, business, phone, email, submitLabel, dark = false }: Props) {
  const [done, setDone] = useState<null | { summary: string[]; sent?: boolean }>(null);
  const [busy, setBusy] = useState(false);
  // Site en ligne : la demande est enregistrée et, si l'envoi est configuré, transmise au commerçant.
  const live = useSiteLive();
  const [qty, setQty] = useState<Record<string, number>>({});
  const priced = options.filter((o) => euros(o.price) !== null).slice(0, 6);
  const total = priced.reduce((n, o) => n + (qty[o.name] ?? 0) * (euros(o.price) ?? 0), 0);

  const field = `md-field ${dark ? "md-field-dark" : ""}`;
  const label = `mb-1.5 block text-[13px] font-medium ${dark ? "text-white/70" : "text-black/60"}`;
  const text = (name: string, title: string, o: { type?: string; placeholder?: string; required?: boolean; wide?: boolean; auto?: string } = {}) => (
    <label key={name} className={o.wide ? "@xl:col-span-2" : ""}>
      <span className={label}>{title}</span>
      <input name={name} type={o.type ?? "text"} placeholder={o.placeholder} required={o.required ?? true} autoComplete={o.auto} className={field} />
    </label>
  );
  const select = (name: string, title: string, list: string[], wide = false) => (
    <label key={name} className={wide ? "@xl:col-span-2" : ""}>
      <span className={label}>{title}</span>
      <select name={name} className={field} defaultValue={list[0]}>
        {list.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
  const area = (name: string, title: string, placeholder: string) => (
    <label key={name} className="@xl:col-span-2">
      <span className={label}>{title}</span>
      <textarea name={name} rows={3} placeholder={placeholder} className={`${field} resize-none`} />
    </label>
  );
  const names = options.map((o) => o.name);
  const who = [text("nom", "Votre nom", { auto: "name" }), mode === "sejour" || mode === "contact" ? text("email", "Votre e-mail", { type: "email", auto: "email" }) : text("telephone", "Votre téléphone", { type: "tel", auto: "tel" })];

  const fields = {
    table: [text("date", "Date", { type: "date" }), select("heure", "Heure", TIMES_TABLE), select("couverts", "Couverts", ["2 personnes", "1 personne", "3 personnes", "4 personnes", "5 personnes", "6 personnes", "7 personnes et plus"], true)],
    rdv: [select("motif", "Motif", names, true), text("date", "Date souhaitée", { type: "date" }), select("moment", "Moment de la journée", ["Matin", "Midi", "Après-midi", "Fin de journée"])],
    devis: [select("projet", "Votre projet", [...names, "Autre demande"], true), text("code_postal", "Code postal", { placeholder: "69002", auto: "postal-code" }), text("delai", "Échéance", { placeholder: "Dès que possible", required: false }), area("description", "Décrivez votre besoin", "Quelques lignes suffisent : nous vous rappelons pour préciser.")],
    sejour: [text("arrivee", "Arrivée", { type: "date" }), text("depart", "Départ", { type: "date" }), select("voyageurs", "Voyageurs", ["2 voyageurs", "1 voyageur", "3 voyageurs", "4 voyageurs", "5 voyageurs", "6 voyageurs et plus"]), select("hebergement", "Formule", [...names, "Sans préférence"])],
    essai: [select("activite", "Activité", names, true), text("date", "Jour souhaité", { type: "date" }), select("moment", "Créneau", ["Matin", "Midi", "Après-midi", "Soirée"])],
    commande: [select("retrait", "Heure de retrait", TIMES_PICKUP, true)],
    estimation: [select("bien", "Type de bien", ["Appartement", "Maison", "Terrain", "Local professionnel"]), text("surface", "Surface (m²)", { type: "number", placeholder: "70" }), text("ville", "Ville du bien", { wide: true, auto: "address-level2" })],
    contact: [area("message", "Votre message", "Dites-nous en quelques mots ce que vous recherchez.")],
  }[mode];

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines: string[] = [];
    const detail: string[] = [];
    data.forEach((v, k) => {
      if (k === "site_web" || typeof v !== "string" || !v.trim()) return;
      const line = `${k.replace(/_/g, " ")} : ${v.trim()}`;
      lines.push(line);
      if (!["nom", "telephone", "email"].includes(k)) detail.push(line);
    });
    if (mode === "commande")
      for (const o of priced)
        if (qty[o.name]) {
          lines.unshift(`${qty[o.name]} × ${o.name}`);
          detail.unshift(`${qty[o.name]} × ${o.name}`);
        }
    if (!demo && live) {
      setBusy(true);
      let sent = false;
      try {
        const res = await fetch("/api/demande", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: live.slug,
            mode,
            name: String(data.get("nom") ?? ""),
            contact: String(data.get("telephone") ?? data.get("email") ?? ""),
            lines: detail.length ? detail : lines,
            site_web: String(data.get("site_web") ?? ""),
          }),
        });
        sent = res.ok && Boolean(((await res.json()) as { mailed?: boolean }).mailed);
      } catch {
        /* réseau coupé : la demande part par la messagerie du visiteur, comme avant */
      }
      setBusy(false);
      if (sent) {
        setDone({ summary: lines, sent: true });
        return;
      }
    }
    // Sans envoi par le site : la demande part de la messagerie du visiteur.
    if (!demo && email) window.location.href = `mailto:${email}?subject=${encodeURIComponent(`${submitLabel} — ${business}`)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setDone({ summary: lines });
  };

  if (done) {
    return (
      <div className={`md-form-done ${dark ? "text-white" : ""}`} role="status" data-booking-done>
        <p className="font-display text-2xl">{demo ? "C'est une démonstration" : done.sent ? "Votre demande est envoyée" : email ? "Votre demande est prête" : "Un appel suffit"}</p>
        <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-white/70" : "text-black/65"}`}>
          {demo
            ? "Aucune demande n'a été envoyée : ce commerce est fictif. Sur le site réel, elle arrive directement au commerçant."
            : done.sent
              ? `Elle a été transmise à ${business}, qui vous répondra directement.`
              : email
              ? "Votre messagerie s'ouvre avec la demande déjà rédigée : il ne reste qu'à l'envoyer."
              : `Appelez le ${phone} en donnant ces informations : nous confirmons tout de suite.`}
        </p>
        {done.summary.length > 0 && (
          <ul className={`mt-4 space-y-1 text-sm ${dark ? "text-white/60" : "text-black/55"}`}>
            {done.summary.slice(0, 8).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}
        <button type="button" onClick={() => setDone(null)} className="mt-5 text-sm font-semibold underline underline-offset-4">
          {demo ? "Refaire un essai" : done.sent ? "Envoyer une autre demande" : "Modifier la demande"}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="@container" data-booking={mode}>
      {mode === "commande" && priced.length > 0 && (
        <ul className={`mb-4 divide-y ${dark ? "divide-white/10" : "divide-black/10"}`}>
          {priced.map((o) => (
            <li key={o.name} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{o.name}</span>
              <span className={`text-sm tabular-nums ${dark ? "text-white/60" : "text-black/55"}`}>{o.price}</span>
              <span className="flex items-center gap-1">
                <button type="button" aria-label={`Retirer ${o.name}`} onClick={() => setQty((q) => ({ ...q, [o.name]: Math.max(0, (q[o.name] ?? 0) - 1) }))} className="md-step">−</button>
                <span className="w-6 text-center text-sm tabular-nums" data-qty>{qty[o.name] ?? 0}</span>
                <button type="button" aria-label={`Ajouter ${o.name}`} onClick={() => setQty((q) => ({ ...q, [o.name]: Math.min(20, (q[o.name] ?? 0) + 1) }))} className="md-step">+</button>
              </span>
            </li>
          ))}
          <li className="flex items-center justify-between py-3 text-[15px] font-semibold">
            <span>Total</span>
            <span className="tabular-nums" data-total>{total.toFixed(2).replace(".", ",")} €</span>
          </li>
        </ul>
      )}
      <div className="grid gap-3.5 @xl:grid-cols-2">
        {fields}
        {who}
      </div>
      {/* Champ invisible pour les visiteurs : seuls les robots le remplissent. */}
      <input type="text" name="site_web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <button type="submit" disabled={busy} className="md-btn md-btn-accent mt-5 w-full justify-center disabled:opacity-60">
        {busy ? "Envoi en cours…" : submitLabel}
      </button>
      <p className={`mt-3 text-xs ${dark ? "text-white/45" : "text-black/45"}`}>
        {demo ? "Démonstration : le formulaire n'envoie aucune demande." : "Vos informations servent uniquement à traiter votre demande."}
      </p>
    </form>
  );
}
