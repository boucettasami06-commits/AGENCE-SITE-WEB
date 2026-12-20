"use client";

import { defaultMessage } from "@/lib/message";
import { Badge, Btn, Caret, Cursor, Panel, SHOP, typed, type Key, type SceneProps } from "./kit";

export const MESSAGES_MS = 15000;

const TYPE_START = 400;
const CPS = 95;
const SIGN = 7000;
const COPY = 9600;
const RULES = 10800;

const SIGN_FROM = "[Votre prénom] — [votre téléphone]";
const SIGN_TO = "Camille — 06 39 98 41 27";

/** Le vrai message de départ de Websolt (prospect qui a déjà un site), sans la signature. */
const FULL = defaultMessage({ name: SHOP.name, website: `https://${SHOP.oldSite}`, city: "Lyon" }, `https://${SHOP.demo}`);
const BODY = FULL.slice(0, FULL.lastIndexOf("\n")).trimEnd();
const TYPE_END = TYPE_START + (BODY.length / CPS) * 1000;

/** Relances automatiques réellement proposées (réglables dans l'application). */
const RULE_LIST: [string, string][] = [
  ["Relancer un devis envoyé sans réponse", "après 4 jours"],
  ["Affaire chaude sans prochaine étape", "après 10 jours"],
  ["Relancer une facture en retard", "1 jour après l'échéance"],
  ["Démarrer un projet payé", "demander photos, logo et textes"],
];

export function SceneMessages({ t, compact }: SceneProps) {
  const body = typed(BODY, t, TYPE_START, CPS);
  const signing = t >= SIGN;
  const sign = signing ? typed(SIGN_TO, t, SIGN + 300, 16) : t >= TYPE_END ? SIGN_FROM : "";
  const copied = t >= COPY;
  const rules = t >= RULES;
  // Champs de la fiche repris dans le message : ils s'allument quand ils y entrent.
  const used = (s: string) => body.includes(s);
  const fields: [string, string, boolean][] = [
    ["Commerce", SHOP.name, used(SHOP.name)],
    ["Ville", "Lyon", body.length > 40],
    ["Site actuel", SHOP.oldSite, body.length > 60],
    ["Lien de la démo", SHOP.demo, used("websolt.app/s/")],
  ];

  const comp = compact ? { x: 12, y: 204, w: 356, h: 384 } : { x: 332, y: 16, w: 516, h: 528 };
  // Ligne de la signature, sous « Bien cordialement, ».
  const signPos = compact ? [comp.x + 90, comp.y + 300] : [430, 377];
  const copyPos = [comp.x + 16 + 80, comp.y + comp.h - 16 - 18];
  const keys: Key[] = [
    { at: 1200, x: comp.x + comp.w - 80, y: comp.y + 120 },
    { at: SIGN - 700, x: signPos[0], y: signPos[1], click: true },
    { at: COPY - 700, x: copyPos[0], y: copyPos[1], click: true },
    { at: COPY + 700, x: copyPos[0] + 160, y: copyPos[1] - 40, hide: true },
  ];

  const fieldList = (
    <ul className={compact ? "grid grid-cols-2 gap-1.5" : "mt-3 space-y-2"}>
      {fields.map(([k, v, on]) => (
        <li key={k} className={`rounded-xl px-2.5 py-1.5 ring-1 transition-all duration-500 ${on ? "bg-[#3d7bf0]/15 ring-[#3d7bf0]/50" : "bg-[#0a1130] ring-[#26335f]"}`}>
          <p className="text-[10px] font-bold tracking-[0.08em] text-[#7d8bbd] uppercase">{k}</p>
          <p className={`truncate text-[12px] font-semibold transition-colors ${on ? "text-[#eef2ff]" : "text-[#6f7eb0]"}`}>
            {on ? "✓ " : ""}
            {v}
          </p>
        </li>
      ))}
    </ul>
  );

  const ai = (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0a1130] px-3 py-2 opacity-80 ring-1 ring-[#26335f]">
      <span className="text-[12px] font-semibold text-[#b8c5ee]">✨ Reformuler avec l&apos;IA</span>
      <Badge tone="violet">Bientôt</Badge>
    </div>
  );

  return (
    <div className="relative h-full w-full">
      {compact ? (
        <div className="absolute" style={{ left: 12, top: 12, width: 356 }}>
          <Panel className="space-y-2 p-3">
            <p className="text-[12.5px] font-semibold text-[#eef2ff]">Préparé depuis la fiche du prospect</p>
            {fieldList}
            {ai}
          </Panel>
        </div>
      ) : (
        <div className="absolute space-y-3" style={{ left: 16, top: 16, width: 300 }}>
          <Panel className="p-4">
            <p className="text-[13.5px] font-semibold text-[#eef2ff]">Préparé depuis la fiche</p>
            <p className="mt-0.5 text-[11.5px] text-[#8e9ccb]">Websolt remplit le message avec les informations du prospect.</p>
            {fieldList}
          </Panel>
          {ai}
          <Panel className="p-3">
            <p className="text-[12px] font-semibold text-[#dbe4ff]">Script d&apos;appel · Salons</p>
            <p className="mt-1 text-[11px] leading-snug text-[#8e9ccb]">Accroche, problèmes à faire confirmer et arguments, adaptés au métier.</p>
          </Panel>
        </div>
      )}

      {/* Rédaction du message */}
      <div className="absolute" style={{ left: comp.x, top: comp.y, width: comp.w, height: comp.h }}>
        <Panel className="relative flex h-full flex-col p-4">
          <div className="flex items-center justify-between">
            <p className="text-[14px] font-semibold text-[#eef2ff]">Message de prospection</p>
            <span className="text-[11px] text-[#8e9ccb]">{SHOP.name}</span>
          </div>
          {!compact && <p className="mt-0.5 text-[11.5px] text-[#8e9ccb]">Modifiez-le librement, copiez-le, puis envoyez-le vous-même (e-mail, SMS, messagerie).</p>}
          <div className={`mt-3 flex-1 overflow-hidden rounded-xl bg-[#081028] p-3 ring-1 ring-[#26335f] ${compact ? "text-[10.5px] leading-[1.42]" : "text-[12.5px] leading-[1.55]"} text-[#e6ebff]`}>
            <p className="whitespace-pre-wrap">
              {body}
              {t >= TYPE_START && t < TYPE_END + 200 && <Caret />}
              {sign && "\n"}
              {/* Signature, modifiée pendant la démo */}
              {sign && (
                <span className={`-mx-1 rounded px-1 transition-colors duration-300 ${signing ? "bg-[#3d7bf0]/25 text-[#fff]" : "text-[#8e9ccb]"}`}>
                  {sign}
                  {signing && t < SIGN + 2200 && <Caret />}
                </span>
              )}
            </p>
          </div>
          <div className="mt-3 flex h-9 items-center gap-2">
            <Btn primary={!copied} done={copied} className="h-full w-[160px]">{copied ? "Message copié ✓" : "Copier le message"}</Btn>
            {copied && <span className="hw-pop text-[11.5px] text-[#b8c5ee]">À coller dans un e-mail, un SMS ou une messagerie.</span>}
          </div>
        </Panel>
      </div>

      {/* Relances automatiques */}
      {rules && (
        <div className="hw-pop absolute z-20" style={compact ? { left: 12, top: 250, width: 356 } : { left: 16, top: 300, width: 300 }}>
          <div className="rounded-2xl bg-[#0b1233]/[0.97] p-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] ring-1 ring-[#3d7bf0]/50">
            <p className="text-[13.5px] font-semibold text-[#eef2ff]">Relances automatiques</p>
            <p className="mt-0.5 text-[11px] text-[#8e9ccb]">Websolt crée le rappel au bon moment : vous ne perdez aucune affaire.</p>
            <ul className="mt-2.5 space-y-2">
              {RULE_LIST.map(([label, when], i) => {
                const on = t >= RULES + 300 + i * 350;
                return (
                  <li key={label} className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[12px] font-semibold text-[#dbe4ff]">{label}</span>
                      <span className="block text-[10.5px] text-[#7d8bbd]">{when}</span>
                    </span>
                    <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-[#3d7bf0]" : "bg-[#26335f]"}`} aria-hidden>
                      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-[#fff] transition-[left] duration-300 ${on ? "left-[18px]" : "left-0.5"}`} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      <Cursor keys={keys} t={t} />
    </div>
  );
}
