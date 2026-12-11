import type { Doc, DocData, DocIssuer, DocKind, DocLine, DocParty, DocStatus } from "./types";

export const DOC_LABEL: Record<DocKind, string> = { devis: "Devis", facture: "Facture" };

export const DOC_STATUS: Record<DocStatus, string> = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  accepte: "Accepté",
  refuse: "Refusé",
  paye: "Payée",
};

export const DOC_STATUS_STYLE: Record<DocStatus, string> = {
  brouillon: "bg-encre-100 text-encre-700",
  envoye: "bg-cuivre-100 text-cuivre-800",
  accepte: "bg-sauge-100 text-sauge",
  refuse: "bg-alerte/15 text-alerte",
  paye: "bg-sauge-100 text-sauge",
};

const round = (n: number) => Math.round(n * 100) / 100;

export function totals(d: Pick<DocData, "lines" | "vatRate">) {
  const ht = round(d.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0));
  const vat = round((ht * d.vatRate) / 100);
  return { ht, vat, ttc: round(ht + vat) };
}

export const money = (n: number) =>
  n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

export const frDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const docNumber = (kind: DocKind, year: number, seq: number) =>
  `${kind === "devis" ? "D" : "F"}-${year}-${String(seq).padStart(4, "0")}`;

export const EMPTY_ISSUER: DocIssuer = { name: "", address: "", postalCode: "", city: "", email: "", phone: "", siret: "", vatNumber: "", iban: "" };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown, min: number, max: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : 0;
};
const date = (v: unknown, fallback: string) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : fallback);

function party(v: unknown): DocParty {
  const p = (v ?? {}) as Record<string, unknown>;
  return {
    name: str(p.name, 120),
    address: str(p.address, 160),
    postalCode: str(p.postalCode, 10),
    city: str(p.city, 80),
    email: str(p.email, 120),
    phone: str(p.phone, 30),
    siret: str(p.siret, 20),
  };
}

export function cleanIssuer(v: unknown): DocIssuer {
  const p = (v ?? {}) as Record<string, unknown>;
  return { ...party(p), vatNumber: str(p.vatNumber, 20), iban: str(p.iban, 40) };
}

/** Les coordonnées de l'entreprise suffisent-elles pour émettre un document ? */
export const issuerReady = (i: DocIssuer | null | undefined) => Boolean(i && i.name.trim() && i.address.trim() && i.city.trim() && i.siret.trim());

/** Nettoie un contenu venu du navigateur (longueurs, nombres, dates). */
export function cleanDocData(input: unknown, previous?: DocData): DocData {
  const d = (input ?? {}) as Record<string, unknown>;
  const issuer = d.issuer;
  const lines: DocLine[] = (Array.isArray(d.lines) ? d.lines : [])
    .slice(0, 40)
    .map((l) => {
      const x = (l ?? {}) as Record<string, unknown>;
      return { label: str(x.label, 300), qty: round(num(x.qty, 0, 100000)), unitPrice: round(num(x.unitPrice, -1000000, 1000000)) };
    });
  const issuedAt = date(d.issuedAt, today());
  return {
    issuer: cleanIssuer(issuer),
    client: party(d.client),
    lines,
    vatRate: [0, 5.5, 10, 20].includes(Number(d.vatRate)) ? Number(d.vatRate) : 0,
    notes: str(d.notes, 2000),
    issuedAt,
    dueAt: date(d.dueAt, addDays(issuedAt, 30)),
    // Ces champs ne viennent jamais du navigateur.
    fromQuote: previous?.fromQuote ?? null,
    acceptedBy: previous?.acceptedBy ?? null,
    acceptedAt: previous?.acceptedAt ?? null,
  };
}

/** Ce qui manque pour qu'un document soit conforme avant envoi. */
export function missingMentions(doc: Pick<Doc, "kind" | "data">): string[] {
  const { issuer, client, lines } = doc.data;
  const out: string[] = [];
  if (!issuer.name.trim()) out.push("votre nom ou raison sociale");
  if (!issuer.address.trim() || !issuer.city.trim()) out.push("votre adresse");
  if (!issuer.siret.trim()) out.push("votre numéro SIRET");
  if (!client.name.trim()) out.push("le nom du client");
  if (!lines.some((l) => l.label.trim() && l.qty > 0)) out.push("au moins une ligne");
  if (doc.data.vatRate > 0 && !issuer.vatNumber.trim()) out.push("votre numéro de TVA");
  return out;
}

export const canEdit = (doc: Pick<Doc, "status">) => doc.status === "brouillon";
