"use client";

import { Icon } from "@/components/ui/Icon";
import { Badge, Btn, Caret, Cursor, Kpi, Panel, SHOP, count, typed, type Key, type SceneProps } from "./kit";

export const CRM_MS = 16000;

const CALL = 2000;
const RESULT = 4600;
const SAVE = 5800;
const MOVE1 = 6400;
const SHEET = 7400;
const NOTE = 8800;
const MOVE2 = 12600;

/** Étapes réelles du suivi (le passage en « Client signé » fait du prospect un client). */
const COLS = ["À contacter", "Contacté", "Intéressé", "Devis envoyé"];
const OTHERS: [string, number][] = [
  ["L'Atelier du Rasoir", 0],
  ["Salon des Canuts", 0],
  ["Barbe Rouge Saint-Jean", 1],
  ["Coupe & Rasoir Bellecour", 2],
  ["Fleurs de la Martinière", 3],
];
const NOTE_TEXT = "Veut garder ses couleurs bordeaux. Devis à envoyer après le rendez-vous.";

/** Panneau de droite : fiche rapide, appel en cours, puis fiche complète. */
function SidePanel({ t, w, off = 0 }: { t: number; w: number; off?: number }) {
  const calling = t >= CALL && t < SHEET;
  const sheet = t >= SHEET;
  const status = t >= MOVE2 ? "Intéressé" : t >= MOVE1 ? "Contacté" : "À contacter";
  const secs = Math.max(0, Math.floor((Math.min(t, SAVE) - CALL) / 1000) * 9 + 12);
  const btnW = w - 32;
  return (
    <Panel className="relative h-full overflow-hidden p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-[#16181d]">{SHOP.name}</p>
          <p className="truncate text-[11.5px] text-[#686c76]">
            {SHOP.contact} · {SHOP.phone}
          </p>
        </div>
        <Badge tone={status === "À contacter" ? "gray" : "blue"}>{status}</Badge>
      </div>

      {!calling && !sheet && (
        <>
          <p className="mt-4 text-[12px] text-[#4a4e59]">Démo publiée · lien prêt à envoyer</p>
          <span className="absolute" style={{ left: 16, top: 100, width: btnW, height: 36 }}>
            <Btn primary className="h-full w-full"><Icon name="phone" /> Appeler</Btn>
          </span>
        </>
      )}

      {calling && (
        <>
          <div className="hw-pop mt-3 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 ring-1 ring-emerald-600/15">
            <span className="flex items-center gap-2 text-[12px] font-semibold text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {t >= SAVE ? "Appel terminé" : "Appel en cours"}
            </span>
            <span className="text-[12px] text-emerald-700 tabular-nums">
              0{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
            </span>
          </div>
          <p className="mt-2.5 rounded-xl bg-[#fff] p-2.5 text-[11px] leading-snug text-[#4a4e59] ring-1 ring-[#16181d]/10">
            <b className="text-[#4a4e59]">Script · Salons :</b> « Bonjour, Karim ? Ici Camille, je crée des sites pour les salons de la région de Lyon. Vous avez deux minutes ? »
          </p>
          {[
            ["Pas de réponse", 160],
            ["À rappeler", 198],
            ["RDV fixé", 236],
          ].map(([label, top]) => {
            const on = label === "RDV fixé" && t >= RESULT;
            return (
              <span key={label} className="absolute" style={{ left: 16, top: (top as number) + off, width: btnW, height: 32 }}>
                <Btn done={on} className="h-full w-full">{on ? "✓ RDV fixé" : label}</Btn>
              </span>
            );
          })}
          {t >= RESULT && (
            <p className="hw-pop absolute text-[12px] text-[#4a4e59]" style={{ left: 16, top: 276 + off }}>
              Prochaine étape : <b>RDV jeudi 10:00</b>
            </p>
          )}
          <span className="absolute" style={{ left: 16, top: 300 + off, width: btnW, height: 36 }}>
            <Btn primary={t < SAVE} done={t >= SAVE} className="h-full w-full">{t >= SAVE ? "Appel enregistré ✓" : "Enregistrer l'appel"}</Btn>
          </span>
        </>
      )}

      {sheet && (
        <div className="hw-pop mt-3 space-y-3">
          <p className="rounded-xl bg-[#eef3fe] px-3 py-2 text-[12px] text-[#4a4e59] ring-1 ring-[#2a63d6]/40">
            <Icon name="calendar" className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />Prochaine étape : <b>RDV sur place · jeudi 10:00</b>
          </p>
          <div>
            <p className="text-[10.5px] font-semibold  text-[#686c76]">Historique</p>
            <ul className="mt-1.5 space-y-1.5 border-l border-[#16181d]/10 pl-3 text-[11.5px] text-[#4a4e59]">
              {t >= MOVE2 && <li className="hw-pop"><b className="text-emerald-700">Jeudi</b> · Rendez-vous fait, passe en « Intéressé »</li>}
              <li><b className="text-[#4a4e59]">Aujourd&apos;hui</b> · Appel : RDV fixé</li>
              <li><b className="text-[#4a4e59]">Hier</b> · Démo publiée, lien envoyé</li>
              <li><b className="text-[#4a4e59]">9 déc.</b> · Ajouté depuis l&apos;explorateur</li>
            </ul>
          </div>
          <div>
            <p className="text-[10.5px] font-semibold  text-[#686c76]">Note</p>
            <p className="mt-1.5 min-h-[52px] rounded-xl bg-[#fafaf9] p-2.5 text-[12px] leading-snug text-[#16181d] ring-1 ring-[#16181d]/10">
              {typed(NOTE_TEXT, t, NOTE, 28)}
              {t >= NOTE && t < NOTE + 3200 && <Caret />}
            </p>
          </div>
          <p className="flex items-center gap-2 text-[11.5px] text-[#4a4e59]">
            <span className="h-2 w-2 rounded-full bg-amber-300" /> Rappel : relancer le client vendredi
          </p>
        </div>
      )}
    </Panel>
  );
}

export function SceneCrm({ t, compact }: SceneProps) {
  const col = t >= MOVE2 ? 2 : t >= MOVE1 ? 1 : 0;
  const rdv = count(5, 6, t, MOVE1, MOVE1 + 300);
  const flash = (t >= MOVE1 && t < MOVE1 + 1800) || (t >= MOVE2 && t < MOVE2 + 1800);

  const off = compact ? 26 : 40;
  const panel = compact ? { x: 12, y: 204, w: 356, h: 384 } : { x: 576, y: 104, w: 272, h: 440 };
  const cx = panel.x + panel.w / 2;
  const keys: Key[] = [
    { at: 400, x: cx + 60, y: panel.y + 30 },
    { at: CALL - 700, x: cx, y: panel.y + 118, click: true },
    { at: RESULT - 700, x: cx, y: panel.y + 252 + off, click: true },
    { at: SAVE - 700, x: cx, y: panel.y + 318 + off, click: true },
    { at: SHEET, x: cx - 40, y: panel.y + 260 },
    { at: NOTE - 500, x: cx - 60, y: panel.y + 236, click: true },
    { at: NOTE + 800, x: cx + 70, y: panel.y + 330, hide: true },
  ];

  const kpis = (
    <>
      <Kpi label="Prospects en cours" value="24" hint="31 au total" />
      <Kpi label="RDV fixés (30 jours)" value={rdv} hint="Depuis vos appels" flash={t >= MOVE1 && t < MOVE1 + 1800} />
      <Kpi label="Devis envoyés" value="4" hint="1 en brouillon" />
      <Kpi label="Encaissé HT" value="3 200 €" hint="2 factures payées" />
    </>
  );

  if (compact) {
    return (
      <div className="relative h-full w-full">
        <div className="absolute grid grid-cols-2 gap-2.5" style={{ left: 12, top: 12, width: 356 }}>
          <Kpi label="RDV fixés (30 jours)" value={rdv} hint="Depuis vos appels" flash={t >= MOVE1 && t < MOVE1 + 1800} />
          <Kpi label="Encaissé HT" value="3 200 €" hint="2 factures payées" />
        </div>
        <div className="absolute grid grid-cols-4 gap-1.5" style={{ left: 12, top: 108, width: 356 }}>
          {COLS.map((c, i) => (
            <div key={c} className={`rounded-xl px-2 py-1.5 text-center ring-1 transition-colors duration-500 ${col === i ? "bg-[#f0f1f3] ring-[#2a63d6]/40" : "bg-[#fff] ring-[#16181d]/10"}`}>
              <p className="truncate text-[11px] font-semibold text-[#686c76]">{c}</p>
              <p className="text-[15px] font-semibold text-[#16181d] tabular-nums">{OTHERS.filter(([, k]) => k === i).length + (col === i ? 1 : 0)}</p>
            </div>
          ))}
          <span
            className={`col-span-4 mt-1 block h-[22px] rounded-full bg-[#2a63d6] px-2 text-center text-[11px] leading-[22px] font-semibold text-[#fff] shadow-[0_10px_28px_-14px_rgb(22_24_29/0.3)] transition-[margin] duration-700 ${flash ? "ring-2 ring-emerald-300" : ""}`}
            style={{ width: 84, marginLeft: col * 90.5 }}
          >
            {SHOP.name.split(" ")[0]}…
          </span>
        </div>
        <div className="absolute" style={{ left: panel.x, top: panel.y, width: panel.w, height: panel.h }}>
          <SidePanel t={t} w={panel.w} off={off} />
        </div>
        <Cursor keys={keys} t={t} />
      </div>
    );
  }

  const colW = 130;
  const colX = (i: number) => 16 + i * (colW + 8);
  const cardY = (row: number) => 104 + 36 + row * 56;

  return (
    <div className="relative h-full w-full">
      <div className="absolute grid grid-cols-4 gap-3" style={{ left: 16, top: 16, width: 832 }}>{kpis}</div>

      {/* Tableau de suivi */}
      {COLS.map((c, i) => (
        <div
          key={c}
          className={`absolute rounded-xl ring-1 transition-colors duration-500 ${col === i ? "bg-[#f0f1f3] ring-[#2a63d6]/40" : "bg-[#fff] ring-[#16181d]/10"}`}
          style={{ left: colX(i), top: 104, width: colW, height: 300 }}
        >
          <p className="flex items-center justify-between px-3 pt-2.5 text-[11px] font-semibold tracking-wide text-[#686c76]">
            {c}
            <span className="text-[#686c76] tabular-nums">{OTHERS.filter(([, k]) => k === i).length + (col === i ? 1 : 0)}</span>
          </p>
        </div>
      ))}
      {OTHERS.map(([name, k]) => {
        const row = OTHERS.filter(([, kk]) => kk === k).findIndex(([n]) => n === name) + (col === k ? 1 : 0);
        return (
          <div
            key={name}
            className="absolute rounded-xl bg-[#f0f1f3] px-2.5 py-2 ring-1 ring-[#16181d]/10 transition-[top] duration-700 ease-[cubic-bezier(.3,.7,.2,1)]"
            style={{ left: colX(k) + 6, top: cardY(row), width: colW - 12 }}
          >
            <p className="truncate text-[11.5px] font-semibold text-[#4a4e59]">{name}</p>
            <p className="text-[10px] text-[#686c76]">{k === 0 ? "À appeler" : k === 3 ? "Décision cette semaine" : "Rappel prévu"}</p>
          </div>
        );
      })}
      <div
        className={`absolute z-10 rounded-xl bg-[#f0f1f3] px-2.5 py-2 ring-2 transition-[left,box-shadow] duration-700 ease-[cubic-bezier(.3,.7,.2,1)] ${flash ? "ring-emerald-300 shadow-[0_0_24px_-4px_rgb(52_211_153/0.7)]" : "ring-[#2a63d6]/40 shadow-[0_10px_28px_-14px_rgb(22_24_29/0.3)]"}`}
        style={{ left: colX(col) + 6, top: cardY(0), width: colW - 12 }}
      >
        <p className="truncate text-[11.5px] font-semibold text-[#16181d]">{SHOP.name}</p>
        <p className="text-[10px] text-[#2450ad]">{col === 0 ? "Démo envoyée" : col === 1 ? "RDV jeudi 10:00" : "Devis à préparer"}</p>
      </div>

      {/* Carte et agenda */}
      <div className="absolute overflow-hidden rounded-xl ring-1 ring-[#16181d]/10" style={{ left: 16, top: 420, width: 264, height: 124 }}>
        <div className="absolute inset-0 bg-[#eeefec]" />
        <svg viewBox="0 0 264 124" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d="M70 -5C90 40 110 70 120 130" stroke="#b9d2f8" strokeOpacity="1" strokeWidth="7" fill="none" />
          <path d="M190 -5C160 40 140 80 130 130" stroke="#b9d2f8" strokeOpacity="1" strokeWidth="9" fill="none" />
          {[[60, 40, "#e0483a"], [150, 60, "#1f9d5f"], [95, 85, "#1f9d5f"], [200, 35, "#9dbcfa"], [180, 95, "#d08a1d"], [118, 30, "#3d7bf0"]].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={i === 5 ? 6 : 4.5} fill={c as string} stroke="#fff" strokeWidth="1.5" />
          ))}
        </svg>
        <p className="absolute top-2 left-3 text-[11px] font-semibold text-[#4a4e59]">Carte des prospects</p>
      </div>
      <div className="absolute" style={{ left: 292, top: 420, width: 268, height: 124 }}>
        <Panel className="h-full p-3">
          <p className="text-[11px] font-semibold text-[#4a4e59]">Agenda de la semaine</p>
          <ul className="mt-2 space-y-1.5 text-[11.5px] text-[#4a4e59]">
            <li className="flex justify-between"><span>Mardi 14:30 · Salon des Canuts</span><span className="text-[#686c76]">Appel</span></li>
            {t >= MOVE1 && (
              <li className="hw-pop flex justify-between rounded-md bg-[#eef3fe] px-1.5 py-0.5 text-[#16181d]"><span>Jeudi 10:00 · {SHOP.name}</span><span className="text-[#2450ad]">RDV</span></li>
            )}
            <li className="flex justify-between"><span>Vendredi 9:00 · Coupe &amp; Rasoir</span><span className="text-[#686c76]">Relance</span></li>
          </ul>
        </Panel>
      </div>

      <div className="absolute" style={{ left: panel.x, top: panel.y, width: panel.w, height: panel.h }}>
        <SidePanel t={t} w={panel.w} off={off} />
      </div>
      <Cursor keys={keys} t={t} />
    </div>
  );
}
