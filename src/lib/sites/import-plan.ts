import type { DayHours, ServiceItem, SiteBlock, SiteContent } from "../types";

/**
 * Import du contenu d'un site existant dans un site Websolt : ce que l'analyse a relevé (SiteImport), ce que
 * l'utilisateur en garde (ImportDraft) et la façon de le ranger dans les champs du modèle (applyImport).
 * Tout est pur : aucun accès au réseau ni à la base, donc utilisable dans le navigateur et dans les tests.
 */

export type PageKind = "accueil" | "apropos" | "prestations" | "tarifs" | "galerie" | "contact" | "faq" | "mentions" | "autre";

export const KIND_LABEL: Record<PageKind, string> = {
  accueil: "Accueil",
  apropos: "Présentation",
  prestations: "Prestations",
  tarifs: "Tarifs",
  galerie: "Galerie",
  contact: "Contact",
  faq: "Questions fréquentes",
  mentions: "Mentions légales",
  autre: "Autre page",
};

export interface ImportedImage {
  src: string;
  /** Description donnée par le site (attribut alt), si elle existe. */
  alt: string;
  page: PageKind;
}

export interface ImportedService {
  name: string;
  description: string;
  price: string;
  group?: string;
}

/** Tout ce que l'analyse a relevé sur le site, tel qu'il y est écrit. Un champ introuvable reste vide. */
export interface SiteImport {
  url: string;
  pages: { url: string; kind: PageKind; title: string; texts: number; images: number }[];
  /** Problèmes rencontrés, en clair (page illisible, site en JavaScript, robots.txt…). */
  problems: string[];
  jsOnly: boolean;
  name: string;
  owner: string;
  sector: string;
  phone: string;
  email: string;
  address: string;
  postalCode: string;
  city: string;
  hours: DayHours[] | null;
  /** Jours absents du site, considérés fermés : à vérifier. */
  hoursGuessed: string[];
  socials: { label: string; url: string }[];
  logo: string;
  colors: string[];
  title: string;
  tagline: string;
  intro: string;
  cta: string;
  services: ImportedService[];
  faq: { question: string; answer: string }[];
  team: { name: string; role: string; text: string }[];
  practical: string[];
  images: ImportedImage[];
  /** Vrai quand l'analyse vient de la mémoire (même adresse analysée il y a moins de 24 h). */
  cached?: boolean;
}

/** Textes réécrits par l'IA à partir des textes du site (jamais de fait nouveau). */
export interface AdaptedTexts {
  title: string;
  tagline: string;
  intro: string;
  services: { name: string; description: string }[];
  faq: { question: string; answer: string }[];
}

export type SectionKey = "identite" | "accroche" | "prestations" | "horaires" | "coordonnees" | "photos" | "faq" | "equipe" | "couleur";
export type Choice = "remplacer" | "conserver" | "fusionner" | "ignorer";

/** Ce que l'utilisateur s'apprête à importer : modifiable avant validation. */
export interface ImportDraft {
  name: string;
  title: string;
  tagline: string;
  intro: string;
  cta: string;
  services: ImportedService[];
  hours: DayHours[] | null;
  phone: string;
  email: string;
  address: string;
  postalCode: string;
  city: string;
  /** Photos retenues (adresses), dans l'ordre : la première devient la photo principale. */
  photos: string[];
  faq: { question: string; answer: string }[];
  team: { name: string; role: string; text: string }[];
  color: string;
}

export interface PlanSection {
  key: SectionKey;
  label: string;
  /** Où ce contenu arrive dans le modèle. */
  target: string;
  /** Quelque chose a été relevé pour cette section. */
  found: boolean;
  /** Nombre de textes (ou de photos) relevés. */
  count: number;
  /** Ce qui manque sur le site analysé. */
  missing: string[];
  /** Le modèle a déjà un contenu à cet endroit. */
  hasCurrent: boolean;
  /** Ce contenu a été saisi ou modifié à la main : il n'est jamais remplacé par défaut. */
  manual: boolean;
  /** Le modèle n'a pas d'emplacement pour ce contenu. */
  noSlot?: string;
  canMerge: boolean;
  choice: Choice;
  /** Résumé du contenu actuel du modèle. */
  current: string;
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
const newId = () => Math.random().toString(36).slice(2, 10);

/** Textes de référence du modèle (ceux posés à la création) : un texte différent a été modifié à la main. */
export interface Baseline {
  title: string;
  intro: string;
  tagline: string;
  cta: string;
}

/** Applique à un brouillon les textes réécrits par l'IA (les faits — prix, coordonnées, horaires — ne changent pas). */
export function withAdapted(draft: ImportDraft, a: AdaptedTexts | null): ImportDraft {
  if (!a) return draft;
  const byName = new Map(a.services.map((s) => [norm(s.name), s.description]));
  const byQuestion = new Map(a.faq.map((f) => [norm(f.question), f.answer]));
  return {
    ...draft,
    title: a.title || draft.title,
    tagline: a.tagline || draft.tagline,
    intro: a.intro || draft.intro,
    services: draft.services.map((s) => ({ ...s, description: byName.get(norm(s.name)) || s.description })),
    faq: draft.faq.map((f) => ({ ...f, answer: byQuestion.get(norm(f.question)) || f.answer })),
  };
}

/** Brouillon de départ : tout ce qui a été relevé, les photos dans la limite du site. */
export function draftOf(imp: SiteImport, maxPhotos = 8): ImportDraft {
  return {
    name: imp.name,
    title: imp.title,
    tagline: imp.tagline,
    intro: imp.intro,
    cta: imp.cta,
    services: imp.services.map((s) => ({ ...s })),
    hours: imp.hours ? imp.hours.map((h) => ({ ...h, slots: h.slots.map((x) => ({ ...x })) })) : null,
    phone: imp.phone,
    email: imp.email,
    address: imp.address,
    postalCode: imp.postalCode,
    city: imp.city,
    photos: imp.images.slice(0, maxPhotos).map((i) => i.src),
    faq: imp.faq.map((f) => ({ ...f })),
    team: imp.team.map((t) => ({ ...t })),
    color: imp.colors[0] ?? "",
  };
}

const hoursText = (hours: DayHours[]) =>
  hours.map((h) => `${h.day.slice(0, 3)} ${h.closed || !h.slots.length ? "fermé" : h.slots.map((s) => `${s.from}–${s.to}`).join(" / ")}`).join(" · ");

export const hoursSummary = hoursText;

/**
 * Plan d'import : pour chaque section du modèle, ce qui a été relevé, ce qui manque, ce que le modèle contient déjà
 * et le choix proposé. Un contenu saisi à la main est conservé par défaut ; un texte du modèle resté tel quel est remplacé.
 */
export function buildPlan(imp: SiteImport, draft: ImportDraft, content: SiteContent, baseline: Baseline | null): PlanSection[] {
  const isModel = Boolean(content.model);
  const blocks = content.blocks ?? [];
  const block = (type: SiteBlock["type"]) => blocks.find((b) => b.type === type);
  const touched = (k: string) => content.touched.includes(k);
  const differs = (now: string, base: string | undefined) => Boolean(now.trim()) && base !== undefined && norm(now) !== norm(base);
  const pick = (found: boolean, hasCurrent: boolean, manual: boolean, merge: boolean): Choice => (!found ? "ignorer" : !hasCurrent ? "remplacer" : manual ? (merge ? "fusionner" : "conserver") : "remplacer");
  const out: PlanSection[] = [];
  const add = (s: Omit<PlanSection, "choice"> & { choice?: Choice }) => out.push({ ...s, choice: s.noSlot ? "ignorer" : (s.choice ?? pick(s.found, s.hasCurrent, s.manual, s.canMerge)) });

  // Nom : celui de la fiche du commerce, saisi par l'utilisateur ; on ne le remplace pas sans qu'il le demande.
  const sameName = norm(draft.name) === norm(content.businessName);
  add({ key: "identite", label: "Nom du commerce", target: "Titre et présentation › Nom du commerce", found: Boolean(draft.name) && !sameName, count: draft.name && !sameName ? 1 : 0, missing: draft.name ? [] : ["nom du commerce"], hasCurrent: Boolean(content.businessName), manual: true, canMerge: false, current: content.businessName });

  const accroche = [draft.title, draft.tagline, draft.intro, draft.cta].filter(Boolean).length;
  const manualTexts = touched("intro") || (baseline ? differs(content.title, baseline.title) || differs(content.intro, baseline.intro) : false);
  add({
    key: "accroche",
    label: "Titre et présentation",
    target: isModel ? "Titre et présentation › Titre principal, Sous-titre, Présentation, Bouton" : "Titre et présentation › Titre principal, Présentation, Bouton",
    found: accroche > 0,
    count: accroche,
    missing: [!draft.title && "titre principal", !draft.intro && "texte de présentation", !draft.tagline && isModel && "sous-titre", !draft.cta && "appel à l'action"].filter((x): x is string => Boolean(x)),
    hasCurrent: Boolean(content.title || content.intro),
    manual: manualTexts,
    canMerge: true,
    current: cut([content.title, content.intro].filter(Boolean).join(" — "), 220),
  });

  add({
    key: "prestations",
    label: "Prestations et tarifs",
    target: "Prestations et prix",
    found: draft.services.length > 0,
    count: draft.services.length,
    missing: [!draft.services.length && "prestations", draft.services.length > 0 && !draft.services.some((s) => s.price) && "tarifs"].filter((x): x is string => Boolean(x)),
    hasCurrent: content.services.length > 0,
    manual: touched("services"),
    canMerge: true,
    current: `${content.services.length} prestation${content.services.length > 1 ? "s" : ""}${content.services.length ? ` : ${cut(content.services.slice(0, 4).map((s) => s.name).join(", "), 140)}` : ""}`,
  });

  add({ key: "horaires", label: "Horaires d'ouverture", target: "Horaires", found: Boolean(draft.hours), count: draft.hours ? 1 : 0, missing: draft.hours ? [] : ["horaires d'ouverture"], hasCurrent: content.hours.length > 0, manual: content.hoursConfirmed, canMerge: false, current: content.hours.length ? `${hoursText(content.hours)}${content.hoursConfirmed ? "" : " (horaires types du métier, non vérifiés)"}` : "" });

  const c = content.contact;
  const fields: [string, string, string][] = [["téléphone", draft.phone, c.phone], ["e-mail", draft.email, c.email], ["adresse", draft.address, c.address], ["code postal", draft.postalCode, c.postalCode], ["ville", draft.city, c.city]];
  const news = fields.filter(([, found, now]) => found && norm(found) !== norm(now));
  add({
    key: "coordonnees",
    label: "Coordonnées",
    target: "Coordonnées",
    found: news.length > 0,
    count: fields.filter(([, found]) => found).length,
    missing: fields.filter(([, found]) => !found).map(([l]) => l),
    hasCurrent: fields.some(([, , now]) => now),
    // Les coordonnées viennent de la fiche du commerce : elles sont complétées, jamais écrasées par défaut.
    manual: true,
    canMerge: true,
    current: cut(fields.filter(([, , now]) => now).map(([, , now]) => now).join(" · "), 200),
  });

  const own = content.photos.own ?? [];
  add({ key: "photos", label: "Photos", target: "Photos du commerce, photo principale et galerie", found: draft.photos.length > 0, count: draft.photos.length, missing: draft.photos.length ? [] : ["photos"], hasCurrent: own.length > 0, manual: own.length > 0 || touched("photos"), canMerge: true, current: own.length ? `${own.length} photo${own.length > 1 ? "s" : ""} du commerce déjà ajoutée${own.length > 1 ? "s" : ""}` : "Photos de la bibliothèque du modèle" });

  const faq = block("faq");
  add({ key: "faq", label: "Questions fréquentes", target: "Sections du site › Questions fréquentes", found: draft.faq.length > 0, count: draft.faq.length, missing: draft.faq.length ? [] : ["questions fréquentes"], hasCurrent: Boolean(faq?.items?.length), manual: false, canMerge: true, current: faq?.items?.length ? `${faq.items.length} question${faq.items.length > 1 ? "s" : ""} du modèle` : "", ...(!isModel && { noSlot: "Ce site n'a pas de section « Questions fréquentes »." }) });

  const team = block("team");
  add({ key: "equipe", label: "Équipe", target: "Sections du site › Équipe", found: draft.team.length > 0, count: draft.team.length, missing: draft.team.length ? [] : ["présentation de l'équipe"], hasCurrent: Boolean(team?.items?.length), manual: false, canMerge: true, current: team?.items?.length ? `${team.items.length} personne${team.items.length > 1 ? "s" : ""} du modèle` : "", ...(!isModel && { noSlot: "Ce site n'a pas de section « Équipe »." }) });

  // La couleur est un choix de mise en forme : proposée, jamais appliquée d'office.
  add({ key: "couleur", label: "Couleur principale", target: "Style du site › Couleur", found: Boolean(draft.color), count: draft.color ? 1 : 0, missing: draft.color ? [] : ["couleur principale"], hasCurrent: Boolean(content.style?.color), manual: true, canMerge: false, current: content.style?.color ?? "", choice: "conserver", ...(!content.style && { noSlot: "Ce site garde les couleurs de son modèle d'origine." }) });
  return out;
}

/** Chiffres du récapitulatif. */
export function importStats(imp: SiteImport, plan: PlanSection[]) {
  const usable = plan.filter((s) => !s.noSlot);
  return {
    pages: imp.pages.length,
    texts: [imp.title, imp.tagline, imp.intro, imp.cta].filter(Boolean).length + imp.services.length + imp.faq.length + imp.team.length + imp.practical.length,
    images: imp.images.length,
    filled: usable.filter((s) => s.found || (s.key === "identite" && Boolean(imp.name))).map((s) => s.label),
    missing: [...new Set(plan.flatMap((s) => s.missing))],
  };
}

/** Range les photos du commerce dans le site : la première en photo principale, les suivantes dans la galerie. */
function placePhotos(c: SiteContent, lib: string[]) {
  const own = c.photos.own ?? [];
  if (!own.length) return;
  const rest = own.slice(1);
  c.photos.hero = own[0];
  c.photos.gallery = c.photos.gallery.map((g, i) => rest[i] ?? (own.includes(g) || !g ? (lib[i % Math.max(1, lib.length)] ?? g) : g));
}

const fill = (now: string, found: string, choice: Choice) => (choice === "remplacer" ? found || now : choice === "fusionner" ? now || found : now);

/**
 * Applique l'import au contenu du site, section par section, selon le choix de l'utilisateur :
 * remplacer, conserver l'existant, fusionner (compléter sans rien retirer) ou ignorer. Renvoie un nouveau contenu ;
 * rien n'est inventé : une information absente du brouillon laisse le champ du modèle tel quel.
 */
export function applyImport(content: SiteContent, draft: ImportDraft, choices: Partial<Record<SectionKey, Choice>>, opts: { library?: string[]; maxOwn?: number } = {}): SiteContent {
  const c = structuredClone(content);
  const on = (k: SectionKey) => {
    const v = choices[k] ?? "ignorer";
    return v === "remplacer" || v === "fusionner" ? v : null;
  };
  const touch = (k: string) => {
    if (!c.touched.includes(k)) c.touched.push(k);
  };
  const isModel = Boolean(c.model);

  if (on("identite") === "remplacer" && draft.name.trim()) c.businessName = draft.name.trim().slice(0, 120);

  const texts = on("accroche");
  if (texts) {
    c.title = fill(c.title, draft.title.trim().slice(0, 160), texts);
    if (texts === "remplacer") c.intro = draft.intro.trim().slice(0, 2000) || c.intro;
    else if (draft.intro.trim() && !norm(c.intro).includes(norm(draft.intro).slice(0, 60))) c.intro = [c.intro.trim(), draft.intro.trim()].filter(Boolean).join("\n\n").slice(0, 2000);
    c.ctaLabel = fill(c.ctaLabel, draft.cta.trim().slice(0, 40), texts);
    if (isModel && draft.tagline.trim()) c.words = { ...c.words, tagline: fill(c.words?.tagline ?? "", draft.tagline.trim().slice(0, 140), texts) };
    if (draft.intro.trim()) touch("intro");
  }

  const services = on("prestations");
  if (services && draft.services.length) {
    const max = isModel ? 30 : 20;
    const fresh: ServiceItem[] = draft.services
      .filter((s) => s.name.trim())
      .map((s) => ({ id: newId(), name: s.name.trim().slice(0, 120), description: s.description.trim().slice(0, 300), price: s.price.trim().slice(0, 40), ...(isModel && s.group?.trim() && { group: s.group.trim().slice(0, 60) }) }));
    if (services === "remplacer") c.services = fresh.slice(0, max);
    else {
      const known = new Set(c.services.map((s) => norm(s.name)));
      c.services = [...c.services, ...fresh.filter((s) => !known.has(norm(s.name)))].slice(0, max);
    }
    touch("services");
  }

  if (on("horaires") && draft.hours?.length === 7) {
    c.hours = draft.hours.map((h) => ({ day: h.day, closed: h.closed, slots: h.slots.slice(0, 3).map((s) => ({ ...s })) }));
    c.hoursConfirmed = true;
  }

  const contact = on("coordonnees");
  if (contact) {
    c.contact = {
      phone: fill(c.contact.phone, draft.phone.trim(), contact),
      email: fill(c.contact.email, draft.email.trim(), contact),
      address: fill(c.contact.address, draft.address.trim(), contact),
      postalCode: fill(c.contact.postalCode, draft.postalCode.trim(), contact),
      city: fill(c.contact.city, draft.city.trim(), contact),
    };
  }

  const photos = on("photos");
  const urls = draft.photos.filter((u) => /^https:\/\/[^\s"'<>]+$/.test(u));
  if (photos && urls.length) {
    const max = opts.maxOwn ?? 12;
    const own = photos === "remplacer" ? urls : [...(c.photos.own ?? []), ...urls];
    c.photos.own = [...new Set(own)].slice(0, max);
    placePhotos(c, opts.library ?? []);
    touch("photos");
  }

  const blockOf = (type: "faq" | "team", title: string) => {
    const blocks = (c.blocks ??= []);
    let b = blocks.find((x) => x.type === type);
    if (!b && blocks.length < 12) {
      b = { type, title, items: [] };
      // Avant l'action commerciale de fin de page, si elle existe.
      const at = blocks.findIndex((x) => x.type === "booking");
      if (at >= 0) blocks.splice(at, 0, b);
      else blocks.push(b);
    }
    return b;
  };
  const faq = on("faq");
  if (faq && isModel && draft.faq.length) {
    const b = blockOf("faq", "Questions fréquentes");
    if (b) {
      const fresh = draft.faq.filter((f) => f.question.trim() && f.answer.trim()).map((f) => ({ title: f.question.trim().slice(0, 160), text: f.answer.trim().slice(0, 500) }));
      const known = new Set((b.items ?? []).map((i) => norm(i.title)));
      b.items = (faq === "remplacer" ? fresh : [...(b.items ?? []), ...fresh.filter((f) => !known.has(norm(f.title)))]).slice(0, 12);
    }
  }
  const team = on("equipe");
  if (team && isModel && draft.team.length) {
    const b = blockOf("team", "L'équipe");
    if (b) {
      const fresh = draft.team.filter((t) => t.name.trim()).map((t) => ({ title: t.name.trim().slice(0, 160), ...(t.role.trim() && { value: t.role.trim().slice(0, 60) }), ...(t.text.trim() && { text: t.text.trim().slice(0, 500) }) }));
      const known = new Set((b.items ?? []).map((i) => norm(i.title)));
      b.items = (team === "remplacer" ? fresh : [...(b.items ?? []), ...fresh.filter((f) => !known.has(norm(f.title)))]).slice(0, 12);
    }
  }

  if (on("couleur") === "remplacer" && c.style && /^#[0-9a-f]{6}$/i.test(draft.color)) c.style = { ...c.style, color: draft.color.toLowerCase() };
  return c;
}

/** Nombres écrits dans un texte (prix, durées, années, numéros) : ils servent à vérifier qu'une réécriture n'ajoute aucun fait. */
const numbersOf = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", "."));

/**
 * Garde-fou des textes réécrits par l'IA : un texte qui contient un nombre absent des textes du site (prix, durée,
 * année, quantité), une adresse e-mail ou un lien est écarté, et le texte d'origine est gardé à sa place.
 * Les prestations et les questions qui n'existent pas sur le site sont retirées.
 */
export function guardAdapted(imp: SiteImport, a: AdaptedTexts): AdaptedTexts {
  const source = [imp.name, imp.title, imp.tagline, imp.intro, imp.city, imp.address, ...imp.services.flatMap((s) => [s.name, s.description, s.price, s.group ?? ""]), ...imp.faq.flatMap((f) => [f.question, f.answer]), ...imp.practical].join("\n");
  const known = new Set(numbersOf(source));
  const safe = (text: string, max: number) => {
    const t = text.replace(/\s+/g, " ").trim();
    if (!t || t.length > max || /https?:\/\/|www\.|@/.test(t)) return "";
    return numbersOf(t).every((n) => known.has(n)) ? t : "";
  };
  const services = new Set(imp.services.map((s) => norm(s.name)));
  const questions = new Set(imp.faq.map((f) => norm(f.question)));
  return {
    title: imp.title ? safe(a.title, 160) : "",
    tagline: imp.tagline ? safe(a.tagline, 140) : "",
    intro: imp.intro ? safe(a.intro, 2000) : "",
    services: a.services.filter((s) => services.has(norm(s.name))).map((s) => ({ name: s.name, description: safe(s.description, 300) })).filter((s) => s.description),
    faq: a.faq.filter((f) => questions.has(norm(f.question))).map((f) => ({ question: f.question, answer: safe(f.answer, 500) })).filter((f) => f.answer),
  };
}
