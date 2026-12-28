import type { Line, Mockup, Place, Script } from "./types";

/** Variables d'un script : l'identité vient de la fiche, jamais du texte. */
export interface Vars { etablissement: string; contact: string; nom_gerant: string; ville: string; prospecteur: string }
export const placeVars = (p: Pick<Place, "name" | "manager_first" | "manager_last" | "city"> | null | undefined, caller = "Sami"): Vars => ({
  etablissement: p?.name ?? "", contact: p?.manager_first ?? "", nom_gerant: p?.manager_last ?? "", ville: p?.city ?? "", prospecteur: caller,
});
const EMPTY: Vars = { etablissement: "[nom du commerce]", contact: "[prénom]", nom_gerant: "[nom]", ville: "[ville]", prospecteur: "[votre prénom]" };
export const fill = (text: string, v: Partial<Vars>) => text.replace(/\{(\w+)\}/g, (m, k: string) => (k in EMPTY ? v[k as keyof Vars]?.trim() || EMPTY[k as keyof Vars] : m));
/** Variables inconnues d'un script (faute de frappe dans une accolade). */
export const unknownVars = (lines: Line[]) => [...new Set(lines.flatMap((l) => [...l.text.matchAll(/\{([^}]*)\}/g)].map((m) => m[1]).filter((k) => !(k in EMPTY))))];

/** Découpe les longues répliques en interventions courtes, sans couper une phrase : une seule idée à l'écran. */
export const blocks = (lines: string[], max = 95) => lines.flatMap((l) => {
  const out: string[] = [];
  for (const s of l.match(/.+?(?:[.!?…]+\s+|$)/g) ?? [l]) {
    const last = out.at(-1);
    if (last !== undefined && (last + s).trim().length <= max) out[out.length - 1] = last + s;
    else out.push(s);
  }
  return out.map((s) => s.trim()).filter(Boolean);
});

export const seconds = (n: number) => (n < 60 ? `${n} s` : `${Math.floor(n / 60)} min${n % 60 ? ` ${String(n % 60).padStart(2, "0")}` : ""}`);
/** Durée parlée, à environ 2,6 mots par seconde. */
export const spoken = (lines: Line[]) => Math.max(10, Math.round(lines.filter((l) => l.who !== "j").reduce((n, l) => n + l.text.split(/\s+/).length, 0) / 2.6));

/** Ce qui diffère entre une maquette et la fiche de son établissement (la fiche fait référence). */
export function mockupDrift(p: Place, m: Pick<Mockup, "content">): { label: string; mockup: string; place: string }[] {
  const c = m.content;
  return ([["Nom", c.businessName, p.name], ["Adresse", c.contact.address, p.address], ["Code postal", c.contact.postalCode, p.postal_code], ["Ville", c.contact.city, p.city], ["Téléphone", c.contact.phone, p.phone], ["E-mail", c.contact.email, p.email]] as const)
    .filter(([, a, b]) => (a ?? "") !== b).map(([label, mockup, place]) => ({ label, mockup: mockup ?? "", place }));
}
/** Noms de la fiche écrits en dur dans un script : ils ne suivront pas une modification. */
export const hardNames = (p: Place, s: Pick<Script, "lines">) => [p.name, p.manager_first, p.manager_last].filter((n) => n.length > 2 && s.lines.some((l) => l.text.includes(n)));

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const time = (t: string) => { const m = /^(\d{1,2})[:h](\d{2})?$/.exec(t.trim()); return m && Number(m[1]) < 25 ? `${m[1].padStart(2, "0")}:${m[2] ?? "00"}` : null; };
/** Horaires écrits en clair → horaires du site. Null si rien n'est lisible (le modèle garde alors les siens). */
export function parseHours(text: string) {
  const found = new Map<string, { from: string; to: string }[]>();
  for (const line of text.split("\n")) {
    const m = /^\s*([A-Za-zé]+)\s*:?\s*(.*)$/.exec(line);
    const day = DAYS.find((d) => d.toLowerCase() === m?.[1].toLowerCase());
    if (day) found.set(day, m![2].split(",").flatMap((s) => { const [a, b] = s.split(/[-–]/).map((x) => time(x ?? "")); return a && b ? [{ from: a, to: b }] : []; }));
  }
  return found.size ? DAYS.map((day) => ({ day, closed: !found.get(day)?.length, slots: found.get(day) ?? [] })) : null;
}
export const parseServices = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 40).map((l, i) => { const [name, price = "", description = ""] = l.split("|").map((x) => x.trim()); return { id: `s${i + 1}`, name: name.slice(0, 120), price: price.slice(0, 40), description: description.slice(0, 300) }; });
