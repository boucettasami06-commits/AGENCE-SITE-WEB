"use client";

import { Badge, Btn, Glyph, Caret, Cursor, Orbit, Panel, SHOP, typed, type Key, type SceneProps } from "./kit";
import { useTourNumbers } from "./numbers";

export const PROSPECTION_MS = 13000;

type Kind = "none" | "site" | "ok";
/** Commerces fictifs de la recherche. x / y : position sur la carte, en %. */
const SHOPS: { name: string; kind: Kind; zip: string; x: number; y: number }[] = [
  { name: SHOP.name, kind: "site", zip: "69001", x: 47, y: 31 },
  { name: "L'Atelier du Rasoir", kind: "none", zip: "69002", x: 57, y: 53 },
  { name: "Barbe Rouge Saint-Jean", kind: "none", zip: "69005", x: 37, y: 57 },
  { name: "Coupe & Rasoir Bellecour", kind: "site", zip: "69002", x: 51, y: 69 },
  { name: "Salon des Canuts", kind: "none", zip: "69004", x: 41, y: 19 },
  { name: "Maison Ferrand", kind: "ok", zip: "69006", x: 70, y: 39 },
  { name: "Le Fauteuil Guillotière", kind: "ok", zip: "69007", x: 67, y: 76 },
  { name: "Barbershop Part-Dieu", kind: "ok", zip: "69003", x: 79, y: 55 },
];
const PIN: Record<Kind, string> = { none: "#34d399", site: "#fb7185", ok: "#94a3b8" };
const LABEL: Record<Kind, { tone: "green" | "red" | "gray"; text: string }> = {
  none: { tone: "green", text: "Aucun site détecté" },
  site: { tone: "red", text: "Site à améliorer" },
  ok: { tone: "gray", text: "Site correct" },
};

// Instants clés (ms).
const SEARCH = 3000;
const RESULTS = 4200;
const FILTER = 6000;
const SELECT = 7600;
const SAVE = 10500;

/** Plan stylisé : rues, Saône et Rhône, presqu'île. */
function CityMap() {
  return (
    <svg viewBox="0 0 520 520" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="tour-map-glow" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#241f58" />
          <stop offset="1" stopColor="#0c1022" />
        </radialGradient>
      </defs>
      <rect width="520" height="520" fill="url(#tour-map-glow)" />
      <g stroke="#2d3560" strokeOpacity=".55" strokeWidth="1.2">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${i * 40 + 12}H520`} />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <path key={`v${i}`} d={`M${i * 40 + 6} 0V520`} />
        ))}
      </g>
      <g stroke="#2d3560" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M30 120C140 150 260 150 400 90" />
        <path d="M90 470C170 380 300 360 470 400" />
        <path d="M330 20C320 160 360 300 340 520" />
      </g>
      {/* Saône puis Rhône, qui se rejoignent au sud de la presqu'île */}
      <path d="M150 -10C180 80 200 140 230 210C255 270 245 330 262 400C270 440 280 480 290 530" stroke="#7657ff" strokeOpacity=".55" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M420 -10C380 90 330 150 310 230C292 300 300 360 282 420C276 450 282 490 290 530" stroke="#7657ff" strokeOpacity=".55" strokeWidth="18" fill="none" strokeLinecap="round" />
      <g fill="#bcc1e0" fillOpacity=".55" fontSize="13" fontWeight="600" fontFamily="inherit">
        <text x="200" y="88">Croix-Rousse</text>
        <text x="236" y="300">Presqu&apos;île</text>
        <text x="372" y="250">Part-Dieu</text>
        <text x="90" y="330">Vieux Lyon</text>
      </g>
    </svg>
  );
}

export function SceneProspection({ t, compact }: SceneProps) {
  const ville = typed("Lyon", t, 600, 6);
  const metier = typed("Barbier", t, 1500, 9);
  const loading = t >= SEARCH && t < RESULTS;
  const results = t >= RESULTS;
  const filtered = t >= FILTER;
  const selected = t >= SELECT;
  const saved = t >= SAVE;
  const list = filtered ? SHOPS.filter((s) => s.kind === "site") : SHOPS.filter((s) => s.kind !== "ok").slice(0, 3);
  const target = SHOPS[0];

  // Positions (zone de contenu) des éléments que le curseur vient cliquer.
  const L = compact
    ? { form: { x: 12, y: 12, w: 356, h: 154 }, map: { x: 12, y: 176, w: 356, h: 148 }, res: { x: 12, y: 334 }, btn: [279, 121], chip: [228, 377], item: [190, 427], card: { x: 12, y: 372, w: 356, h: 216 }, save: [93, 555] }
    : { form: { x: 16, y: 16, w: 300, h: 226 }, map: { x: 332, y: 16, w: 516, h: 528 }, res: { x: 16, y: 252 }, btn: [166, 204], chip: [232, 295], item: [166, 346], card: { x: 352, y: 322, w: 476, h: 204 }, save: [433, 493] };

  const keys: Key[] = [
    { at: 300, x: L.btn[0] + 70, y: L.btn[1] - 60 },
    { at: SEARCH - 700, x: L.btn[0], y: L.btn[1], click: true },
    { at: FILTER - 700, x: L.chip[0], y: L.chip[1], click: true },
    { at: SELECT - 700, x: L.item[0], y: L.item[1], click: true },
    { at: SAVE - 700, x: L.save[0], y: L.save[1], click: true },
    { at: SAVE + 900, x: L.save[0] + 120, y: L.save[1] - 90 },
  ];

  const field = "flex h-[34px] items-center rounded-lg bg-[#0c1022] px-2.5 text-[13px] text-[#f4f5ff] ring-1 ring-[#a3a9dc]/16";
  const label = "mb-1 block text-[10px] font-medium text-[#a3a9c9]";

  return (
    <div className="relative h-full w-full">
      {/* Recherche */}
      <div className="absolute" style={{ left: L.form.x, top: L.form.y, width: L.form.w, height: L.form.h }}>
        <Panel className="h-full p-3.5">
          {!compact && <p className="mb-2.5 text-[13px] font-semibold text-[#f4f5ff]">Où cherchez-vous vos clients ?</p>}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <span className={label}>Pays</span>
              <span className={field}>France</span>
            </div>
            <div>
              <span className={label}>Ville</span>
              <span className={field}>
                {ville}
                {t > 400 && t < 1500 && <Caret />}
              </span>
            </div>
          </div>
          <div className={compact ? "mt-1.5 grid grid-cols-[1fr_auto] items-end gap-2.5" : "mt-2"}>
            <div>
              <span className={label}>Type de commerce</span>
              <span className={field}>
                {metier}
                {t >= 1500 && t < SEARCH - 300 && <Caret />}
              </span>
            </div>
            <Btn primary className={`${compact ? "h-[34px] w-[150px]" : "mt-3 h-9 w-full"} ${loading ? "opacity-70" : ""}`}>
              {loading ? "Recherche…" : "Rechercher"}
            </Btn>
          </div>
        </Panel>
      </div>

      {/* Résultats */}
      <div className="absolute" style={{ left: L.res.x, top: L.res.y, width: compact ? 356 : 300 }}>
        {loading && (
          <div className="flex items-center gap-3 px-1 pt-3">
            <Orbit size={30} />
            <p className="text-[13px] font-semibold text-[#dfe2f8]">Nous sommes en train de chercher des prospects…</p>
          </div>
        )}
        {results && (
          <div className="hw-pop">
            <p className="px-1 text-[13px] font-semibold text-[#f4f5ff]">
              8 barbiers autour de Lyon <span className="font-normal text-[#a3a9c9]">· 5 opportunités</span>
            </p>
            <div className="relative mt-2.5 h-[26px] text-[11.5px] font-semibold">
              {[
                ["Tous 8", 0, 56, !filtered],
                ["Sans site 3", 62, 84, false],
                ["Site à améliorer 2", 152, 128, filtered],
              ].map(([txt, left, w, on]) => (
                <span
                  key={txt as string}
                  className={`absolute top-0 flex h-[26px] items-center justify-center rounded-[7px] ring-1 transition-colors duration-300 ${on ? "bg-[#7657ff] text-[#fff] ring-[#b9adff]/50" : "bg-[#1a2142] text-[#bcc1e0] ring-[#a3a9dc]/16"}`}
                  style={{ left: left as number, width: w as number }}
                >
                  {txt}
                </span>
              ))}
            </div>
            <ul className="mt-2.5 space-y-2">
              {list.map((s, i) => {
                const on = selected && s.name === target.name;
                return (
                  <li
                    key={s.name}
                    className={`hw-pop rounded-[9px] px-3 transition-[background-color,box-shadow] duration-300 py-2 ${on ? "bg-[#241f58] shadow-[0_0_0_2px_#7657ff]" : "bg-[#10162b]/95 ring-1 ring-[#a3a9dc]/16"}`}
                    style={{ animationDelay: `${i * 70}ms` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#f4f5ff]">{s.name}</p>
                      <Badge tone={LABEL[s.kind].tone}>{LABEL[s.kind].text}</Badge>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#a3a9c9]">
                      Barbier · {s.zip} Lyon{s.name === target.name ? ` · ${SHOP.phone}` : ""}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Carte */}
      <div className="absolute overflow-hidden rounded-[13px] ring-1 ring-[#a3a9dc]/16" style={{ left: L.map.x, top: L.map.y, width: L.map.w, height: L.map.h }}>
        <div
          className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(.3,.7,.2,1)]"
          style={{ transform: selected ? "scale(1.45)" : "none", transformOrigin: `${target.x}% ${target.y}%` }}
        >
          <CityMap />
          {results &&
            SHOPS.map((s, i) => {
              const dim = filtered && s.kind !== "site";
              const on = selected && s.name === target.name;
              return (
                <span
                  key={s.name}
                  className="hw-drop absolute -translate-x-1/2 -translate-y-full transition-opacity duration-500"
                  style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${i * 110}ms`, opacity: dim ? 0.22 : 1 }}
                >
                  {on && <span className="hw-ring absolute top-[40%] left-1/2 h-10 w-10 rounded-full border-2 border-[#fb7185]" />}
                  <svg viewBox="0 0 24 32" className={`relative ${on ? "h-8 w-6" : "h-6 w-[18px]"} drop-shadow-[0_4px_6px_rgb(0_0_0/0.5)] transition-all`}>
                    <path d="M12 31C12 31 2 19.5 2 11.5a10 10 0 1 1 20 0C22 19.5 12 31 12 31Z" fill={PIN[s.kind]} />
                    <circle cx="12" cy="11.5" r="4" fill="#10162b" fillOpacity=".55" />
                  </svg>
                </span>
              );
            })}
        </div>
        {!compact && results && (
          <div className="hw-pop absolute top-3 left-3 flex gap-1.5">
            <Badge tone="green">● Aucun site</Badge>
            <Badge tone="red">● Site à améliorer</Badge>
            <Badge tone="gray">● Site correct</Badge>
          </div>
        )}
      </div>

      {/* Fiche du commerce sélectionné */}
      {selected && (
        <div className="hw-pop absolute" style={{ left: L.card.x, top: L.card.y, width: L.card.w, height: L.card.h }}>
          <div className="flex h-full flex-col rounded-[13px] bg-[#10162b]/[0.97] p-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] ring-1 ring-[#7657ff]/50">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[16px] font-bold text-[#f4f5ff]">{SHOP.name}</p>
                <p className="mt-0.5 truncate text-[12px] text-[#a3a9c9]">Barbier · {SHOP.street}, {SHOP.city}</p>
              </div>
              <Badge tone="red">Site à améliorer</Badge>
            </div>
            <div className={`mt-3 grid gap-x-4 gap-y-1.5 text-[12px] ${compact ? "grid-cols-1" : "grid-cols-2"}`}>
              <p className="text-[#bcc1e0]"><Glyph name="tel" /><span className="font-semibold text-[#f4f5ff]">{SHOP.phone}</span></p>
              <p className="truncate text-[#bcc1e0]"><Glyph name="web" />{SHOP.oldSite} <span className="text-rose-300">· pas adapté au mobile</span></p>
              {!compact && <p className="text-[#bcc1e0]"><Glyph name="lieu" />Source : registre des entreprises</p>}
              <p className="text-[#bcc1e0]">
                Potentiel estimé : <PriceSlot />
              </p>
            </div>
            <div className="mt-auto flex gap-2">
              <Btn done={saved} className="h-[34px] w-[130px]">{saved ? "Enregistré ✓" : "Enregistrer"}</Btn>
              <Btn primary className="h-[34px] w-[130px]">Créer le site</Btn>
            </div>
          </div>
        </div>
      )}

      <Cursor keys={keys} t={t} />
    </div>
  );
}

/** Fourchette de prix : fournie par la page, pour rester identique au reste de l'accueil. */
function PriceSlot() {
  const { price } = useTourNumbers();
  return <span className="font-semibold text-emerald-300">{price}</span>;
}
