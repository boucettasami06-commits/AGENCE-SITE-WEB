import "server-only";
import { entities, pageFacts, structured } from "../providers/site-reader";
import type { DayHours } from "../types";
import { DAYS } from "./content";
import type { ImportedImage, ImportedService, PageKind, SiteImport } from "./import-plan";

/**
 * Lecture du code d'une page déjà téléchargée : titres, textes, prestations et prix, horaires, questions fréquentes,
 * équipe, photos, logo, couleurs. Aucun accès au réseau ici, et rien n'est deviné : ce qui n'est pas écrit reste vide.
 */

export interface ParsedPage {
  url: string;
  kind: PageKind;
  title: string;
  description: string;
  h1: string;
  tagline: string;
  /** Blocs de texte : un titre et le texte qui le suit. */
  sections: { heading: string; text: string }[];
  services: ImportedService[];
  faq: { question: string; answer: string }[];
  team: { name: string; role: string; text: string }[];
  hours: Partial<Record<number, { closed: boolean; slots: { from: string; to: string }[] }>>;
  images: ImportedImage[];
  logo: string;
  colors: Map<string, number>;
  cta: string;
  owner: string;
  practical: string[];
  facts: ReturnType<typeof pageFacts>;
  /** La page s'affiche avec JavaScript : presque aucun texte dans son code. */
  jsOnly: boolean;
  /** Liens internes de la page. */
  links: { url: string; text: string }[];
  /** Feuilles de style du même site (pour les couleurs). */
  styles: string[];
  /** Réseaux sociaux déclarés dans les données de la page (sameAs). */
  sameAs: string[];
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const key = (s: string) => plain(s).replace(/[^a-z0-9]+/g, " ").trim();
const tidy = (s: string) => entities(s).replace(/[\s\u00a0]+/g, " ").trim();
const attr = (tag: string, name: string) => new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag)?.slice(1).find((v) => v !== undefined);

const KINDS: [PageKind, RegExp][] = [
  ["mentions", /mention|legal|legales/],
  ["faq", /faq|question/],
  ["contact", /contact|nous-trouver|nous-joindre|acces|coordonnees|infos-pratiques/],
  ["tarifs", /tarif|prix|price|pricing/],
  ["galerie", /galerie|gallery|photo|realisation|portfolio|projet|chantier|reference|avant-apres/],
  ["prestations", /prestation|service|soin|carte|menu|produit|offre|formule|savoir-faire|activite|metier|catalogue|specialite|coupe|massage/],
  ["apropos", /a-propos|apropos|about|qui-sommes|presentation|histoire|notre-|nos-valeurs|entreprise|equipe|team|concept|atelier|le-salon|le-restaurant|institut/],
];
const SKIP = /(?<![a-z])(blog|actualites?|actus?|news|articles?|cgv|cgu|conditions|confidentialite|privacy|cookies?|login|connexion|mon-compte|compte|account|panier|cart|checkout|recrutement|emplois?|jobs?|plan-du-site|sitemap|wp-admin|wp-json|wp-content|feed|tag|categor(?:y|ie)s?|author|avis|temoignages?|newsletter|espace-client)(?![a-z])|\.(pdf|jpe?g|png|webp|gif|zip|docx?|xlsx?|mp4|ics|xml)$/;

/** Nature d'une page d'après son adresse (et, à défaut, le texte du lien qui y mène). */
export function pageKind(url: string, linkText = ""): PageKind {
  let path = "";
  try {
    path = plain(decodeURIComponent(new URL(url).pathname));
  } catch {
    return "autre";
  }
  if (path === "/" || path === "" || /^\/(index|accueil|home)(\.[a-z]+)?\/?$/.test(path)) return "accueil";
  const hay = `${path} ${plain(linkText).replace(/\s+/g, "-")}`;
  return KINDS.find(([, re]) => re.test(hay))?.[0] ?? "autre";
}

const ORDER: PageKind[] = ["apropos", "prestations", "tarifs", "contact", "galerie", "faq", "mentions"];
const PER_KIND: Partial<Record<PageKind, number>> = { prestations: 2, galerie: 2 };

/** Pages à lire après l'accueil : les pages utiles d'abord, jamais le blog, le panier ni les comptes. */
export function pickPages(home: ParsedPage, max = 7): string[] {
  const seen = new Set<string>([home.url.replace(/[#?].*$/, "").replace(/\/$/, "")]);
  const found: { url: string; kind: PageKind; depth: number }[] = [];
  for (const l of home.links) {
    const clean = l.url.replace(/[#?].*$/, "").replace(/\/$/, "");
    if (seen.has(clean)) continue;
    let path: string;
    try {
      path = plain(decodeURIComponent(new URL(clean).pathname));
    } catch {
      continue;
    }
    if (SKIP.test(path) || SKIP.test(plain(l.text))) continue;
    const kind = pageKind(clean, l.text);
    if (kind === "autre" || kind === "accueil") continue;
    seen.add(clean);
    found.push({ url: clean, kind, depth: path.split("/").filter(Boolean).length });
  }
  const out: string[] = [];
  for (const kind of ORDER) {
    const list = found.filter((f) => f.kind === kind).sort((a, b) => a.depth - b.depth || a.url.length - b.url.length);
    out.push(...list.slice(0, PER_KIND[kind] ?? 1).map((f) => f.url));
  }
  return out.slice(0, max);
}

type Line = { tag: string; text: string };

/** Le code d'une page, ligne par ligne, avec la nature de chaque ligne (titre, élément de liste, question, paragraphe). */
function linesOf(html: string): Line[] {
  const t = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|iframe|select|textarea|button)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(nav|aside)\b[\s\S]*?<\/\1>/gi, "\n")
    .replace(/<h([1-6])\b[^>]*>/gi, "\n@@H$1@@ ")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n@@LI@@ ")
    .replace(/<summary\b[^>]*>/gi, "\n@@SUM@@ ")
    .replace(/<dt\b[^>]*>/gi, "\n@@DT@@ ")
    .replace(/<dd\b[^>]*>/gi, "\n@@DD@@ ")
    .replace(/<footer\b[^>]*>/gi, "\n@@FOOT@@\n")
    .replace(/<(td|th)\b[^>]*>/gi, " @@C@@ ")
    .replace(/<\/?(p|div|section|article|tr|ul|ol|table|details|blockquote|figure|figcaption|header|main|br|summary|dd|dt|li|address|hr)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const out: Line[] = [];
  for (const raw of entities(t).split("\n")) {
    const m = /^\s*@@(H[1-6]|LI|SUM|DT|DD|FOOT)@@\s*([\s\S]*)$/.exec(raw);
    const text = (m ? m[2] : raw).replace(/[\s\u00a0]+/g, " ").replace(/^(?:@@C@@\s*)+|(?:\s*@@C@@)+$/g, "").trim();
    if (m?.[1] === "FOOT") out.push({ tag: "FOOT", text: "" });
    else if (text) out.push({ tag: m?.[1] ?? "P", text });
  }
  return out;
}

const PRICE = /(?:(?:à partir de|a partir de|dès|des)\s+)?(?:\d{1,5}(?:[ .,]\d{1,3})?\s?(?:€|euros?\b|eur\b|chf\b)(?:\s?(?:ttc|ht)\b)?|€\s?\d{1,5}(?:[.,]\d{1,2})?)/i;
const PRICE_ALL = new RegExp(PRICE.source, "gi");
const GENERIC_HEAD = /^(accueil|contact|contactez|nous contacter|horaires?|avis|t[ée]moignages?|actualit[ée]s?|blog|mentions|newsletter|suivez|r[ée]seaux|nos? (services|prestations|tarifs|r[ée]alisations)|plan|acc[èe]s|menu|navigation|liens|partager|infos? pratiques?)(?![a-zà-ÿ])/i;

const cleanPrice = (s: string) => tidy(s).replace(/^(a partir de|à partir de|dès|des)\s+/i, "À partir de ").replace(/€\s?(\d+(?:[.,]\d{1,2})?)/, "$1 €").replace(/(\d)\s?(€)/, "$1 $2").replace(/\beuros?\b|\beur\b/i, "€").slice(0, 40);
const cleanName = (s: string) => tidy(s.replace(/@@C@@/g, " ")).replace(/^[•·\-–—*>\s]+/, "").replace(/[\s.…_:\-–—|]+$/, "").trim();
const cleanText = (s: string) => tidy(s.replace(/@@C@@/g, " ")).replace(/^[•·\-–—*>|:\s]+/, "").replace(/[\s_:\-–—|]+$/, "").replace(/\.{2,}$/, "").trim();
/** « 30 min », « 1 h 30 » : une durée, pas le nom d'une prestation. */
const DURATION = /^(?:env(?:iron|\.)?\s*)?\d{1,3}\s?(?:min(?:utes?)?|mn|h(?:eures?)?)(?:\s?\d{1,2}(?:\s?(?:min(?:utes?)?|mn))?)?$/i;

/** Prestations et prix : lignes « Nom … 25 € », tableaux, listes, ou nom et prix sur deux lignes qui se suivent. */
function servicesOf(lines: Line[], kind: PageKind): ImportedService[] {
  const out: ImportedService[] = [];
  let group = "";
  const push = (name: string, price: string, description = "") => {
    const n = cleanName(name);
    if (n.length < 3 || n.length > 90 || n.split(" ").length > 12 || !/[a-zà-ÿ]/i.test(n) || GENERIC_HEAD.test(n)) return;
    out.push({ name: n, description: cleanText(description).slice(0, 300), price: cleanPrice(price), ...(group && { group }) });
  };
  // Ligne qui n'est qu'un prix (« 25 € ») : le nom et la description sont dans les lignes qui la précèdent.
  const only = lines.map((l) => {
    const m = PRICE.exec(l.text);
    return m && l.text.length <= 60 && cleanName(l.text.slice(0, m.index)).length < 3 && cleanName(l.text.slice(m.index + m[0].length)).length < 14 ? cleanPrice(m[0]) : null;
  });
  /** La ligne porte un vrai prix (pas seulement un supplément « +3 € » cité au fil d'une description). */
  const priced = (text: string) => [...text.matchAll(PRICE_ALL)].some((m) => !/\+\s*$/.test(text.slice(0, m.index)));
  const end = lines.findIndex((l) => l.tag === "FOOT");
  const last = end < 0 ? lines.length : end;
  const isHead = (i: number) => /^H[1-4]$/.test(lines[i].tag) && !priced(lines[i].text);
  // Un intertitre suivi d'un seul prix est le nom d'une prestation (« Coupe homme » / texte / « 25 € »), pas une rubrique.
  const nameHeads = new Set<number>();
  for (let i = 0; i < last; i++) {
    if (!/^H[3-6]$/.test(lines[i].tag) || priced(lines[i].text) || lines[i].text.length > 90) continue;
    let withPrice = 0;
    let alone = 0;
    let j = i + 1;
    for (; j < last && !/^H[1-6]$/.test(lines[j].tag); j++) {
      if (priced(lines[j].text)) withPrice++;
      if (only[j]) alone++;
    }
    if (withPrice === 1 && alone === 1 && j - i <= 6) nameHeads.add(i);
  }
  if (nameHeads.size < 2) nameHeads.clear();
  // Certains sites écrivent chaque prix deux fois, avant et après le plat (une des deux lignes est masquée à l'écran).
  const alones = only.map((v, i) => (v && i < last ? i : -1)).filter((i) => i >= 0);
  const pairEnd = new Map<number, number>();
  for (let k = 0; k + 1 < alones.length; k++) {
    const [a, b] = [alones[k], alones[k + 1]];
    if (only[a] === only[b] && b - a >= 2 && b - a <= 4 && !lines.slice(a + 1, b).some((l) => priced(l.text))) {
      pairEnd.set(b, a);
      k++;
    }
  }
  const paired = alones.length >= 4 && pairEnd.size * 2 >= alones.length * 0.7;
  /** Lignes d'une prestation, au-dessus de son prix : jusqu'au prix précédent ou à la rubrique, quatre au plus. */
  const blockOf = (i: number): number[] => {
    const b: number[] = [];
    for (let j = i - 1; j >= 0 && b.length < 4; j--) {
      if (lines[j].tag === "FOOT" || priced(lines[j].text)) break;
      if (isHead(j) || nameHeads.has(j)) {
        if (nameHeads.has(j)) b.unshift(j);
        break;
      }
      if (lines[j].text.length > 240) break;
      b.unshift(j);
    }
    return b;
  };
  // Forme la plus courante sur la page : « nom / prix » (1 ligne) ou « nom / description / prix » (2 lignes ou plus).
  const sizes = paired ? [] : alones.map((i) => blockOf(i).filter((j) => !nameHeads.has(j)).length).filter((n) => n > 0);
  const count = (n: number) => sizes.filter((x) => x === n).length;
  const usual = [1, 2, 3].reduce((best, n) => (count(n) > count(best) ? n : best), 1);

  for (let i = 0; i < lines.length; i++) {
    const { tag, text } = lines[i];
    if (tag === "FOOT") break;
    const price = PRICE.exec(text);
    if (/^H[2-4]$/.test(tag) && !price) {
      if (!nameHeads.has(i)) group = text.length <= 60 && !GENERIC_HEAD.test(text) ? text : "";
      continue;
    }
    if (!price || text.length > 220) continue;
    if (only[i]) {
      const texts = (idx: number[]) => idx.map((j) => lines[j].text);
      if (paired) {
        // Prix écrit deux fois : la prestation est entre les deux lignes.
        const from = pairEnd.get(i);
        if (from !== undefined) {
          const [name, ...rest] = texts(Array.from({ length: i - from - 1 }, (_, k) => from + 1 + k));
          push(name, price[0], rest.join(" · "));
        }
        continue;
      }
      const block = blockOf(i);
      if (!block.length) continue;
      const head = block.find((j) => nameHeads.has(j));
      let chosen = head !== undefined ? block.slice(block.indexOf(head)) : block.slice(-usual);
      // Une durée (« 30 min ») n'est jamais un nom : le nom est la ligne d'avant.
      if (DURATION.test(cleanName(lines[chosen[0]].text)) && block.indexOf(chosen[0]) > 0) chosen = block.slice(block.indexOf(chosen[0]) - 1);
      const [name, ...rest] = texts(chosen);
      push(name, price[0], rest.join(" · "));
      continue;
    }
    // « Dépose +5 € » au fil d'un texte : un supplément cité dans une description, pas une prestation.
    if (/\+\s*$/.test(text.slice(0, price.index))) continue;
    const before = text.slice(0, price.index);
    const after = text.slice(price.index + price[0].length);
    // Plusieurs prix sur la ligne (« Court 20 € · Long 30 € ») : on garde la ligne entière comme prix détaillé.
    const many = (text.match(PRICE_ALL) ?? []).length > 1;
    const prevLine = lines[i - 1];
    const prevIsName = Boolean(prevLine) && !PRICE.test(prevLine.text) && prevLine.text.length <= 90 && prevLine.tag !== "FOOT" && prevLine.tag !== "P";
    if ((tag === "DD" && prevLine?.tag === "DT") || (DURATION.test(cleanName(before)) && prevIsName)) {
      // Le nom est au-dessus (terme d'une liste, intertitre) ; cette ligne donne la durée et le prix.
      if (!PRICE.test(prevLine.text)) push(prevLine.text, many ? text.slice(price.index) : price[0], before);
    } else if (cleanName(before).length >= 3) {
      if (text.includes("@@C@@")) {
        const cells = text.split("@@C@@").map((x) => x.trim()).filter(Boolean);
        const priced = cells.findIndex((x) => PRICE.test(x));
        push(cells[0], many ? cells.slice(priced).join(" · ") : cells[priced], priced > 1 ? cells.slice(1, priced).join(" ") : "");
      } else {
        const [name, ...rest] = before.split(/\s[–—|]\s|\s:\s/);
        push(name, many ? text.slice(price.index) : price[0], [rest.join(" "), many ? "" : after].join(" "));
      }
    }
  }
  // Sans aucun prix : sur une page de prestations, chaque intertitre suivi d'un texte est une prestation.
  if (!out.length && (kind === "prestations" || kind === "tarifs")) {
    group = "";
    for (let i = 0; i < lines.length - 1; i++) {
      const { tag, text } = lines[i];
      if (tag === "FOOT") break;
      const next = lines[i + 1];
      if (/^H[2-4]$/.test(tag) && text.length >= 3 && text.length <= 70 && !text.endsWith("?") && !GENERIC_HEAD.test(text) && next.tag === "P" && next.text.length >= 30) push(text, "", next.text.length > 300 ? `${next.text.slice(0, 297)}…` : next.text);
    }
  }
  const seen = new Set<string>();
  return out.filter((s) => !seen.has(key(s.name)) && Boolean(seen.add(key(s.name)))).slice(0, 40);
}

/** Questions fréquentes : données structurées, blocs dépliables, ou titre en forme de question suivi de sa réponse. */
function faqOf(lines: Line[], objects: Record<string, unknown>[]): { question: string; answer: string }[] {
  const out: { question: string; answer: string }[] = [];
  for (const o of objects) {
    if (!/Question/i.test(String(o["@type"] ?? ""))) continue;
    const a = o.acceptedAnswer as { text?: unknown } | undefined;
    const q = typeof o.name === "string" ? tidy(o.name) : "";
    const text = typeof a?.text === "string" ? tidy(a.text.replace(/<[^>]+>/g, " ")) : "";
    if (q && text) out.push({ question: q.slice(0, 160), answer: text.slice(0, 500) });
  }
  // Hors blocs dépliables, une question isolée est le plus souvent un titre d'accroche (« Un projet ? », « Où nous trouver ? »).
  const loose: { question: string; answer: string }[] = [];
  const HOOK = /^(o[uù] nous trouver|o[uù] sommes|vous avez|vous souhaitez|une question|des questions|besoin|envie|pr[êe]te?s?\b|un projet|qui sommes|qui est|pourquoi (nous )?choisir|pourquoi faire appel|comment nous (contacter|joindre|trouver)|int[ée]ress[ée]|on en parle|et si)/i;
  for (let i = 0; i < lines.length - 1; i++) {
    const { tag, text } = lines[i];
    if (tag === "FOOT") break;
    const isQuestion = tag === "SUM" || (tag !== "P" && text.endsWith("?")) || (tag === "P" && text.endsWith("?") && text.length <= 140 && lines[i + 1].tag === "P" && !lines[i + 1].text.endsWith("?"));
    if (!isQuestion || text.length < 8 || text.length > 200) continue;
    if (tag !== "SUM" && HOOK.test(text)) continue;
    const answer: string[] = [];
    for (let j = i + 1; j < lines.length && answer.join(" ").length < 500; j++) {
      const n = lines[j];
      if (n.tag !== "P" && n.tag !== "LI" && n.tag !== "DD") break;
      if (n.text.endsWith("?") && n.text.length <= 200) break;
      answer.push(n.text);
    }
    const a = answer.join(" ").trim();
    if (a.length >= 15) (tag === "SUM" ? out : loose).push({ question: text.slice(0, 160), answer: a.length > 500 ? `${a.slice(0, 497)}…` : a });
  }
  if (loose.length >= 2 || (loose.length && out.length)) out.push(...loose);
  const seen = new Set<string>();
  return out.filter((f) => !seen.has(key(f.question)) && Boolean(seen.add(key(f.question)))).slice(0, 12);
}

const PERSON = /^(?:[A-ZÉÈÀÂÎÔÇ][a-zà-ÿ'’-]+)(?:\s+(?:[A-ZÉÈÀÂÎÔÇ][a-zà-ÿ'’-]+|[A-ZÉÈ]{2,}))?(?:\s+[A-ZÉÈÀÂÎÔÇ][A-Za-zà-ÿ'’-]+)?$/;

/** Équipe : personnes déclarées dans les données de la page, ou prénoms en intertitre sous un titre « équipe ». */
function teamOf(lines: Line[], objects: Record<string, unknown>[]): { name: string; role: string; text: string }[] {
  const out: { name: string; role: string; text: string }[] = [];
  for (const o of objects) {
    for (const k of ["employee", "employees", "member", "founder"]) {
      for (const p of ([] as unknown[]).concat(o[k] ?? [])) {
        const x = p as { name?: unknown; jobTitle?: unknown; description?: unknown };
        if (x && typeof x.name === "string" && tidy(x.name)) out.push({ name: tidy(x.name).slice(0, 80), role: typeof x.jobTitle === "string" ? tidy(x.jobTitle).slice(0, 60) : k === "founder" ? "Fondateur" : "", text: typeof x.description === "string" ? tidy(x.description).slice(0, 300) : "" });
      }
    }
  }
  let inTeam = false;
  for (let i = 0; i < lines.length; i++) {
    const { tag, text } = lines[i];
    if (tag === "FOOT") break;
    if (/^H[1-3]$/.test(tag)) {
      const head = /(?:^|[^a-zà-ÿ])([ée]quipe|team|nos (coiffeurs|coiffeuses|barbiers|praticien|artisans|experts|collaborateurs|esth[ée]ticiennes)|qui sommes)/i.test(text);
      if (head) {
        inTeam = true;
        continue;
      }
      if (tag !== "H3") inTeam = false;
    }
    if (!inTeam || !/^H[3-5]$/.test(tag) || !PERSON.test(text) || text.length > 40) continue;
    const next = lines[i + 1];
    const after = lines[i + 2];
    const role = next && next.tag === "P" && next.text.length <= 60 ? next.text : "";
    const body = role ? (after && after.tag === "P" && after.text.length > 60 ? after.text : "") : next && next.tag === "P" ? next.text : "";
    out.push({ name: text, role, text: body.slice(0, 300) });
  }
  const seen = new Set<string>();
  return out.filter((t) => !seen.has(key(t.name)) && Boolean(seen.add(key(t.name)))).slice(0, 8);
}

const DAY_WORDS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const DAY_RE = "(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|lun|mar|mer|jeu|ven|sam|dim)s?\\.?";
const dayIndex = (w: string) => DAY_WORDS.findIndex((d) => d.startsWith(w.slice(0, 3)));
const TIME = /(\d{1,2})\s?(?:h|:|heures?)\s?(\d{2})?/g;
const hhmm = (h: string, m?: string) => `${String(Math.min(23, Number(h))).padStart(2, "0")}:${m ?? "00"}`;
const EN_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const enDay = (v: string) => EN_DAYS.findIndex((d) => plain(v).includes(d) || plain(v).replace(/.*\//, "").slice(0, 2) === d.slice(0, 2));

/** Horaires écrits sur la page ou déclarés dans ses données. Seuls les jours trouvés sont renseignés. */
function hoursOf(lines: Line[], objects: Record<string, unknown>[]): ParsedPage["hours"] {
  const out: ParsedPage["hours"] = {};
  const add = (d: number, from: string, to: string) => {
    if (d < 0 || d > 6 || from >= to) return;
    const cur = (out[d] ??= { closed: false, slots: [] });
    cur.closed = false;
    if (cur.slots.length < 3 && !cur.slots.some((s) => s.from === from && s.to === to)) cur.slots.push({ from, to });
  };
  for (const o of objects) {
    for (const spec of ([] as unknown[]).concat(o.openingHoursSpecification ?? [])) {
      const s = spec as { dayOfWeek?: unknown; opens?: unknown; closes?: unknown };
      if (!s || typeof s.opens !== "string" || typeof s.closes !== "string") continue;
      const from = s.opens.slice(0, 5);
      const to = s.closes.slice(0, 5) === "00:00" ? "23:59" : s.closes.slice(0, 5);
      for (const day of ([] as unknown[]).concat(s.dayOfWeek ?? [])) if (typeof day === "string") add(enDay(day), from, to);
    }
    for (const v of ([] as unknown[]).concat(o.openingHours ?? [])) {
      if (typeof v !== "string") continue;
      for (const part of v.split(/[;,](?=\s*[A-Z][a-z])/)) {
        const m = /^\s*([A-Za-z]{2})(?:\s*-\s*([A-Za-z]{2}))?((?:\s*,\s*[A-Za-z]{2})*)\s+(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/.exec(part);
        if (!m) continue;
        const a = EN_DAYS.findIndex((d) => d.startsWith(m[1].toLowerCase()));
        const b = m[2] ? EN_DAYS.findIndex((d) => d.startsWith(m[2].toLowerCase())) : a;
        const days = new Set<number>();
        if (a >= 0 && b >= a) for (let d = a; d <= b; d++) days.add(d);
        for (const x of m[3].split(",").map((y) => y.trim()).filter(Boolean)) days.add(EN_DAYS.findIndex((d) => d.startsWith(x.toLowerCase())));
        for (const d of days) add(d, m[4].padStart(5, "0"), m[5].padStart(5, "0"));
      }
    }
  }
  if (Object.keys(out).length) return out;
  // Jour et heures sur deux lignes qui se suivent : on les réunit.
  const flat: string[] = [];
  const hasDay = (s: string) => new RegExp(`\\b${DAY_RE}(?![a-z])`, "i").test(s);
  const hasTime = (s: string) => /\d{1,2}\s?(?:h|:)\s?\d{0,2}/.test(s) || /ferm[ée]/i.test(s);
  for (const l of lines) {
    const t = plain(l.text.replace(/@@C@@/g, " "));
    const prev = flat[flat.length - 1];
    if (prev !== undefined && hasDay(prev) && !hasTime(prev) && prev.length <= 40 && hasTime(t) && !hasDay(t) && t.length <= 60) flat[flat.length - 1] = `${prev} ${t}`;
    else flat.push(t);
  }
  for (const t of flat) {
    if (t.length > 160 || !hasDay(t) || !hasTime(t)) continue;
    // Une ligne peut porter plusieurs jours avec chacun ses heures (« lundi 9h-18h mardi 9h-18h ») : on la découpe à chaque nouveau groupe de jours.
    const groups = t.split(new RegExp(`(?<=\\d|ferm[ée]e?s?)[\\s,;.|/-]+(?=(?:du |le |les )?${DAY_RE}(?![a-z]))`, "i")).filter((g) => typeof g === "string" && hasDay(g));
    for (const g of groups) {
      const firstTime = g.search(/\d{1,2}\s?(?:h|:)|ferm[ée]/i);
      if (firstTime < 0) continue;
      const head = g.slice(0, firstTime);
      const names = [...head.matchAll(new RegExp(`\\b${DAY_RE}(?![a-z])`, "gi"))].map((m) => dayIndex(m[1].toLowerCase())).filter((d) => d >= 0);
      if (!names.length) continue;
      const range = /\b(au|a|-|–|—)\b|[-–—]/.test(head.replace(new RegExp(DAY_RE, "gi"), " ")) && names.length === 2 && !/\bet\b|,/.test(head);
      const days = range ? Array.from({ length: ((names[1] - names[0] + 7) % 7) + 1 }, (_, k) => (names[0] + k) % 7) : names;
      const rest = g.slice(firstTime);
      const times = [...rest.matchAll(TIME)].map((m) => hhmm(m[1], m[2]));
      if (/^ferm[ée]/i.test(rest.trim()) || (!times.length && /ferm[ée]/i.test(rest))) {
        for (const d of days) out[d] = { closed: true, slots: [] };
        continue;
      }
      for (let k = 0; k + 1 < times.length && k < 6; k += 2) for (const d of days) add(d, times[k], times[k + 1]);
    }
  }
  return out;
}

const BAD_IMAGE = /logo|icon|favicon|sprite|avatar|badge|pixel|placeholder|loader|spinner|flag|emoji|gravatar|payment|visa|mastercard|paypal|tripadvisor|google|facebook|instagram|linkedin|youtube|tiktok|twitter|whatsapp|star|arrow|pattern|blank|transparent|captcha|qr-?code|button|banner-cookie/i;

/** Adresse absolue en https d'une image du site, sans son suffixe de miniature ; null si elle n'est pas exploitable. */
function imageUrl(raw: string | undefined, base: string): string | null {
  if (!raw || raw.startsWith("data:")) return null;
  let u: URL;
  try {
    u = new URL(entities(raw.trim()), base);
  } catch {
    return null;
  }
  if (u.protocol === "http:") u.protocol = "https:";
  if (u.protocol !== "https:" || !/\.(jpe?g|png|webp|avif)$/i.test(u.pathname) || BAD_IMAGE.test(u.pathname)) return null;
  // Miniature WordPress (« photo-300x200.jpg ») : l'image d'origine porte le même nom sans la taille.
  u.pathname = u.pathname.replace(/-\d{2,4}x\d{2,4}(?=\.[a-z]+$)/i, "");
  u.hash = "";
  return u.href.length <= 500 ? u.href : null;
}

function imagesOf(html: string, base: string, kind: PageKind): { images: ImportedImage[]; logo: string } {
  const images: ImportedImage[] = [];
  let logo = "";
  const add = (src: string | null, alt: string) => {
    if (src && !images.some((i) => i.src === src)) images.push({ src, alt: tidy(alt).slice(0, 140), page: kind });
  };
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const candidates = [attr(tag, "data-src"), attr(tag, "data-lazy-src"), attr(tag, "data-original"), attr(tag, "src")];
    const srcset = attr(tag, "data-srcset") ?? attr(tag, "srcset");
    // La plus grande image du jeu proposé.
    const best = srcset ? srcset.split(",").map((x) => x.trim().split(/\s+/)).map(([u, w]) => ({ u, w: Number.parseInt(w ?? "0", 10) || 0 })).sort((a, b) => b.w - a.w)[0]?.u : undefined;
    const raw = best ?? candidates.find((c) => c && !c.startsWith("data:"));
    const alt = attr(tag, "alt") ?? "";
    const marks = `${attr(tag, "class") ?? ""} ${attr(tag, "id") ?? ""} ${alt} ${raw ?? ""}`;
    if (/logo/i.test(marks)) {
      if (!logo && raw) {
        try {
          const u = new URL(entities(raw), base);
          if (u.protocol === "http:") u.protocol = "https:";
          if (u.protocol === "https:") logo = u.href;
        } catch {
          /* adresse illisible */
        }
      }
      continue;
    }
    const w = Number.parseInt(attr(tag, "width") ?? "", 10);
    const h = Number.parseInt(attr(tag, "height") ?? "", 10);
    if ((w && w < 200) || (h && h < 150)) continue;
    add(imageUrl(raw, base), alt);
  }
  // Grandes images posées en fond (bandeau d'en-tête).
  for (const m of html.matchAll(/background(?:-image)?\s*:\s*[^;"']*url\(\s*(?:&quot;|["'])?([^"')&]+)/gi)) add(imageUrl(m[1], base), "");
  return { images: images.slice(0, 40), logo };
}

const hexOf = (raw: string) => {
  const h = raw.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
};

/** Couleur franche (ni grise, ni presque blanche, ni presque noire) ? */
function vivid(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * light - 1));
  return sat >= 0.3 && light >= 0.14 && light <= 0.8;
}

/** Couleurs franches d'une feuille de style ou d'une page, avec leur fréquence (les variables « primary », « accent » comptent davantage). */
/** Couleurs livrées d'office par WordPress, Bootstrap et consorts : présentes sur des milliers de sites, elles ne disent rien du commerce. */
const STOCK_COLORS = new Set([
  "#007cba", "#006ba1", "#005a87", "#3858e9", "#2145e6", "#183ad6", "#0073aa", "#00a0d2", "#cf2e2e", "#ff6900", "#fcb900", "#7bdcb5", "#00d084", "#8ed1fc", "#0693e3", "#9b51e0", "#f78da7",
  "#0d6efd", "#007bff", "#6610f2", "#6f42c1", "#d63384", "#dc3545", "#fd7e14", "#ffc107", "#198754", "#28a745", "#20c997", "#0dcaf0", "#17a2b8", "#0000ee", "#0000ff", "#ff0000", "#00ff00", "#116dff", "#3899ec",
  "#2ea3f2", "#0c71c3", "#7ebec5", "#e09900", "#edf000", "#7cda24", "#8300e9", "#e02b20", "#6ec1e4", "#61ce70", "#4054b2", "#23a455",
]);

export function colorsOf(css: string, into = new Map<string, number>()): Map<string, number> {
  css = css.replace(/--wp-[\w-]+\s*:[^;}]+/gi, " ");
  const bump = (raw: string, n: number) => {
    const hex = hexOf(raw);
    if (/^#[0-9a-f]{6}$/.test(hex) && vivid(hex) && !STOCK_COLORS.has(hex)) into.set(hex, (into.get(hex) ?? 0) + n);
  };
  for (const m of css.matchAll(/--[\w-]*(?:primary|accent|main|brand|theme|principal)[\w-]*\s*:\s*(#[0-9a-f]{3}(?:[0-9a-f]{3})?)\b/gi)) bump(m[1], 12);
  for (const m of css.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi)) bump(m[0], 1);
  return into;
}

const CTA = /^(r[ée]server(?: une table| en ligne| maintenant)?|je r[ée]serve|prendre (?:un )?rendez-vous|prendre rdv|prise de rendez-vous|demander un devis|devis gratuit|obtenir un devis|demande de devis|commander(?: en ligne)?|nous contacter|contactez-nous|prendre contact|nous appeler|appelez-nous|voir la carte|d[ée]couvrir (?:la carte|nos prestations|nos services))\s*[!→>]*$/i;
const PRACTICAL = /(?:^|[^a-zà-ÿ])(parking|stationnement|acc[èe]s (?:pmr|handicap)|accessible|wifi|terrasse|climatis[ée]e?|paiement|carte bancaire|ch[èe]ques?|esp[èe]ces|tickets? restaurant|livraison|[àa] emporter|sur rendez-vous|sans rendez-vous|devis gratuit|d[ée]placement|intervention)(?![a-zà-ÿ])/i;

const SECTORS: Record<string, string> = {
  Restaurant: "Restaurant", HairSalon: "Salon de coiffure", BeautySalon: "Institut de beauté", BarberShop: "Barbier", Bakery: "Boulangerie", CafeOrCoffeeShop: "Café", BarOrPub: "Bar", Plumber: "Plombier", Electrician: "Électricien",
  HVACBusiness: "Chauffagiste", RoofingContractor: "Couvreur", GeneralContractor: "Entreprise du bâtiment", HomeAndConstructionBusiness: "Entreprise du bâtiment", HousePainter: "Peintre", Locksmith: "Serrurier", AutoRepair: "Garage automobile",
  Dentist: "Cabinet dentaire", Physician: "Cabinet médical", Florist: "Fleuriste", Hotel: "Hôtel", RealEstateAgent: "Agence immobilière", DaySpa: "Spa", NailSalon: "Onglerie", TattooParlor: "Salon de tatouage", HealthClub: "Salle de sport",
};

/** Lit une page : ses textes, ses prestations, ses horaires, ses photos et ses liens internes. */
export function parsePage(html: string, url: string, linkText = ""): ParsedPage {
  const kind = pageKind(url, linkText);
  const objects = structured(html);
  const facts = pageFacts(html, url);
  const lines = linesOf(html);
  const body = lines.findIndex((l) => l.tag === "FOOT");
  const main = body < 0 ? lines : lines.slice(0, body);

  const h1Index = main.findIndex((l) => l.tag === "H1");
  const h1 = h1Index >= 0 ? main[h1Index].text.slice(0, 160) : "";
  const afterH1 = h1Index >= 0 ? main.slice(h1Index + 1, h1Index + 4).find((l) => (l.tag === "H2" || l.tag === "P") && l.text.length >= 12 && l.text.length <= 160 && !PRICE.test(l.text)) : undefined;

  const sections: ParsedPage["sections"] = [];
  let cur: { heading: string; parts: string[] } = { heading: "", parts: [] };
  const flush = () => {
    const text = cur.parts.join("\n").trim();
    if (text.length >= 60) sections.push({ heading: cur.heading, text: text.length > 1400 ? `${text.slice(0, 1397)}…` : text });
  };
  for (const l of main) {
    if (/^H[1-6]$/.test(l.tag)) {
      flush();
      cur = { heading: l.text.slice(0, 120), parts: [] };
    } else if (l.tag === "P" && l.text.length >= 60 && !l.text.includes("@@C@@") && !/cookies?|©|tous droits r[ée]serv/i.test(l.text)) cur.parts.push(l.text);
  }
  flush();

  const visible = main.filter((l) => l.tag === "P").reduce((n, l) => n + l.text.length, 0) + main.filter((l) => l.tag !== "P").length * 20;
  const jsOnly = visible < 400 && /<(?:div|section|main)[^>]+id\s*=\s*["']?(root|app|__next|__nuxt)["' >]|<app-root|ng-version|data-reactroot|enable javascript|activer javascript/i.test(html);

  const links: ParsedPage["links"] = [];
  let origin = "";
  try {
    origin = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    /* adresse déjà validée en amont */
  }
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const text = tidy(m[2].replace(/<[^>]+>/g, " ")).slice(0, 80);
    const href = attr(m[1], "href");
    if (!href || /^(#|mailto:|tel:|javascript:|sms:|whatsapp:)/i.test(href)) continue;
    try {
      const u = new URL(entities(href), url);
      if ((u.protocol === "https:" || u.protocol === "http:") && u.hostname.replace(/^www\./, "") === origin) links.push({ url: u.href, text });
    } catch {
      /* lien illisible */
    }
  }
  // Appel à l'action : les boutons et liens hors du menu ; « réserver », « rendez-vous », « devis » passent avant « nous contacter ».
  const actions = [...html.replace(/<(nav|footer)\b[\s\S]*?<\/\1>/gi, " ").matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((m) => tidy(m[2].replace(/<[^>]+>/g, " ")).replace(/\s*[!→>]+$/, ""))
    .filter((t) => t.length <= 40 && CTA.test(t));
  const cta = actions.find((t) => !/contact|appel/i.test(t)) ?? actions[0] ?? "";

  const styles: string[] = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    if (!/rel\s*=\s*["']?stylesheet/i.test(m[0])) continue;
    try {
      const u = new URL(entities(attr(m[0], "href") ?? ""), url);
      if (u.protocol === "https:" && u.hostname.replace(/^www\./, "") === origin) styles.push(u.href);
    } catch {
      /* feuille de style illisible */
    }
  }

  const colors = new Map<string, number>();
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) if (/name\s*=\s*["']theme-color["']/i.test(m[0])) {
    const v = hexOf((attr(m[0], "content") ?? "").trim());
    if (/^#[0-9a-f]{6}$/.test(v) && vivid(v)) colors.set(v, 40);
  }
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) colorsOf(m[1], colors);
  for (const m of html.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)) colorsOf(m[1], colors);

  const { images, logo: imgLogo } = imagesOf(html, url, kind);
  const business = objects.find((o) => o.logo || o.image);
  const schemaLogo = business?.logo && (typeof business.logo === "string" ? business.logo : (business.logo as { url?: unknown }).url);
  let logo = typeof schemaLogo === "string" ? schemaLogo : imgLogo;
  if (!logo) {
    const icon = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((t) => /rel\s*=\s*["'][^"']*apple-touch-icon/i.test(t));
    try {
      if (icon) logo = new URL(entities(attr(icon, "href") ?? ""), url).href;
    } catch {
      /* icône illisible */
    }
  }
  const share = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((t) => /property\s*=\s*["']og:image["']/i.test(t));
  const og = share ? imageUrl(attr(share, "content"), url) : null;
  if (og && !images.some((i) => i.src === og)) images.unshift({ src: og, alt: "", page: kind });

  const text = lines.map((l) => l.text).join("\n");
  const owner =
    /(?:[Dd]irecteur|[Dd]irectrice|[Rr]esponsable) de (?:la )?publication\s*(?:est|:)?\s*:?\s*(?:M\.|Mme|Monsieur|Madame)?\s*([A-ZÉÈ][a-zà-ÿ'’-]+(?:\s+[A-ZÉÈ][A-Za-zà-ÿ'’-]+){1,2})/.exec(text)?.[1] ??
    /\b[Gg][ée]rant(?:e)?\s*:\s*(?:M\.|Mme|Monsieur|Madame)?\s*([A-ZÉÈ][a-zà-ÿ'’-]+(?:\s+[A-ZÉÈ][A-Za-zà-ÿ'’-]+){1,2})/.exec(text)?.[1] ??
    "";

  const faq = faqOf(main, objects);
  const answers = faq.map((f) => f.answer).join("\n");
  const practical = [...new Set(main.filter((l) => (l.tag === "LI" || l.tag === "P") && l.text.length >= 12 && l.text.length <= 140 && PRACTICAL.test(l.text) && !PRICE.test(l.text) && !answers.includes(l.text)).map((l) => l.text.replace(/@@C@@/g, " ")))].slice(0, 6);

  return {
    url,
    kind,
    title: facts.title ?? "",
    description: facts.description ?? "",
    h1,
    tagline: afterH1?.text ?? "",
    sections,
    services: servicesOf(lines, kind),
    faq,
    team: teamOf(main, objects),
    hours: hoursOf(lines, objects),
    images,
    logo: /^https:\/\//.test(logo) ? logo.slice(0, 500) : "",
    colors,
    cta,
    owner: owner.trim().slice(0, 80),
    practical,
    facts,
    jsOnly,
    links,
    styles: styles.slice(0, 4),
    sameAs: objects.flatMap((o) => ([] as unknown[]).concat(o.sameAs ?? [])).filter((v): v is string => typeof v === "string" && /^https:\/\//.test(v)).slice(0, 10),
  };
}

const GENERIC_H1 = /^(accueil|home|bienvenue|welcome|bienvenue sur (?:notre|le) site)\.?!?$/i;
const SOCIAL_LABEL: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn", youtube: "YouTube" };

/** Réunit ce qui a été lu sur toutes les pages : un seul import, sans doublon. */
export function mergePages(pages: ParsedPage[], problems: string[] = [], extraColors?: Map<string, number>): SiteImport {
  const home = pages[0];
  const of = (k: PageKind) => pages.filter((p) => p.kind === k);
  const first = <T,>(pick: (p: ParsedPage) => T | "" | null | undefined, order: ParsedPage[] = pages): T | "" => {
    for (const p of order) {
      const v = pick(p);
      if (v) return v;
    }
    return "";
  };
  const contactFirst = [...of("contact"), home, ...pages.filter((p) => p !== home && p.kind !== "contact")];

  // Présentation : la page « à propos » d'abord, sinon le premier vrai texte de l'accueil, sinon la description publiée.
  const titles = new Set(pages.map((p) => key(p.title)));
  const notTitle = (text: string) => text.split("\n").filter((l) => !titles.has(key(l))).join("\n").trim();
  const about = of("apropos").flatMap((p) => p.sections).map((s) => ({ ...s, text: notTitle(s.text) })).filter((s) => s.text.length >= 100);
  // Jamais un bloc de tarifs ou de prestations : la présentation raconte le commerce.
  const homeText = home.sections.filter((s) => s.text.length >= 100 && !/horaires?|contact|avis|t[ée]moignage|tarifs?|prestations?|nos services|la carte|formules?|forfaits?/i.test(s.heading) && !PRICE.test(s.text) && !/sur devis/i.test(s.text));
  const introSource = about.length ? about.slice(0, 2) : homeText.slice(0, 1);
  let intro = introSource.map((s) => s.text).join("\n\n");
  if (!intro && home.description.length >= 50) intro = home.description;
  if (intro.length > 1200) intro = `${intro.slice(0, intro.lastIndexOf(".", 1200) > 400 ? intro.lastIndexOf(".", 1200) + 1 : 1197)}`;

  // Nom : celui des données de la page ; sinon le grand titre quand il reprend une partie du titre de l'onglet
  // (« Barbier du Port - Barbier à Sète ») ; sinon le nom déduit du titre.
  const titleParts = home.title.split(/\s+[|\-–—:•·]\s+/).map((x) => x.trim());
  let name = home.facts.schemaName ?? (home.h1 && home.h1.length <= 60 && titleParts.some((x) => key(x) === key(home.h1)) ? home.h1 : (home.facts.name ?? ""));
  if (name.length > 45) name = name.split(/\s+[|\-–—:•·]\s+/).map((x) => x.trim()).find((x) => x.length >= 3 && x.length <= 45) ?? name;
  const shortDescription = home.description.length >= 12 && home.description.length <= 140 ? home.description : "";
  let title = home.h1 && !GENERIC_H1.test(home.h1) ? home.h1 : "";
  let tagline = home.tagline && key(home.tagline) !== key(title) ? home.tagline : shortDescription;
  // Le grand titre n'est que le nom du commerce : l'accroche est la phrase qui le suit.
  if ((!title || key(title) === key(name)) && home.tagline) {
    title = home.tagline;
    tagline = shortDescription;
  }
  // Un sous-titre qui redit le titre n'apporte rien.
  const words = (v: string) => new Set(key(v).split(" ").filter((w) => w.length > 3));
  const shared = [...words(tagline)].filter((w) => words(title).has(w)).length;
  if (tagline && (key(tagline) === key(title) || shared >= Math.max(2, words(tagline).size * 0.6))) tagline = "";

  const services: ImportedService[] = [];
  const seenService = new Set<string>();
  // Les pages de tarifs et de prestations d'abord : leurs prix sont les plus complets.
  for (const p of [...of("tarifs"), ...of("prestations"), home, ...pages.filter((x) => !["tarifs", "prestations", "accueil", "mentions", "contact"].includes(x.kind) && x !== home)]) {
    for (const s of p.services) {
      const k = key(s.name);
      const known = services.find((x) => key(x.name) === k);
      if (known) {
        if (!known.price && s.price) known.price = s.price;
        if (!known.description && s.description) known.description = s.description;
      } else if (!seenService.has(k)) {
        seenService.add(k);
        services.push({ ...s });
      }
    }
  }

  const faq: SiteImport["faq"] = [];
  for (const p of [...of("faq"), ...pages.filter((x) => x.kind !== "faq")]) for (const f of p.faq) if (!faq.some((x) => key(x.question) === key(f.question))) faq.push(f);
  const team: SiteImport["team"] = [];
  for (const p of [...of("apropos"), ...pages.filter((x) => x.kind !== "apropos")]) for (const t of p.team) if (!team.some((x) => key(x.name) === key(t.name))) team.push(t);

  // Horaires : la page la plus complète l'emporte (contact d'abord à égalité).
  const best = contactFirst.map((p) => p.hours).sort((a, b) => Object.keys(b).length - Object.keys(a).length)[0] ?? {};
  const known = Object.keys(best).map(Number);
  // Quatre jours sans indication ou plus : la lecture est trop partielle pour être proposée (on n'affirme pas « fermé »).
  const partial = known.length > 0 && known.length <= 3 && !known.every((d) => best[d]?.closed);
  const hours: DayHours[] | null =
    partial
      ? null
      : known.length >= 2 || known.some((d) => (best[d]?.slots.length ?? 0) > 0)
      ? DAYS.map((day, i) => ({ day, closed: best[i] ? best[i]!.closed || !best[i]!.slots.length : true, slots: best[i] && !best[i]!.closed ? best[i]!.slots.slice().sort((a, b) => a.from.localeCompare(b.from)) : [] }))
      : null;
  if (partial) problems.push("Horaires d'ouverture lus en partie seulement : ils ne sont pas proposés, à saisir à la main.");
  const hoursGuessed = hours ? DAYS.filter((_, i) => !best[i]) : [];

  const images: ImportedImage[] = [];
  for (const p of [home, ...of("galerie"), ...pages.filter((x) => x !== home && x.kind !== "galerie" && x.kind !== "mentions")]) for (const img of p.images) if (!images.some((x) => x.src === img.src)) images.push(img);

  const colors = new Map<string, number>(extraColors ?? []);
  for (const p of pages) for (const [c, n] of p.colors) colors.set(c, (colors.get(c) ?? 0) + n);

  const socials: SiteImport["socials"] = [];
  for (const p of pages) {
    const pr = p.facts.presence as Record<string, unknown>;
    for (const [k, label] of Object.entries(SOCIAL_LABEL)) if (typeof pr[k] === "string" && pr[k] && !socials.some((s) => s.label === label)) socials.push({ label, url: pr[k] as string });
    for (const url of p.sameAs) {
      const host = url.replace(/^https:\/\/(www\.)?/, "").split("/")[0];
      const label = Object.entries(SOCIAL_LABEL).find(([k]) => host.startsWith(k) || (k === "youtube" && host === "youtu.be"))?.[1];
      if (label && !socials.some((s) => s.label === label)) socials.push({ label, url: url.slice(0, 300) });
    }
  }

  const type = home.facts.types.find((t) => SECTORS[t]);
  const fact = <K extends "phone" | "email" | "address" | "postalCode" | "city">(k: K) => first((p) => p.facts[k], contactFirst) || "";

  return {
    url: home.url,
    pages: pages.map((p) => ({ url: p.url, kind: p.kind, title: (p.h1 || p.title).slice(0, 120), texts: p.sections.length + p.services.length + p.faq.length, images: p.images.length })),
    problems,
    jsOnly: home.jsOnly,
    name,
    owner: first((p) => p.owner, [...of("mentions"), ...pages]) || "",
    sector: type ? SECTORS[type] : "",
    phone: fact("phone"),
    email: fact("email"),
    address: fact("address").replace(/[\s,;:·|\-–—]+$/, ""),
    postalCode: fact("postalCode"),
    city: fact("city"),
    hours,
    hoursGuessed,
    socials,
    logo: first((p) => p.logo) || "",
    colors: [...colors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c),
    title,
    tagline,
    intro,
    cta: first((p) => p.cta, [home, ...pages]) || "",
    services: services.slice(0, 30),
    faq: faq.slice(0, 12),
    team: team.slice(0, 8),
    practical: [...new Set(pages.flatMap((p) => p.practical))].slice(0, 6),
    images: images.slice(0, 40),
  };
}
