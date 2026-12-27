"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { betaAdjust, betaAdvance, betaArrival, betaCheck, betaOpenAccount, betaPayment, betaRefund, betaReset, betaReturn, betaSubscription, betaToggle, type ArrivalReport } from "@/app/beta-actions";
import { btn } from "@/components/ui/styles";
import { ARRIVAL_CITIES, ARRIVAL_KINDS, ARRIVAL_TRADES, EXTRA_KINDS, VALID_KINDS, type ArrivalKind } from "@/lib/beta/arrival";
import type { BetaCheckGroup } from "@/lib/beta/checks";
import type { BetaAccount, BetaOverview } from "@/lib/beta/server";
import { errorText } from "@/lib/errors";

const n = (x: number) => x.toLocaleString("fr-FR");
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" }) : "—");
const field = "rounded-lg border border-encre/15 bg-white px-2 py-1.5 text-sm text-encre";
const small = "rounded-lg border border-encre/15 bg-white px-2.5 py-1.5 text-sm font-medium text-encre transition hover:bg-encre/5 disabled:opacity-50";
const danger = "rounded-lg border border-alerte/30 bg-white px-2.5 py-1.5 text-sm font-medium text-alerte transition hover:bg-alerte/5 disabled:opacity-50";

const PLAN_NAME: Record<string, string> = { starter: "Starter", pro: "Pro", business: "Business", decouverte: "Découverte" };
const STATUS: Record<string, string> = { active: "Actif", trialing: "Essai", past_due: "Impayé", canceled: "Résilié", expired: "Expiré" };
const ORIGIN: Record<string, string> = { monthly: "inclus", rollover: "reportés", purchase: "achetés", adjustment: "ajustements", discovery: "offerts", bonus: "bonus de parrainage" };

/** Lance une commande, affiche son résultat, puis recharge les données de la page. */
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
        // Une redirection (ouverture d'un compte) n'est pas une erreur.
        if ((e as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) throw e;
        setMsg({ ok: false, text: errorText(e) });
      }
    });
  return { msg, pending, run };
}

function Result({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return <p role="status" data-beta-resultat={msg.ok ? "ok" : "erreur"} className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-sauge-100 text-sauge" : "bg-alerte/10 text-alerte"}`}>{msg.text}</p>;
}

/** Interrupteur du mode bêta (administrateur seulement). */
export function ModeSwitch({ enabled, admin }: { enabled: boolean; admin: boolean }) {
  const { msg, pending, run } = useRun();
  return (
    <div className="flex flex-wrap items-center gap-3" data-beta-mode={enabled ? "actif" : "inactif"}>
      <span className={`rounded-full px-3 py-1 text-sm font-semibold ${enabled ? "bg-sauge-100 text-sauge" : "bg-encre/10 text-encre/70"}`}>Mode bêta {enabled ? "activé" : "désactivé"}</span>
      {admin ? (
        <button type="button" className={small} disabled={pending} data-beta-basculer onClick={() => run(() => betaToggle(!enabled), enabled ? "Mode bêta désactivé." : "Mode bêta activé.")}>
          {enabled ? "Désactiver" : "Activer"}
        </button>
      ) : (
        <span className="text-xs text-encre/55">Seul l&apos;administrateur peut le changer.</span>
      )}
      <Result msg={msg} />
    </div>
  );
}

/** Retour de l'administrateur à son propre compte. */
export function ReturnButton({ className }: { className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className={className} disabled={pending} data-beta-retour onClick={() => start(() => betaReturn())}>
      {pending ? "Retour…" : "Revenir à mon compte"}
    </button>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-encre/55">{label}</dt>
      <dd className="font-semibold text-encre">{children}</dd>
    </div>
  );
}

/** Détail d'un solde : ce qui est inclus, reporté, acheté… parmi les crédits encore valables. */
function parts(a: BetaAccount, wallet: "prospect" | "generation") {
  const by: Record<string, number> = {};
  for (const l of a.lots) if (l.wallet === wallet && l.live && l.remaining > 0) by[l.origin] = (by[l.origin] ?? 0) + l.remaining;
  return Object.entries(by).map(([o, v]) => `${n(v)} ${ORIGIN[o] ?? o}`).join(" · ") || "aucun crédit";
}

export function AccountCard({
  account: a,
  packs,
  current,
  locked,
  open,
}: {
  account: BetaAccount;
  packs: { id: string; name: string; wallet: string }[];
  /** Compte de test dans lequel on se trouve. */
  current: boolean;
  /** Fonctionnalités verrouillées pour ce compte, avec l'offre requise. */
  locked: string[];
  /** Ouvert par défaut. */
  open: boolean;
}) {
  const { msg, pending, run } = useRun();
  const sub = a.subscription;
  const [plan, setPlan] = useState<string>(sub?.plan && sub.plan !== "decouverte" ? sub.plan : a.profile);
  const [wallet, setWallet] = useState("prospect");
  const [qty, setQty] = useState("50");
  const [pack, setPack] = useState(packs[0]?.id ?? "");
  const [days, setDays] = useState("31");
  const name = PLAN_NAME[a.profile];
  const pay = (kind: "offre" | "pack", id: string, outcome: "accepte" | "refuse" | "attente", what: string) =>
    run(
      () => betaPayment(a.owner, kind, id, outcome),
      outcome === "accepte" ? `Paiement simulé accepté : ${what}.` : outcome === "refuse" ? "Paiement simulé refusé : rien n'a changé sur le compte." : "Paiement simulé en attente : rien n'est accordé tant qu'il n'est pas confirmé.",
    );
  return (
    <details open={open} className="rounded-2xl border border-encre/10 bg-white" data-beta-compte={a.profile}>
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-4">
        <span>
          <span className="font-semibold text-encre">Compte de test {name}</span>
          <span className="ml-2 text-sm text-encre/55">{a.profile}@beta.websolt.example</span>
          {current && <span className="ml-2 rounded-full bg-cuivre/15 px-2 py-0.5 text-xs font-semibold text-cuivre-800">compte ouvert</span>}
        </span>
        <span className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-encre/70" data-beta-resume>
            {sub ? `${PLAN_NAME[sub.plan] ?? sub.plan} · ${STATUS[sub.status] ?? sub.status}` : "Sans abonnement"} · {n(a.balance.prospect)} prospects · {n(a.balance.generation)} générations
          </span>
          {/* Visible sans déplier la carte : se connecter à ce compte en un clic. */}
          {!current && (
            <button type="button" className={btn.small} disabled={pending} data-beta-ouvrir={a.profile} onClick={(e) => { e.preventDefault(); run(() => betaOpenAccount(a.profile), "Ouverture…"); }}>
              Ouvrir ce compte
            </button>
          )}
          {!current && msg && !msg.ok && <span className="basis-full text-right text-xs text-alerte">{msg.text}</span>}
        </span>
      </summary>
      <div className="space-y-5 border-t border-encre/10 px-5 py-5">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <Fact label="Offre"><span data-beta-offre>{sub ? PLAN_NAME[sub.plan] ?? sub.plan : "Aucune"}</span></Fact>
          <Fact label="Statut"><span data-beta-statut>{sub ? STATUS[sub.status] ?? sub.status : "Sans abonnement"}{sub?.cancel ? " · résiliation programmée" : ""}</span></Fact>
          <Fact label="Période">{sub ? `${day(sub.period_start)} → ${day(sub.period_end)}` : "—"}</Fact>
          <Fact label="Modèle choisi">{sub?.model_choice ?? "—"}</Fact>
          <Fact label="Crédits CRM"><span data-beta-solde="prospect">{n(a.balance.prospect)}</span> <span className="font-normal text-encre/55">({parts(a, "prospect")})</span></Fact>
          <Fact label="Prospects utilisés (période)"><span data-beta-utilises="prospect">{n(a.used.prospect)}</span></Fact>
          <Fact label="Jetons"><span data-beta-solde="generation">{n(a.balance.generation)}</span> <span className="font-normal text-encre/55">({parts(a, "generation")})</span></Fact>
          <Fact label="Générations utilisées (période)"><span data-beta-utilises="generation">{n(a.used.generation)}</span></Fact>
          <Fact label="Prospects dans le CRM">{n(a.prospects)}</Fact>
          <Fact label="Sites créés">{n(a.sites)}</Fact>
          <div className="sm:col-span-2">
            <dt className="text-xs text-encre/55">Fonctionnalités verrouillées</dt>
            <dd className="text-sm text-encre" data-beta-verrous>{locked.length ? locked.join(" · ") : "Aucune : tout est ouvert"}</dd>
          </div>
        </dl>

        {current && <p className="text-sm text-encre/60">Vous êtes dans ce compte : parcourez Websolt comme ce client.</p>}

        <fieldset className="space-y-2" disabled={pending}>
          <legend className="text-sm font-semibold text-encre">Offre et paiement simulé</legend>
          <div className="flex flex-wrap items-center gap-2">
            <select className={field} value={plan} onChange={(e) => setPlan(e.target.value)} aria-label="Offre" data-beta-choix-offre>
              <option value="starter">Starter · 29 €</option>
              <option value="pro">Pro · 59 €</option>
              <option value="business">Business · 99 €</option>
            </select>
            <button type="button" className={small} data-beta-payer="accepte" onClick={() => pay("offre", plan, "accepte", `offre ${PLAN_NAME[plan]} active`)}>Paiement accepté</button>
            <button type="button" className={small} data-beta-payer="refuse" onClick={() => pay("offre", plan, "refuse", "")}>Paiement refusé</button>
            <button type="button" className={small} data-beta-payer="attente" onClick={() => pay("offre", plan, "attente", "")}>Paiement en attente</button>
          </div>
        </fieldset>

        <fieldset className="space-y-2" disabled={pending}>
          <legend className="text-sm font-semibold text-encre">Vie de l&apos;abonnement</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={small} data-beta-abo="renouveler" onClick={() => run(() => betaSubscription(a.owner, "renouveler"), sub?.cancel ? "Fin de période : la résiliation prend effet." : "Renouvellement simulé : nouvelle période d'un mois.")}>Renouveler (mois suivant)</button>
            <button type="button" className={small} data-beta-abo="echec_renouvellement" onClick={() => run(() => betaSubscription(a.owner, "echec_renouvellement"), "Échec du renouvellement simulé : abonnement en impayé.")}>Échec du renouvellement</button>
            {sub?.cancel ? (
              <button type="button" className={small} data-beta-abo="annuler_resiliation" onClick={() => run(() => betaSubscription(a.owner, "annuler_resiliation"), "Résiliation annulée.")}>Annuler la résiliation</button>
            ) : (
              <button type="button" className={small} data-beta-abo="resilier" onClick={() => run(() => betaSubscription(a.owner, "resilier"), "Résiliation programmée pour la fin de la période.")}>Résilier (fin de période)</button>
            )}
            <button type="button" className={small} data-beta-abo="expirer" onClick={() => run(() => betaSubscription(a.owner, "expirer"), "Abonnement expiré.")}>Faire expirer</button>
          </div>
        </fieldset>

        <fieldset className="space-y-2" disabled={pending}>
          <legend className="text-sm font-semibold text-encre">Crédits</legend>
          <div className="flex flex-wrap items-center gap-2">
            <select className={field} value={wallet} onChange={(e) => setWallet(e.target.value)} aria-label="Portefeuille">
              <option value="prospect">Prospects</option>
              <option value="generation">Générations</option>
            </select>
            <input className={`${field} w-24 text-right tabular-nums`} type="number" min={1} max={10000} value={qty} onChange={(e) => setQty(e.target.value)} aria-label="Nombre de crédits" />
            <button type="button" className={small} data-beta-credits="ajouter" onClick={() => run(() => betaAdjust(a.owner, wallet, Math.abs(Number(qty))), `${qty} crédits de test ajoutés.`)}>Ajouter</button>
            <button type="button" className={small} data-beta-credits="retirer" onClick={() => run(() => betaAdjust(a.owner, wallet, -Math.abs(Number(qty))), `${qty} crédits retirés (dans la limite du solde).`)}>Retirer</button>
          </div>
          {packs.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <select className={field} value={pack} onChange={(e) => setPack(e.target.value)} aria-label="Pack" data-beta-choix-pack>
                {packs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <button type="button" className={small} data-beta-pack="accepte" onClick={() => pay("pack", pack, "accepte", "pack crédité")}>Achat accepté</button>
              <button type="button" className={small} data-beta-pack="refuse" onClick={() => pay("pack", pack, "refuse", "")}>Achat refusé</button>
              <button type="button" className={small} data-beta-pack="attente" onClick={() => pay("pack", pack, "attente", "")}>Achat en attente</button>
            </div>
          )}
          {a.purchases.length > 0 && (
            <ul className="space-y-1 text-sm text-encre/75" data-beta-achats>
              {a.purchases.slice(0, 6).map((p) => (
                <li key={p.ref} className="flex flex-wrap items-center gap-2">
                  <span>{day(p.at)} · {p.pack} · {(p.amount / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })} (simulé) · {p.status === "refunded" ? "remboursé" : "payé"}</span>
                  {p.status !== "refunded" && <button type="button" className="text-xs font-semibold text-cuivre-800 underline" onClick={() => run(() => betaRefund(a.owner, p.ref), "Remboursement simulé : les crédits restants du pack sont retirés.")}>Rembourser</button>}
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <fieldset className="space-y-2" disabled={pending}>
          <legend className="text-sm font-semibold text-encre">Temps et remise à zéro</legend>
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${field} w-20 text-right tabular-nums`} type="number" min={1} max={400} value={days} onChange={(e) => setDays(e.target.value)} aria-label="Nombre de jours" />
            <button type="button" className={small} data-beta-temps onClick={() => run(() => betaAdvance(a.owner, Number(days)), `Le compte a vieilli de ${days} jours.`)}>Avancer de ces jours</button>
            <button type="button" className={danger} data-beta-reset="offre" onClick={() => confirm(`Vider le compte de test ${name} et le rétablir avec l'offre ${name} ?`) && run(() => betaReset(a.owner, a.profile), `Compte remis à zéro avec l'offre ${name}.`)}>Remettre à zéro ({name})</button>
            <button type="button" className={danger} data-beta-reset="nu" onClick={() => confirm(`Vider le compte de test ${name} et le laisser sans abonnement ?`) && run(() => betaReset(a.owner, null), "Compte remis à zéro, sans abonnement.")}>Remettre à zéro (sans abonnement)</button>
          </div>
        </fieldset>
        <Result msg={msg} />
      </div>
    </details>
  );
}

const PRESETS = [10, 50, 100, 500];

/** Arrivée de prospects fictifs dans le compte de test ouvert. */
export function ArrivalForm({ balance }: { balance: number }) {
  const [count, setCount] = useState("10");
  const [cities, setCities] = useState<string[]>(["Lyon"]);
  const [trades, setTrades] = useState<string[]>(["restaurant"]);
  const [kinds, setKinds] = useState<string[]>(["sans", "avec"]);
  const [report, setReport] = useState<ArrivalReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const flip = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const box = (list: string[], set: (v: string[]) => void, v: string, label: string) => (
    <label key={v} className="flex items-center gap-1.5 text-sm text-encre/80">
      <input type="checkbox" checked={list.includes(v)} onChange={() => flip(list, set, v)} data-beta-case={v} />
      {label}
    </label>
  );
  const go = () =>
    start(async () => {
      setError(null);
      setReport(null);
      try {
        setReport(await betaArrival({ count: Number(count), cities, trades, kinds }));
        router.refresh();
      } catch (e) {
        setError(errorText(e));
      }
    });
  return (
    <div className="space-y-4" data-beta-arrivee>
      <p className="text-sm text-encre/70">
        Les commerces sont fictifs et marqués comme tels (mention « fictif » dans le nom, étiquette « Fictif » dans le CRM). Ils passent par le même enregistrement qu&apos;une vraie recherche : mêmes doublons écartés, mêmes crédits débités. Solde actuel : <strong data-beta-solde-arrivee>{n(balance)}</strong> crédits prospects.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-encre">Nombre</span>
        {PRESETS.map((p) => <button key={p} type="button" className={small} onClick={() => setCount(String(p))} data-beta-nombre={p}>{p}</button>)}
        <button type="button" className={small} onClick={() => setCount(String(balance + 25))} data-beta-nombre="limite">Au-delà du solde ({n(balance + 25)})</button>
        <input className={`${field} w-24 text-right tabular-nums`} type="number" min={1} max={2000} value={count} onChange={(e) => setCount(e.target.value)} aria-label="Nombre de prospects" data-beta-nombre-saisi />
      </div>
      <div>
        <p className="text-sm font-semibold text-encre">Villes</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">{ARRIVAL_CITIES.map((c) => box(cities, setCities, c, c))}</div>
      </div>
      <div>
        <p className="text-sm font-semibold text-encre">Métiers</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">{Object.entries(ARRIVAL_TRADES).map(([k, l]) => box(trades, setTrades, k, l))}</div>
      </div>
      <div>
        <p className="text-sm font-semibold text-encre">Prospects exploitables</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">{VALID_KINDS.map((k) => box(kinds, setKinds, k, ARRIVAL_KINDS[k]))}</div>
      </div>
      <div>
        <p className="text-sm font-semibold text-encre">Cas à écarter, ajoutés en plus (10 % du nombre, 2 au moins)</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">{EXTRA_KINDS.map((k) => box(kinds, setKinds, k, ARRIVAL_KINDS[k]))}</div>
      </div>
      <button type="button" className={btn.copper} disabled={pending} onClick={go} data-beta-lancer>{pending ? "Arrivée en cours…" : "Faire arriver ces prospects"}</button>
      {error && <p role="alert" className="rounded-lg bg-alerte/10 px-3 py-2 text-sm text-alerte" data-beta-arrivee-erreur>{error}</p>}
      {report && <ArrivalResult r={report} />}
    </div>
  );
}

function ArrivalResult({ r }: { r: ArrivalReport }) {
  const rows: [string, string, string][] = [
    ["Commerces trouvés", n(r.found), "trouves"],
    ["Prospects enregistrés", n(r.saved), "enregistres"],
    ["Écartés : fiche incomplète (sans téléphone)", n(r.rejected), "rejetes"],
    ["Écartés : doublon ou déjà dans le CRM", n(r.duplicates), "doublons"],
    ["Non enregistrés : crédits épuisés", n(r.overLimit), "hors-limite"],
    ["Crédits consommés", n(r.consumed), "consommes"],
    ["Solde avant → après", `${n(r.balanceBefore)} → ${n(r.balanceAfter)}`, "solde"],
  ];
  return (
    <div className="rounded-xl border border-encre/10 p-4" data-beta-rapport={r.run}>
      <p className={`mb-3 rounded-lg px-3 py-2 text-sm font-medium ${r.coherent ? "bg-sauge-100 text-sauge" : "bg-alerte/10 text-alerte"}`} data-beta-coherent={r.coherent ? "oui" : "non"}>
        {r.coherent ? "Cohérent : un crédit débité par prospect enregistré, ni plus ni moins." : "Incohérence : les crédits débités ne correspondent pas aux prospects enregistrés."}
      </p>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, value, key]) => (
            <tr key={key} className="border-t border-encre/5 first:border-0">
              <td className="py-1.5 text-encre/70">{label}</td>
              <td className="py-1.5 text-right font-semibold text-encre tabular-nums" data-beta-chiffre={key}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {r.limitMessage && <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800" data-beta-limite>{r.limitMessage}</p>}
      <p className="mt-3 text-xs text-encre/55">
        Composition : {(Object.keys(r.made) as ArrivalKind[]).filter((k) => r.made[k]).map((k) => `${n(r.made[k])} ${ARRIVAL_KINDS[k].toLowerCase()}`).join(" · ")}.
        {" "}Par ville : {Object.entries(r.byCity).map(([c, v]) => `${c} ${n(v)}`).join(", ")}. Par métier : {Object.entries(r.byTrade).map(([c, v]) => `${ARRIVAL_TRADES[c as keyof typeof ARRIVAL_TRADES] ?? c} ${n(v)}`).join(", ")}. Durée : {(r.ms / 1000).toFixed(1)} s.
      </p>
    </div>
  );
}

const CHECK_LABEL = { a_verifier: "À vérifier", reussi: "Réussi", echoue: "Échoué" } as const;
const CHECK_TONE = { a_verifier: "bg-encre/10 text-encre/70", reussi: "bg-sauge-100 text-sauge", echoue: "bg-alerte/10 text-alerte" } as const;

function CheckRow({ id, label, expect, state }: { id: string; label: string; expect: string; state?: BetaOverview["checks"][string] }) {
  const [status, setStatus] = useState<keyof typeof CHECK_LABEL>(state?.status ?? "a_verifier");
  const [comment, setComment] = useState(state?.comment ?? "");
  const { msg, pending, run } = useRun();
  const dirty = status !== (state?.status ?? "a_verifier") || comment !== (state?.comment ?? "");
  return (
    <li className="border-t border-encre/5 py-3 first:border-0" data-beta-test={id} data-beta-etat={state?.status ?? "a_verifier"}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-encre">{label}</p>
          <p className="text-sm text-encre/60">{expect}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${CHECK_TONE[state?.status ?? "a_verifier"]}`}>{CHECK_LABEL[state?.status ?? "a_verifier"]}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value as keyof typeof CHECK_LABEL)} aria-label={`Statut du test : ${label}`}>
          {(Object.keys(CHECK_LABEL) as (keyof typeof CHECK_LABEL)[]).map((k) => <option key={k} value={k}>{CHECK_LABEL[k]}</option>)}
        </select>
        <input className={`${field} min-w-0 flex-1`} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Commentaire" maxLength={1000} aria-label={`Commentaire du test : ${label}`} />
        <button type="button" className={small} disabled={pending || !dirty} onClick={() => run(() => betaCheck(id, status, comment), "Enregistré.")}>Enregistrer</button>
        {state?.at && <span className="text-xs text-encre/45">mis à jour le {day(state.at)}</span>}
      </div>
      {msg && !msg.ok && <p className="mt-1 text-sm text-alerte">{msg.text}</p>}
    </li>
  );
}

export function Checklist({ groups, state }: { groups: BetaCheckGroup[]; state: BetaOverview["checks"] }) {
  return (
    <div className="space-y-3" data-beta-checklist>
      {groups.map((g) => {
        const done = g.items.filter((i) => state[i.id]?.status === "reussi").length;
        const failed = g.items.filter((i) => state[i.id]?.status === "echoue").length;
        return (
          <details key={g.title} className="rounded-xl border border-encre/10">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span className="font-semibold text-encre">{g.title}</span>
              <span className="text-sm text-encre/60">{done} réussi{done > 1 ? "s" : ""} · {failed} échoué{failed > 1 ? "s" : ""} · {g.items.length - done - failed} à vérifier</span>
            </summary>
            <ul className="px-4 pb-2">
              {g.items.map((i) => <CheckRow key={`${i.id}:${state[i.id]?.at ?? ""}`} {...i} state={state[i.id]} />)}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
