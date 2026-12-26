import type { Doc, Prospect, Reminder } from "./types";

export type EntryKind = "appel" | "document" | "relance";
export interface Entry {
  at: string;
  kind: EntryKind;
  title: string;
  detail: string;
  prospectId: string | null;
  prospect: string;
  href: string | null;
}

/**
 * Historique des échanges, du plus récent au plus ancien, à partir de ce qui est réellement enregistré :
 * appels et notes, devis et factures (envoi, acceptation, paiement), relances faites.
 * Partagé par « Communications » et la chronologie du tableau de bord.
 */
export function historyEntries(prospects: Prospect[], docs: Doc[], reminders: Reminder[]): Entry[] {
  const byId = new Map(prospects.map((p) => [p.id, p]));
  const entries: Entry[] = [];

  for (const p of prospects) {
    for (const c of p.calls ?? []) {
      if (!c.at) continue;
      entries.push({ at: c.at, kind: "appel", title: c.result || "Note", detail: [c.note, c.by && `par ${c.by}`].filter(Boolean).join(" · "), prospectId: p.id, prospect: p.name, href: `/app/prospects/${p.id}` });
    }
  }
  for (const d of docs) {
    const p = d.prospectId ? byId.get(d.prospectId) : undefined;
    const label = `${d.kind === "devis" ? "Devis" : "Facture"} ${d.number}`;
    const base = { kind: "document" as const, prospectId: d.prospectId, prospect: p?.name ?? d.data.client.name ?? "Sans commerce", href: `/app/documents/${d.id}` };
    if (d.data.sentAt) entries.push({ ...base, at: d.data.sentAt, title: `${label} marqué envoyé`, detail: `${d.total.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}` });
    if (d.data.acceptedAt) entries.push({ ...base, at: d.data.acceptedAt, title: `${label} accepté en ligne`, detail: d.data.acceptedBy ? `Bon pour accord de ${d.data.acceptedBy}` : "" });
    if (d.data.paidAt) entries.push({ ...base, at: d.data.paidAt, title: `${label} payée`, detail: "" });
  }
  for (const r of reminders) {
    if (!r.done || !r.doneAt) continue;
    const p = r.prospectId ? byId.get(r.prospectId) : undefined;
    entries.push({ at: r.doneAt, kind: "relance", title: r.title, detail: r.autoKey ? "Rappel créé par une automatisation" : r.type, prospectId: r.prospectId, prospect: p?.name ?? "Sans commerce", href: r.prospectId ? `/app/prospects/${r.prospectId}` : null });
  }
  entries.sort((a, b) => b.at.localeCompare(a.at));
  return entries;
}
