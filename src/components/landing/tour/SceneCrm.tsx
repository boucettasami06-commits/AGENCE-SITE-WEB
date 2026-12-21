"use client";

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
          <p className="truncate text-[15px] font-bold text-[#f4f7ff]">{SHOP.name}</p>
          <p className="truncate text-[11.5px] text-[#8e9ccb]">
            {SHOP.contact} · {SHOP.phone}
          </p>
        </div>
        <Badge tone={status === "À contacter" ? "gray" : "blue"}>{status}</Badge>
      </div>

      {!calling && !sheet && (
        <>
          <p className="mt-4 text-[12px] text-[#b8c5ee]">Démo publiée · lien prêt à envoyer</p>
          <span className="absolute" style={{ left: 16, top: 100, width: btnW, height: 36 }}>
            <Btn primary className="h-full w-full">📞 Appeler</Btn>
          </span>
        </>
      )}

      {calling && (
        <>
          <div className="hw-pop mt-3 flex items-center justify-between rounded-xl bg-emerald-400/10 px-3 py-2 ring-1 ring-emerald-400/25">
            <span className="flex items-center gap-2 text-[12px] font-semibold text-emerald-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {t >= SAVE ? "Appel terminé" : "Appel en cours"}
            </span>
            <span className="text-[12px] text-emerald-200 tabular-nums">
              0{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
            </span>
          </div>
          <p className="mt-2.5 rounded-xl bg-[#0a1130] p-2.5 text-[11px] leading-snug text-[#b8c5ee] ring-1 ring-[#26335f]">
            <b className="text-[#dbe4ff]">Script · Salons :</b> « Bonjour, Karim ? Ici Camille, je crée des sites pour les salons de la région de Lyon. Vous avez deux minutes ? »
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
            <p className="hw-pop absolute text-[12px] text-[#dbe4ff]" style={{ left: 16, top: 276 + off }}>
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
          <p className="rounded-xl bg-[#3d7bf0]/15 px-3 py-2 text-[12px] text-[#dbe4ff] ring-1 ring-[#3d7bf0]/30">
            📅 Prochaine étape : <b>RDV sur place · jeudi 10:00</b>
          </p>
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#7d8bbd] uppercase">Historique</p>
            <ul className="mt-1.5 space-y-1.5 border-l border-[#2e3d72] pl-3 text-[11.5px] text-[#b8c5ee]">
              {t >= MOVE2 && <li className="hw-pop"><b className="text-emerald-300">Jeudi</b> · Rendez-vous fait, passe en « Intéressé »</li>}
              <li><b className="text-[#dbe4ff]">Aujourd&apos;hui</b> · Appel : RDV fixé</li>
              <li><b className="text-[#dbe4ff]">Hier</b> · Démo publiée, lien envoyé</li>
              <li><b className="text-[#dbe4ff]">9 déc.</b> · Ajouté depuis l&apos;explorateur</li>
            </ul>
          </div>
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#7d8bbd] uppercase">Note</p>
            <p className="mt-1.5 min-h-[52px] rounded-xl bg-[#081028] p-2.5 text-[12px] leading-snug text-[#eef2ff] ring-1 ring-[#26335f]">
              {typed(NOTE_TEXT, t, NOTE, 28)}
              {t >= NOTE && t < NOTE + 3200 && <Caret />}
            </p>
          </div>
          <p className="flex items-center gap-2 text-[11.5px] text-[#b8c5ee]">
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
            <div key={c} className={`rounded-xl px-2 py-1.5 text-center ring-1 transition-colors duration-500 ${col === i ? "bg-[#17245a] ring-[#3d7bf0]" : "bg-[#0d1536]/95 ring-[#26335f]"}`}>
              <p className="truncate text-[11px] font-bold text-[#9fb0e6]">{c}</p>
              <p className="text-[15px] font-bold text-[#f2f5ff] tabular-nums">{OTHERS.filter(([, k]) => k === i).length + (col === i ? 1 : 0)}</p>
            </div>
          ))}
          <span
            className={`col-span-4 mt-1 block h-[22px] rounded-full bg-[#3d7bf0] px-2 text-center text-[11px] leading-[22px] font-semibold text-[#fff] shadow-[0_6px_16px_-6px_rgb(61_123_240/0.9)] transition-[margin] duration-700 ${flash ? "ring-2 ring-emerald-300" : ""}`}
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
          className={`absolute rounded-2xl ring-1 transition-colors duration-500 ${col === i ? "bg-[#131e4a] ring-[#3d7bf0]/60" : "bg-[#0b1233]/80 ring-[#26335f]"}`}
          style={{ left: colX(i), top: 104, width: colW, height: 300 }}
        >
          <p className="flex items-center justify-between px-3 pt-2.5 text-[11px] font-bold tracking-wide text-[#9fb0e6] uppercase">
            {c}
            <span className="text-[#6f7eb0] tabular-nums">{OTHERS.filter(([, k]) => k === i).length + (col === i ? 1 : 0)}</span>
          </p>
        </div>
      ))}
      {OTHERS.map(([name, k]) => {
        const row = OTHERS.filter(([, kk]) => kk === k).findIndex(([n]) => n === name) + (col === k ? 1 : 0);
        return (
          <div
            key={name}
            className="absolute rounded-xl bg-[#121b44] px-2.5 py-2 ring-1 ring-[#2a3768] transition-[top] duration-700 ease-[cubic-bezier(.3,.7,.2,1)]"
            style={{ left: colX(k) + 6, top: cardY(row), width: colW - 12 }}
          >
            <p className="truncate text-[11.5px] font-semibold text-[#dbe4ff]">{name}</p>
            <p className="text-[10px] text-[#7d8bbd]">{k === 0 ? "À appeler" : k === 3 ? "Décision cette semaine" : "Rappel prévu"}</p>
          </div>
        );
      })}
      <div
        className={`absolute z-10 rounded-xl bg-[#1b2a66] px-2.5 py-2 ring-2 transition-[left,box-shadow] duration-700 ease-[cubic-bezier(.3,.7,.2,1)] ${flash ? "ring-emerald-300 shadow-[0_0_24px_-4px_rgb(52_211_153/0.7)]" : "ring-[#3d7bf0] shadow-[0_12px_28px_-10px_rgb(61_123_240/0.9)]"}`}
        style={{ left: colX(col) + 6, top: cardY(0), width: colW - 12 }}
      >
        <p className="truncate text-[11.5px] font-bold text-[#fff]">{SHOP.name}</p>
        <p className="text-[10px] text-[#b9cffc]">{col === 0 ? "Démo envoyée" : col === 1 ? "RDV jeudi 10:00" : "Devis à préparer"}</p>
      </div>

      {/* Carte et agenda */}
      <div className="absolute overflow-hidden rounded-2xl ring-1 ring-[#26335f]" style={{ left: 16, top: 420, width: 264, height: 124 }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_40%,#17245a,#0a1030)]" />
        <svg viewBox="0 0 264 124" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d="M70 -5C90 40 110 70 120 130" stroke="#3d7bf0" strokeOpacity=".5" strokeWidth="7" fill="none" />
          <path d="M190 -5C160 40 140 80 130 130" stroke="#3d7bf0" strokeOpacity=".5" strokeWidth="9" fill="none" />
          {[[60, 40, "#fb7185"], [150, 60, "#34d399"], [95, 85, "#34d399"], [200, 35, "#9dbcfa"], [180, 95, "#fbbf24"], [118, 30, "#3d7bf0"]].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r={i === 5 ? 6 : 4.5} fill={c as string} stroke="#0b1230" strokeWidth="1.5" />
          ))}
        </svg>
        <p className="absolute top-2 left-3 text-[11px] font-semibold text-[#dbe4ff]">Carte des prospects</p>
      </div>
      <div className="absolute" style={{ left: 292, top: 420, width: 268, height: 124 }}>
        <Panel className="h-full p-3">
          <p className="text-[11px] font-semibold text-[#dbe4ff]">Agenda de la semaine</p>
          <ul className="mt-2 space-y-1.5 text-[11.5px] text-[#b8c5ee]">
            <li className="flex justify-between"><span>Mardi 14:30 · Salon des Canuts</span><span className="text-[#6f7eb0]">Appel</span></li>
            {t >= MOVE1 && (
              <li className="hw-pop flex justify-between rounded-md bg-[#3d7bf0]/20 px-1.5 py-0.5 text-[#eef2ff]"><span>Jeudi 10:00 · {SHOP.name}</span><span className="text-[#b9cffc]">RDV</span></li>
            )}
            <li className="flex justify-between"><span>Vendredi 9:00 · Coupe &amp; Rasoir</span><span className="text-[#6f7eb0]">Relance</span></li>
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
