"use client";

import type { ReactNode } from "react";
import { Badge, Btn, CASH_BEFORE, Caret, Cursor, DOMAIN_LINE, Kpi, Orbit, Panel, SHOP, count, money, seg, typed, type Key, type SceneProps } from "./kit";
import { useTourNumbers } from "./numbers";

export const CLIENTS_MS = 19000;

const ONLINE = 1600;
const SEO = 2400;
const TYPE = 3000;
const CHECK = 4700;
const FREE = 5300;
const ATTACH = 6200;
const DNS = 6700;
const CERT = 7500;
const CONNECTED = 8600;
export const CLIENTS_DASH = 10600;
const DASH = CLIENTS_DASH;
const FINAL = 12800;

function Step({ state, label, detail, children }: { state: "ok" | "wait" | "off"; label: string; detail: string; children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-[#ffffff] p-3 ring-1 ring-[#dfe5f0]">
      <span
        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold transition-colors duration-500 ${state === "ok" ? "bg-emerald-400/20 text-emerald-300" : state === "wait" ? "bg-amber-400/20 text-amber-200" : "bg-[#f3f6fc] text-[#5b6478]"}`}
        aria-hidden
      >
        {state === "ok" ? "✓" : state === "wait" ? "…" : "○"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-[#161a26]">{label}</p>
        <p className="mt-0.5 text-[11.5px] leading-snug text-[#5b6478]">{detail}</p>
        {children}
      </div>
    </div>
  );
}

/** Tableau de bord final : toute l'activité réunie. */
function Dashboard({ t, compact }: SceneProps) {
  const { site } = useTourNumbers();
  const cash = CASH_BEFORE + site + DOMAIN_LINE;
  const n = (v: number) => count(0, v, t, DASH + 200, DASH + 1400);
  const stages: [string, number][] = [
    ["À contacter", 11],
    ["Contacté", 5],
    ["Intéressé", 4],
    ["Devis envoyé", 3],
    ["Payé", 3],
  ];
  return (
    <div className="hw-scene absolute inset-0 z-30 bg-[#ffffff]/[0.94] p-4 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <p className="text-[16px] font-bold text-[#161a26]">Tableau de bord</p>
        {!compact && <span className="text-[11.5px] text-[#5b6478]">À partir des appels, devis et factures enregistrés</span>}
      </div>
      <div className={`mt-3 grid gap-2.5 ${compact ? "grid-cols-2" : "grid-cols-4"}`}>
        <Kpi label="Prospects en cours" value={n(23)} hint="31 au total" />
        <Kpi label="Appels (30 jours)" value={n(41)} hint="Taux de contact 63 %" />
        <Kpi label="RDV fixés (30 jours)" value={n(6)} hint="23 % des contacts" />
        <Kpi label="Devis acceptés" value={n(3)} hint="sur 4 envoyés" />
        {!compact && (
          <>
            <Kpi label="Devis envoyés" value={n(4)} hint="1 en brouillon" />
            <Kpi label="Clients en ligne" value={n(3)} hint="Sites publiés" />
            <Kpi label="En attente de paiement" value="0 €" hint="Factures envoyées, TTC" />
          </>
        )}
        <Kpi label="Encaissé HT" value={money(count(0, cash, t, DASH + 200, DASH + 1400))} hint="3 factures payées" flash />
      </div>
      <Panel className={`mt-3 p-3.5 ${compact ? "" : "w-[48%]"}`}>
        <p className="text-[12px] font-semibold text-[#161a26]">Prospects par étape</p>
        <ul className="mt-2 space-y-1.5">
          {stages.map(([label, v]) => (
            <li key={label} className="grid grid-cols-[80px_1fr_24px] items-center gap-2 text-[11.5px] text-[#434c62]">
              {label}
              <span className="h-2 overflow-hidden rounded-full bg-[#f3f6fc]">
                <span className="block h-full rounded-full bg-[linear-gradient(90deg,#2a5cf0,#2a5cf0)] transition-[width] duration-1000" style={{ width: `${(v / 11) * 100 * seg(t, DASH + 300, DASH + 1300)}%` }} />
              </span>
              <span className="text-right tabular-nums">{v}</span>
            </li>
          ))}
        </ul>
      </Panel>
      {t >= FINAL && (
        <div className={`hw-pop absolute rounded-[22px] bg-[linear-gradient(135deg,#214cc9,#3d7bf0_60%,#7c5cff)] p-[1px] shadow-[0_30px_80px_-20px_rgb(61_123_240/0.8)] ${compact ? "inset-x-3 bottom-3" : "right-4 bottom-4 w-[50%]"}`}>
          <div className="rounded-[21px] bg-[#ffffff]/[0.92] p-5">
            <p className={`leading-snug font-bold tracking-tight text-[#161a26] ${compact ? "text-[15px]" : "text-[17px]"}`}>
              Websolt vous donne tous les outils pour construire votre activité de vente de sites internet, de la recherche de prospects jusqu&apos;à la gestion de vos clients.
            </p>
            <a
              href="/demarrer"
              className="pointer-events-auto mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2a5cf0] px-4 py-2.5 text-[13px] font-semibold text-[#fff] ring-1 ring-[#2a5cf0]/50 transition hover:bg-[#214cc9]"
            >
              Essayer avec des données de démo →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function SceneClients({ t, compact }: SceneProps) {
  const online = t >= ONLINE;
  const seo = t >= SEO;
  const name = typed(SHOP.domain, t, TYPE, 14);
  const checking = t >= CHECK && t < FREE;
  const free = t >= FREE;
  const attached = t >= ATTACH;
  const domainState = t >= CONNECTED ? "ok" : attached ? "wait" : "off";
  const domainDetail = t >= CONNECTED ? `${SHOP.domain} est connecté au site.` : t >= CERT ? "Certificat HTTPS en cours de création…" : t >= DNS ? "DNS réglés automatiquement." : attached ? "Rattachement au site…" : "Vérifiez qu'il est libre, puis rattachez-le.";

  const panel = compact ? { x: 12, y: 12, w: 356, h: 576 } : { x: 16, y: 16, w: 520, h: 528 };
  const onlineBtn = [panel.x + panel.w - 72, panel.y + 106];
  const attachBtn = compact ? [panel.x + panel.w / 2, panel.y + 364] : [panel.x + panel.w - 98, panel.y + 320];
  const keys: Key[] = [
    { at: 300, x: onlineBtn[0] - 120, y: onlineBtn[1] + 80 },
    { at: ONLINE - 700, x: onlineBtn[0], y: onlineBtn[1], click: true },
    { at: ATTACH - 700, x: attachBtn[0], y: attachBtn[1], click: true },
    { at: ATTACH + 900, x: attachBtn[0] - 100, y: attachBtn[1] + 90, hide: true },
  ];

  const reminders: [string, boolean][] = [
    ["Demander photos, logo et textes", t >= 900],
    ["Mise en ligne du site", t >= CONNECTED + 200],
    ["Relancer le client (avis Google)", false],
  ];
  const history: [string, string, boolean][] = [
    ["Aujourd'hui", `Site en ligne sur ${SHOP.domain}`, t >= CONNECTED + 200],
    ["Hier", "Facture F-2026-0008 payée", true],
    ["Lundi", "Devis D-2026-0012 accepté", true],
    ["Jeudi", "Rendez-vous au salon", true],
    ["9 déc.", "Repéré dans l'explorateur", true],
  ];

  return (
    <div className="relative h-full w-full">
      <div className="absolute" style={{ left: panel.x, top: panel.y, width: panel.w, height: panel.h }}>
        <Panel className="relative flex h-full flex-col gap-2.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[16px] font-bold text-[#161a26]">{SHOP.name}</p>
              <p className="text-[11.5px] text-[#5b6478]">Client depuis aujourd&apos;hui · {SHOP.contact}</p>
            </div>
            <Badge tone="green">Payé</Badge>
          </div>
          <div className="relative">
            <Step state={online ? "ok" : "off"} label="Hébergement" detail={online ? "Le site est en ligne, sans bandeau de démonstration, avec connexion sécurisée (https)." : "Le site n'est visible qu'en démonstration."} />
            {!online && (
              <span className="absolute top-1/2 right-3 h-8 w-[120px] -translate-y-1/2">
                <Btn primary className="h-full w-full">Mettre en ligne</Btn>
              </span>
            )}
          </div>
          <Step state={seo ? "ok" : "off"} label="Référencement" detail={seo ? "Site ouvert à Google : titre, description et plan du site générés." : "Masqué des moteurs de recherche tant qu'il n'est pas activé."} />
          <Step state={domainState} label="Nom de domaine" detail={domainDetail}>
            <div className={`mt-2 flex gap-2 ${compact ? "flex-col" : ""}`}>
              <span className="flex h-9 flex-1 items-center justify-between rounded-lg bg-[#ffffff] px-2.5 text-[12.5px] text-[#161a26] ring-1 ring-[#dfe5f0]">
                <span>
                  {name}
                  {t >= TYPE - 200 && t < CHECK && <Caret />}
                </span>
                {checking && <Orbit size={18} />}
                {free && <Badge tone={t >= CONNECTED ? "green" : "green"}>{t >= CONNECTED ? "Connecté" : "Disponible"}</Badge>}
              </span>
              <Btn primary={free && !attached} done={attached} className={`h-9 ${compact ? "w-full" : "w-[140px]"} ${free ? "" : "opacity-50"}`}>
                {attached ? "Rattaché ✓" : "Rattacher"}
              </Btn>
            </div>
          </Step>
          <div className="mt-auto flex gap-2">
            <Btn className="h-9 flex-1">Modifier le site</Btn>
            <Btn className="h-9 flex-1">Voir le site ↗</Btn>
          </div>
          {compact && (
            <ul className="space-y-1">
              {reminders.slice(0, 2).map(([label, done]) => (
                <li key={label} className="flex items-center gap-2 text-[11.5px] text-[#434c62]">
                  <span className={`grid h-5 w-5 place-items-center rounded-md text-[11px] font-bold transition-colors duration-500 ${done ? "bg-emerald-400/25 text-emerald-300" : "bg-[#ffffff] text-transparent ring-1 ring-[#b9c6e2]"}`} aria-hidden>✓</span>
                  {label}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {!compact && (
        <div className="absolute space-y-3" style={{ left: 552, top: 16, width: 296 }}>
          <Panel className="p-4">
            <p className="text-[13px] font-semibold text-[#161a26]">Suivi du projet</p>
            <ul className="mt-2.5 space-y-2">
              {reminders.map(([label, done]) => (
                <li key={label} className="flex items-center gap-2.5 text-[12px] text-[#161a26]">
                  <span className={`grid h-5 w-5 place-items-center rounded-md text-[11px] font-bold transition-colors duration-500 ${done ? "bg-emerald-400/25 text-emerald-300" : "bg-[#ffffff] text-transparent ring-1 ring-[#b9c6e2]"}`} aria-hidden>✓</span>
                  <span className={done ? "text-[#5b6478] line-through" : ""}>{label}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[10.5px] text-[#5b6478]">Le premier rappel est créé automatiquement au passage en « Client signé ».</p>
          </Panel>
          <Panel className="p-4">
            <p className="text-[13px] font-semibold text-[#161a26]">Historique du client</p>
            <ul className="mt-2.5 space-y-2 border-l border-[#b9c6e2] pl-3">
              {history.filter(([, , on]) => on).map(([when, what], i) => (
                <li key={what} className={`text-[11.5px] text-[#434c62] ${i === 0 && t >= CONNECTED + 200 ? "hw-pop" : ""}`}>
                  <b className="text-[#161a26]">{when}</b> · {what}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      {t >= DASH && <Dashboard t={t} compact={compact} />}
      <Cursor keys={keys} t={t} />
    </div>
  );
}
