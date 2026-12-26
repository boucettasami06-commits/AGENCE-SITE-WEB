"use client";

import { Badge, Btn, CASH_BEFORE, Caret, Cursor, DOMAIN_LINE, Kpi, Panel, SHOP, count, money, money2, seg, typed, type Key, type SceneProps } from "./kit";
import { useTourNumbers } from "./numbers";

export const DEVIS_MS = 16000;

const FILL = 500;
const LINE1 = 1700;
const LINE2 = 2300;
const VAT = 2900;
const TOTALS = 3100;
const NOTES = 4000;
const SEND = 5000;
const CLIENT = 6000;
const SIGN = 6600;
const ACCEPT = 8600;
const INVOICE = 10000;
const PAID = 12000;

export function SceneDevis({ t, compact }: SceneProps) {
  const { site } = useTourNumbers();
  const ht = site + DOMAIN_LINE;
  const vat = Math.round(ht * 20) / 100;
  const ttc = ht + vat;
  const k = seg(t, TOTALS, TOTALS + 800);
  const invoice = t >= INVOICE;
  const paid = t >= PAID;
  const accepted = t >= ACCEPT;
  const sent = t >= SEND;
  const clientView = t >= CLIENT && t < INVOICE - 600;
  const status = paid ? ["Payée", "green"] : invoice ? ["Facture envoyée", "blue"] : accepted ? ["Accepté", "green"] : sent ? ["Envoyé", "blue"] : ["Brouillon", "gray"];

  const side = compact ? { x: 12, y: 352, w: 356, h: 236 } : { x: 552, y: 16, w: 296, h: 250 };
  const cx = side.x + side.w / 2;
  const b1 = [cx, side.y + (compact ? 74 : 138)];
  const b2 = [cx, side.y + (compact ? 116 : 184)];
  const accept = compact ? [190, 554] : [700, 510];
  const keys: Key[] = [
    { at: 800, x: cx + 60, y: side.y + 40 },
    { at: SEND - 700, x: b1[0], y: b1[1], click: true },
    { at: ACCEPT - 700, x: accept[0], y: accept[1], click: true },
    { at: INVOICE - 700, x: b2[0], y: b2[1], click: true },
    { at: INVOICE + 600, x: b2[0] + 80, y: b2[1] + 60, hide: true },
  ];

  const small = compact;
  const doc = (
    <div className={`relative h-full overflow-hidden rounded-2xl bg-[#fff] text-neutral-800 shadow-[0_30px_60px_-24px_rgb(0_0_0/0.9)] ${small ? "p-3.5 text-[10px]" : "p-6 text-[12px]"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`font-bold text-neutral-900 ${small ? "text-[11px]" : "text-[13px]"}`}>Camille Martin</p>
          <p className="text-neutral-500">Création de sites web · Lyon</p>
        </div>
        <div className="text-right">
          <p key={invoice ? "f" : "d"} className={`hw-pop font-extrabold tracking-wide text-[#3f4043] ${small ? "text-[15px]" : "text-[22px]"}`}>{invoice ? "FACTURE" : "DEVIS"}</p>
          <p className="font-semibold text-neutral-500">{invoice ? "F-2026-0008" : "D-2026-0012"}</p>
        </div>
      </div>

      <div className={`mt-3 rounded-lg px-3 py-2 transition-[background-color,box-shadow] duration-700 ${t >= FILL && t < FILL + 1600 ? "bg-[#e6e9f5] shadow-[0_0_0_2px_#9dbcfa]" : "bg-neutral-100"}`}>
        <p className="text-[9.5px] font-bold tracking-wider text-neutral-400 uppercase">Client {t >= FILL && t < FILL + 1600 && <span className="ml-1 text-[#3f4043] normal-case">· repris de la fiche</span>}</p>
        {t >= FILL ? (
          <p className="hw-pop leading-snug">
            <b className="text-neutral-900">{SHOP.name}</b> · {SHOP.contact}
            <br />
            {SHOP.street}, {SHOP.city}
          </p>
        ) : (
          <p className="h-[2.6em]" />
        )}
      </div>

      <table className="mt-3 w-full border-collapse">
        <thead>
          <tr className="border-b border-neutral-200 text-left text-[9.5px] tracking-wider text-neutral-400 uppercase">
            <th className="py-1 font-bold">Désignation</th>
            <th className="py-1 text-right font-bold">Qté</th>
            <th className="py-1 text-right font-bold">Prix HT</th>
          </tr>
        </thead>
        <tbody>
          {t >= LINE1 && (
            <tr className="hw-pop border-b border-neutral-100">
              <td className="py-1.5">Création du site vitrine</td>
              <td className="py-1.5 text-right">1</td>
              <td className="py-1.5 text-right tabular-nums">{money2(site)}</td>
            </tr>
          )}
          {t >= LINE2 && (
            <tr className="hw-pop border-b border-neutral-100">
              <td className="py-1.5">Nom de domaine et hébergement (1 an)</td>
              <td className="py-1.5 text-right">1</td>
              <td className="py-1.5 text-right tabular-nums">{money2(DOMAIN_LINE)}</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-2 ml-auto w-[62%] space-y-0.5 tabular-nums">
        <p className="flex justify-between"><span>Total HT</span><span>{money2(Math.round(ht * k))}</span></p>
        <p className="flex justify-between">
          <span>
            TVA{" "}
            <span className={`rounded px-1 transition-colors duration-500 ${t >= VAT && t < VAT + 1200 ? "bg-[#e6e9f5] text-[#3f4043]" : ""}`}>20 %</span>
          </span>
          <span>{money2(Math.round(vat * k * 100) / 100)}</span>
        </p>
        <p className="mt-1 flex justify-between rounded-md bg-[#252628] px-2 py-1 font-bold text-[#fff]"><span>Total TTC</span><span>{money2(Math.round(ttc * k * 100) / 100)}</span></p>
      </div>

      {t >= NOTES && !small && (
        <p className="hw-pop mt-3 text-neutral-500">{invoice ? "Échéance : à réception. Règlement par virement." : "Acompte de 30 % à la commande. Devis valable 30 jours."}</p>
      )}

      {accepted && !invoice && (
        <span className={`hw-stamp absolute rounded-md border-2 border-emerald-600 px-2 py-0.5 font-extrabold tracking-wide text-emerald-700 uppercase ${small ? "top-[15rem] left-3 text-[9.5px]" : "top-[15.6rem] left-7 text-[13px]"}`}>
          Bon pour accord · {SHOP.contact}
        </span>
      )}
      {paid && (
        <span className={`hw-stamp absolute rounded-md border-2 border-emerald-600 px-2.5 py-0.5 font-extrabold tracking-wide text-emerald-700 uppercase ${small ? "top-[14.8rem] left-6 text-[13px]" : "top-[15.4rem] left-12 text-[18px]"}`}>
          Payée
        </span>
      )}
    </div>
  );

  const kpis = (
    <div className={`grid gap-2 ${compact ? "grid-cols-2" : "grid-cols-1"}`}>
      <Kpi label="Devis acceptés" value={count(2, 3, t, ACCEPT, ACCEPT + 300)} hint="sur 4 envoyés" flash={t >= ACCEPT && t < ACCEPT + 1800} />
      <Kpi label="Encaissé HT" value={money(count(CASH_BEFORE, CASH_BEFORE + ht, t, PAID, PAID + 900))} hint={paid ? "3 factures payées" : "2 factures payées"} flash={t >= PAID && t < PAID + 2200} />
      {!compact && <Kpi label="En attente de paiement" value={money(invoice && !paid ? Math.round(ttc) : 0)} hint="Factures envoyées, TTC" />}
    </div>
  );

  return (
    <div className="relative h-full w-full">
      <div className="absolute" style={compact ? { left: 12, top: 12, width: 356, height: 330 } : { left: 16, top: 16, width: 520, height: 528 }}>
        {doc}
      </div>

      <div className="absolute" style={{ left: side.x, top: side.y, width: side.w, height: side.h }}>
        <Panel className="relative h-full p-4">
          <div className="flex items-center justify-between">
            <p className="text-[13.5px] font-semibold text-[#ecf0fc]">{invoice ? "Facture" : "Devis"} · {SHOP.name}</p>
            <Badge tone={status[1] as "green" | "blue" | "gray"}>{status[0]}</Badge>
          </div>
          {!compact && <p className="mt-1 text-[11.5px] text-[#999ba3]">Prérempli avec vos coordonnées et celles du commerce.</p>}
          <span className="absolute" style={{ left: 16, top: b1[1] - side.y - 18, width: side.w - 32, height: 36 }}>
            <Btn primary={!sent} done={sent} className="h-full w-full">{sent ? `✓ Lien envoyé à ${SHOP.contact.split(" ")[0]}` : "Envoyer par e-mail"}</Btn>
          </span>
          <span className="absolute" style={{ left: 16, top: b2[1] - side.y - 18, width: side.w - 32, height: 36 }}>
            <Btn primary={accepted && !invoice} done={invoice} className={`h-full w-full ${accepted ? "" : "opacity-50"}`}>{invoice ? "✓ Facture créée" : "Transformer en facture"}</Btn>
          </span>
          {paid && !compact && <p className="hw-pop absolute left-4 text-[12px] font-semibold text-emerald-300" style={{ top: b2[1] - side.y + 28 }}>Paiement reçu · statut « Payée »</p>}
          {compact && invoice && <div className="hw-pop absolute inset-x-4 bottom-4">{kpis}</div>}
        </Panel>
      </div>

      {!compact && !clientView && t >= INVOICE - 600 && (
        <div className="hw-pop absolute" style={{ left: 552, top: 280, width: 296 }}>{kpis}</div>
      )}
      {!compact && t < CLIENT && (
        <div className="absolute" style={{ left: 552, top: 280, width: 296 }}>
          <div className="grid grid-cols-1 gap-2 opacity-60">
            <Kpi label="Devis acceptés" value="2" hint="sur 4 envoyés" />
            <Kpi label="Encaissé HT" value={money(CASH_BEFORE)} hint="2 factures payées" />
          </div>
        </div>
      )}

      {/* Ce que voit le commerçant : il accepte le devis en ligne */}
      {clientView && (
        <div className="hw-pop absolute z-20" style={compact ? { left: 12, top: 352, width: 356, height: 236 } : { left: 552, top: 280, width: 296, height: 264 }}>
          <div className="flex h-full flex-col rounded-2xl bg-[#f4f8ff] p-4 text-neutral-800 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9)] ring-2 ring-[#9dbcfa]">
            <p className="text-[10px] font-bold tracking-wider text-[#3f4043] uppercase">Vue du commerçant</p>
            <p className="mt-1 text-[13px] font-bold text-neutral-900">Devis D-2026-0012 · {money2(ttc)} TTC</p>
            <p className="mt-0.5 text-[11px] text-neutral-500">Pour accepter, saisissez votre nom : « Bon pour accord ».</p>
            <p className="mt-2.5 rounded-lg bg-neutral-100 px-3 py-2 text-[13px] font-semibold text-neutral-900 ring-1 ring-neutral-200">
              {typed(SHOP.contact, t, SIGN, 10)}
              {t >= SIGN - 300 && t < ACCEPT && <Caret />}
            </p>
            <span className={`mt-auto flex h-9 items-center justify-center rounded-xl text-[13px] font-semibold transition-colors ${accepted ? "bg-emerald-600 text-[#fff]" : "bg-[#3d7bf0] text-[#fff]"}`}>
              {accepted ? "✓ Devis accepté" : "Accepter le devis"}
            </span>
          </div>
        </div>
      )}
      <Cursor keys={keys} t={t} />
    </div>
  );
}
