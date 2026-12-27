"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { chooseReward, readNotifications, pollNotifications } from "@/app/referral-actions";
import { btn } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import { euros, shareLinks } from "@/lib/referral/view";

/** Le lien personnel, son bouton « Copier » et les partages (qui ouvrent l'application de la personne). */
export function ReferralLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const share = shareLinks(url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Navigateur sans presse-papiers : on sélectionne le champ, la personne copie elle-même.
      (document.querySelector("[data-lien-parrainage]") as HTMLInputElement | null)?.select();
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  const pill = "inline-flex items-center justify-center rounded-full border border-encre/15 px-4 py-2 text-sm font-semibold text-encre transition hover:border-encre/40";
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Mon lien de parrainage" className="min-w-0 flex-1 rounded-xl border border-encre/15 bg-encre/5 px-3.5 py-2.5 font-mono text-sm text-encre" data-lien-parrainage />
        <button type="button" onClick={copy} className={btn.copper} data-copier-lien>{copied ? "Lien copié" : "Copier mon lien"}</button>
      </div>
      <p className="sr-only" role="status">{copied ? "Lien copié dans le presse-papiers." : ""}</p>
      <div className="mt-3 flex flex-wrap gap-2" data-partages>
        <a className={pill} href={share.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className={pill} href={share.email}>E-mail</a>
        <a className={pill} href={share.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
    </div>
  );
}

/** Parrain en Starter : les deux récompenses possibles pour un parrainage validé. Le choix reste modifiable tant que la réduction n'est pas partie chez le prestataire de paiement. */
export function RewardChoice({ reward, chosen, starterCents, proCents, label }: { reward: string; chosen: "starter" | "pro" | null; starterCents: number; proCents: number; label: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const pick = (option: "starter" | "pro") =>
    start(async () => {
      setError(null);
      try {
        await chooseReward(reward, option);
      } catch (e) {
        setError(errorText(e, "Choix impossible pour le moment."));
      }
    });
  const card = (option: "starter" | "pro", title: string, text: string) => (
    <button
      type="button"
      disabled={pending}
      onClick={() => pick(option)}
      aria-pressed={chosen === option}
      className={`rounded-2xl border p-4 text-left transition disabled:opacity-60 ${chosen === option ? "border-cuivre bg-cuivre/10" : "border-encre/15 hover:border-encre/40"}`}
      data-choix={option}
    >
      <span className="block font-semibold text-encre">{title}</span>
      <span className="mt-1 block text-sm text-encre/65">{text}</span>
      <span className="mt-2 block text-xs font-semibold text-cuivre-800">{chosen === option ? "Choix actuel" : "Choisir"}</span>
    </button>
  );
  return (
    <div className="rounded-2xl border border-encre/10 p-4" data-recompense-a-choisir>
      <p className="text-sm font-semibold text-encre">Récompense pour {label}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {card("pro", `Option A · ${euros(proCents)} sur ton premier mois Pro`, "Déduits de ta première facture Pro quand tu changes d'offre.")}
        {card("starter", `Option B · ${euros(starterCents)} sur ta prochaine facture Starter`, "Déduits une seule fois, au prochain renouvellement payé.")}
      </div>
      {error && <p className="mt-2 text-sm text-alerte" role="alert">{error}</p>}
    </div>
  );
}

export interface BellNotice { id: number; title: string; body: string | null; href: string | null; at: string; read: boolean }

const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  if (m < 1440) return `il y a ${Math.round(m / 60)} h`;
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });
};

/** Cloche : centre de notifications du compte. Ouvrir la liste marque tout comme lu. */
export function NoticeBell({ unread: firstUnread, items: firstItems }: { unread: number; items: BellNotice[] }) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const [live, setLive] = useState<{ unread: number; items: BellNotice[] } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const { unread, items } = live ?? { unread: firstUnread, items: firstItems };
  const count = seen ? 0 : unread;
  // Les rappels arrivent à l'heure dite : la cloche relit ses notifications chaque minute, onglet visible et fermée.
  useEffect(() => {
    if (open) return;
    const timer = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      pollNotifications()
        .then((n) => {
          setLive(n as { unread: number; items: BellNotice[] });
          if (n.unread > 0) setSeen(false);
        })
        .catch(() => {});
    }, 60_000);
    return () => clearInterval(timer);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const toggle = () => {
    setOpen((v) => !v);
    if (!open && unread > 0 && !seen) {
      setSeen(true);
      void readNotifications().catch(() => {});
    }
  };
  return (
    <div ref={box} className="relative mr-auto" data-cloche>
      <button type="button" onClick={toggle} aria-haspopup="true" aria-expanded={open} aria-label={count ? `Notifications : ${count} non lue${count > 1 ? "s" : ""}` : "Notifications"} className="relative grid h-10 w-10 place-items-center rounded-full text-white ring-1 ring-white/20 transition hover:bg-white/10">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7Z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
        {count > 0 && <span className="absolute -top-0.5 -right-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-[#e0527a] px-1 text-[0.65rem] font-bold text-white" data-cloche-nombre>{count > 9 ? "9+" : count}</span>}
      </button>
      {open && (
        <div className="absolute top-12 left-0 z-40 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-white/15 bg-[#0b1030] text-white shadow-2xl" role="region" aria-label="Notifications" data-cloche-liste>
          <p className="border-b border-white/10 px-4 py-3 text-sm font-semibold">Notifications</p>
          {items.length ? (
            <ul className="max-h-[60vh] divide-y divide-white/10 overflow-y-auto">
              {items.map((n) => {
                const body = (
                  <>
                    <span className="flex items-start justify-between gap-3"><span className="text-sm font-semibold">{n.title}</span><span className="shrink-0 text-xs text-white/50">{ago(n.at)}</span></span>
                    {n.body && <span className="mt-0.5 block text-sm text-white/65">{n.body}</span>}
                  </>
                );
                return (
                  <li key={n.id} className={n.read || seen ? "" : "bg-white/[0.06]"}>
                    {n.href ? <Link href={n.href} onClick={() => setOpen(false)} className="block px-4 py-3 hover:bg-white/10">{body}</Link> : <div className="px-4 py-3">{body}</div>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-6 text-sm text-white/60">Aucune notification pour le moment.</p>
          )}
        </div>
      )}
    </div>
  );
}
