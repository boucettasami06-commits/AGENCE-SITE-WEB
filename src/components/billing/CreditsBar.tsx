"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Pack } from "@/lib/billing/engine";
import { priceLabel, units, type Plan, type Wallet } from "@/lib/billing/plans";
import { firstMonthCents, promoFor, type Promo } from "@/lib/billing/promo";

export interface CreditsInfo {
  /** Les soldes s'appliquent à ce compte ; sinon (démonstration, administrateur avant le lancement) rien n'est décompté. */
  counted: boolean;
  tokens: number;
  credits: number;
  renewal: string | null;
  planId: string | null;
  planName: string | null;
  /** Membre d'une équipe : seul le responsable achète. */
  member: boolean;
  demo: boolean;
  plans: Plan[];
  packs: Pack[];
  /** Le paiement est ouvert. */
  ready: boolean;
  /** Compte de test : paiement simulé. */
  beta: boolean;
  promo: Promo | null;
}

const Ctx = createContext<{ info: CreditsInfo; open: () => void } | null>(null);
/** Soldes du compte et ouverture de la fenêtre des packs, partout dans l'outil. */
export const useCredits = () => useContext(Ctx);

const n = (x: number) => x.toLocaleString("fr-FR");
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

export const COIN: Record<Wallet, { big: string; mini: string; alt: string }> = {
  generation: { big: "/brand/jeton.webp", mini: "/brand/jeton-mini.webp", alt: "Pièce bleue : jetons" },
  prospect: { big: "/brand/credit.webp", mini: "/brand/credit-mini.webp", alt: "Pièce verte : crédits CRM" },
};

const TONE: Record<Wallet, { pill: string; tag: string; row: string; price: string }> = {
  generation: { pill: "bg-[#131d4d] ring-[#4660d8]", tag: "bg-[#22348f]", row: "border-[#3c51b8] bg-[#0f1842]", price: "text-[#a9baff]" },
  prospect: { pill: "bg-[#0a2b2f] ring-[#2c9377]", tag: "bg-[#13594d]", row: "border-[#28735f] bg-[#0a2430]", price: "text-[#7fe3c0]" },
};

/** Espace de travail : les soldes, discrets, en haut à droite, puis la page. Un appui sur un solde ouvre les packs. */
export function CreditsShell({ info, bell, children }: { info: CreditsInfo; /** Cloche des notifications, à gauche des soldes. */ bell?: ReactNode; children: ReactNode }) {
  const [shown, setShown] = useState(false);
  const open = useCallback(() => setShown(true), []);
  const value = useMemo(() => ({ info, open }), [info, open]);
  const pill = (w: Wallet, balance: number) => (
    <button
      type="button"
      onClick={open}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/[0.06] pr-3 pl-1.5 text-[13px] whitespace-nowrap text-white/85 ring-1 ring-white/12 transition hover:bg-white/[0.12] hover:text-white"
      data-solde-barre={w}
      aria-haspopup="dialog"
      aria-label={info.counted ? `${units(w, balance)} : ajouter ${w === "generation" ? "des jetons" : "des crédits"}` : `${w === "generation" ? "Jetons" : "Crédits CRM"} illimités : voir les packs`}
      title={w === "generation" ? "Ajouter des jetons" : "Ajouter des crédits CRM"}
    >
      <img src={COIN[w].mini} alt="" className="h-5 w-5 object-contain" />
      <span>
        <strong className="font-semibold tabular-nums">{info.counted ? n(balance) : "∞"}</strong> {w === "generation" ? (balance === 1 && info.counted ? "jeton" : "jetons") : <>crédit{balance === 1 && info.counted ? "" : "s"}<span className="hidden sm:inline"> CRM</span></>}
      </span>
    </button>
  );
  return (
    <Ctx.Provider value={value}>
      <div className="dv-hide z-[25] flex h-11 items-center justify-end gap-1.5 px-3 sm:px-6 lg:sticky lg:top-0 lg:border-b lg:border-white/10 lg:bg-[#050a24]/85 lg:backdrop-blur-md" data-barre-soldes>
        {bell}
        {pill("generation", info.tokens)}
        {pill("prospect", info.credits)}
      </div>
      {children}
      {shown && <PacksDialog info={info} onClose={() => setShown(false)} />}
    </Ctx.Provider>
  );
}

/** Ferme avec Échap, bloque le défilement de la page et rend le clavier à l'élément d'origine. */
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const flow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !ref.current) return;
      const items = [...ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input")];
      if (!items.length) return;
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = flow;
      before?.focus?.();
    };
  }, []);
  return ref;
}

const PACK_TEXT: Record<Wallet, { title: string; rule: string; text: string }> = {
  generation: { title: "Jetons", rule: "1 jeton = 1 site", text: "Générez des sites internet pour vos clients" },
  prospect: { title: "Crédits CRM", rule: "1 crédit = 1 prospect", text: "Ajoutez des prospects dans votre CRM" },
};

/** Les packs d'un portefeuille (jetons ou crédits CRM) avec leur prix ; chaque ligne mène à l'achat quand il est ouvert. */
export function PackColumn({ wallet: w, packs, canBuy, beta, onPick }: { wallet: Wallet; packs: Pack[]; canBuy: boolean; beta: boolean; onPick?: () => void }) {
  const { title, rule, text } = PACK_TEXT[w];
  return (
    <section data-packs={w}>
      <img src={COIN[w].big} alt={COIN[w].alt} className="mx-auto h-28 w-auto max-w-full object-contain sm:h-36" />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold">{title}</h3>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${TONE[w].tag}`}>{rule}</span>
      </div>
      <p className="mt-1 mb-3 text-sm text-[#b6c0e2]">{text}</p>
      <ul className="space-y-2">
        {packs.filter((p) => p.wallet === w).map((p) => {
          const body = (
            <>
              <span>
                <strong className="font-semibold">{n(p.quantity)}</strong> {w === "generation" ? "jetons" : "crédits"}
                {w === "generation" && <span className="text-[13px] text-[#b6c0e2]"> · {priceLabel(Math.round(p.priceCents / p.quantity), p.currency)} par site</span>}
              </span>
              <strong className={`font-semibold whitespace-nowrap ${TONE[w].price}`}>{priceLabel(p.priceCents, p.currency)}</strong>
            </>
          );
          const cls = `flex min-h-[3.25rem] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2 text-[15px] ${TONE[w].row}`;
          return (
            <li key={p.id} data-pack={p.id}>
              {canBuy && (p.whopPlanId || beta) ? <Link href={`/app/credits/acheter?pack=${p.id}`} onClick={onPick} className={`${cls} transition hover:brightness-125`}>{body}</Link> : <div className={cls}>{body}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Tous les packs et toutes les offres, avec leurs prix. */
function PacksDialog({ info, onClose }: { info: CreditsInfo; onClose: () => void }) {
  const ref = useDialog(onClose);
  const paid = info.plans.filter((p) => p.priceCents > 0).sort((a, b) => a.priceCents - b.priceCents);
  const canBuy = info.ready && !info.member && !info.demo;
  return (
    <div className="fixed inset-0 z-[1400] overflow-y-auto bg-[#02040f]/75 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()} data-packs-fenetre>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="titre-packs" className="mx-auto my-4 w-[calc(100%-1.5rem)] max-w-[57rem] rounded-3xl border border-[#2a3672] bg-[#0a1130] p-5 font-ui text-[#f3f6ff] shadow-[0_18px_60px_rgb(0_0_0/0.5)] outline-none sm:my-10 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="titre-packs" className="text-2xl leading-tight font-semibold tracking-tight">Ajouter des jetons ou des crédits</h2>
            <p className="mt-1.5 text-[15px] text-[#b6c0e2]">
              {info.demo
                ? "Espace de démonstration : rien n'est décompté."
                : !info.counted
                  ? "Votre compte n'est pas limité pour le moment : rien n'est décompté."
                  : info.planName
                    ? `Offre ${info.planName}${info.member ? " de votre équipe" : ""}${info.renewal ? ` · soldes inclus renouvelés le ${day(info.renewal)}` : ""}`
                    : "Sans abonnement : choisissez une offre pour recevoir vos jetons et vos crédits chaque mois."}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1a2454] transition hover:brightness-125">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {!info.ready ? (
          <p className="mt-4 rounded-xl bg-white/[0.07] px-4 py-3 text-sm" data-packs-fermes>Le paiement en ligne n&apos;est pas encore ouvert : voici les prix, les achats seront possibles à l&apos;ouverture.</p>
        ) : info.member ? (
          <p className="mt-4 rounded-xl bg-white/[0.07] px-4 py-3 text-sm">Le responsable de votre équipe gère l&apos;abonnement et les packs : demandez-lui d&apos;en ajouter.</p>
        ) : null}
        <div className="mt-5 grid gap-7 md:grid-cols-2 md:gap-6">
          <PackColumn wallet="generation" packs={info.packs} canBuy={canBuy} beta={info.beta} onPick={onClose} />
          <PackColumn wallet="prospect" packs={info.packs} canBuy={canBuy} beta={info.beta} onPick={onClose} />
        </div>
        <p className="mt-4 text-sm text-[#b6c0e2]">Un pack s&apos;ajoute à votre solde et reste valable 12 mois, même quand le solde inclus se renouvelle.</p>
        <section className="mt-6 border-t border-[#2a3672] pt-5">
          <h3 className="text-lg font-semibold">{info.planId ? "Changer d'offre" : "Choisir une offre"}</h3>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {paid.map((p) => {
              const promo = promoFor(info.promo, p.id);
              const current = p.id === info.planId;
              const cta = "mt-auto flex min-h-11 items-center justify-center rounded-xl px-3 text-center text-[15px] font-semibold";
              return (
                <div key={p.id} className={`flex flex-col rounded-2xl p-4 ${p.id === "pro" ? "border-2 border-[#6f88ff]" : "border border-[#2f3c7d]"}`} data-offre-fenetre={p.id}>
                  <h4 className="font-semibold">{p.name}</h4>
                  <p className="mt-1 text-2xl font-bold">{priceLabel(firstMonthCents(p.priceCents, promo), p.currency)} <span className="text-sm font-normal text-[#b6c0e2]">{promo ? "le premier mois" : "par mois"}</span></p>
                  <p className="min-h-5 text-sm text-[#b6c0e2]">{promo ? `Puis ${priceLabel(p.priceCents, p.currency)} par mois` : "Résiliable à tout moment"}</p>
                  <ul className="mt-2.5 mb-4 space-y-0.5 text-sm">
                    <li>{p.features.users} utilisateur{p.features.users > 1 ? "s" : ""}</li>
                    <li>{n(p.generationQuota)} jetons par mois</li>
                    <li>{n(p.prospectQuota)} crédits CRM par mois</li>
                  </ul>
                  {current ? (
                    <p className={`${cta} bg-[#1a2454]`}>{info.member ? "Offre de l'équipe" : "Votre offre"}</p>
                  ) : canBuy && (p.whopPlanId || info.beta) ? (
                    <Link href={`/app/abonnement?offre=${p.id}`} onClick={onClose} className={`${cta} transition hover:brightness-125 ${p.id === "pro" ? "bg-[#4059e0] text-white" : "border border-[#8d9bd6]"}`}>Passer en {p.name}</Link>
                  ) : (
                    <p className={`${cta} border border-white/15 text-white/60`}>{info.member ? "Géré par le responsable" : "Ouverture prochaine"}</p>
                  )}
                </div>
              );
            })}
          </div>
          <Link href="/app/abonnement#comparatif" onClick={onClose} className="mt-4 inline-block text-[15px] font-semibold text-[#a9baff] underline underline-offset-4 hover:text-white">Voir le tableau comparatif</Link>
        </section>
      </div>
    </div>
  );
}
