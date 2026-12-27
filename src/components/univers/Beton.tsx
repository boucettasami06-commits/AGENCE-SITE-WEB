import type { CSSProperties, ReactNode } from "react";
import type { ServiceItem, SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";

/* ---------- Outils ---------- */

/** Conteneur : ses bords gauche et droit sont les lignes extrêmes de la grille de construction. */
const wrap = "b-in mx-auto w-full max-w-[88rem] px-3 @3xl:px-10";
/** Retrait d'un contenu par rapport à la ligne de grille qui le borde. */
const cell = "px-3.5 @3xl:px-5";

const pad2 = (n: number) => String(n).padStart(2, "0");
const vars = (v: Record<string, string | number>) => v as CSSProperties;

const STOP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "&", "l", "d", "un", "une", "à", "a", "en", "sur", "pour"]);
const WEAK_END = /(^|\s)(à|a|de|du|des|d'|et|ou|le|la|les|l'|un|une|en|au|aux|pour|sur|par|sans|avec|votre|vos|notre|nos)$/i;

/** Monogramme : initiales du nom, sans les mots de liaison. */
function initials(name: string, max = 2) {
  const all = name.split(/[\s'’\-.]+/).filter(Boolean);
  const kept = all.filter((w) => !STOP.has(w.toLowerCase()) && /\p{L}/u.test(w));
  return ((kept.length ? kept : all).slice(0, max).map((w) => w[0]).join("") || "·").toUpperCase();
}

/** Titre d'ouverture découpé en trois lignes équilibrées (pleine, contour, accent). */
function splitTitle(title: string): string[] {
  const words = title.trim().split(/\s+/).filter(Boolean).reduce<string[]>((acc, w) => {
    if (acc.length && /^[:;!?»–—-]+$/.test(w)) acc[acc.length - 1] += `\u00a0${w}`;
    else acc.push(w);
    return acc;
  }, []);
  if (words.length <= 3) return words;
  let best: string[] = [title];
  let bestScore = Infinity;
  for (let i = 1; i < words.length - 1; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const parts = [words.slice(0, i), words.slice(i, j), words.slice(j)].map((p) => p.join(" "));
      const lens = parts.map((p) => p.length);
      let score = Math.max(...lens) + 0.3 * (Math.max(...lens) - Math.min(...lens));
      for (const p of parts.slice(0, 2)) {
        if (/[,:;.!?]$/.test(p)) score -= 1.5;
        if (WEAK_END.test(p)) score += 4;
      }
      if (score < bestScore) {
        bestScore = score;
        best = parts;
      }
    }
  }
  return best;
}

/** Créneau le plus représentatif de la semaine : celui qui couvre le plus de jours d'affilée. */
function mainHours(c: ModelCtx["c"]) {
  const at = (abbr: string) => c.hours.findIndex((h) => `${h.day.slice(0, 3)}.` === abbr);
  let best: { days: string; hours: string } | undefined;
  let span = 0;
  for (const g of hoursSummary(c)) {
    if (g.hours === "Fermé") continue;
    const [from, to] = g.days.split(" → ");
    const n = to ? at(to) - at(from) + 1 : 1;
    if (n > span) {
      span = n;
      best = g;
    }
  }
  return best;
}

const longestWord = (text: string) => Math.max(1, ...text.split(/[\s\u00a0-]+/).map((w) => w.length));

/** Mot incrusté dans la photo d'un gros plan : le premier mot plein du titre. */
function bigWord(title?: string) {
  const words = (title ?? "")
    .split(/[\s,.;:!?()«»"]+/)
    .map((w) => w.replace(/^[\p{L}]{1,2}['’]/u, ""))
    .filter(Boolean);
  return words.find((w) => w.length >= 5 && !STOP.has(w.toLowerCase())) ?? [...words].sort((a, b) => b.length - a.length)[0] ?? "";
}

interface Reg {
  name: string;
  items: ServiceItem[];
  /** Numéro de la première ligne (le registre est numéroté en continu). */
  start: number;
  letter: string;
  cont: boolean;
}

/** Registre des prestations réparti sur deux colonnes de hauteur voisine, sans changer l'ordre. */
function register(groups: ModelCtx["groups"]): Reg[][] {
  let src = groups.filter((g) => g.items.length).map((g, i) => ({ name: g.name, items: g.items, letter: String.fromCharCode(65 + (i % 26)), cont: false }));
  if (src.length === 1 && src[0].items.length > 5) {
    const g = src[0];
    const half = Math.ceil(g.items.length / 2);
    src = [{ ...g, items: g.items.slice(0, half) }, { ...g, items: g.items.slice(half), cont: true }];
  }
  const weight = (g: { items: ServiceItem[] }) => g.items.length + 1.6;
  const total = src.reduce((n, g) => n + weight(g), 0);
  const cols: Reg[][] = [[], []];
  let sum = 0;
  let line = 1;
  for (const g of src) {
    const w = weight(g);
    const left = cols[0].length === 0 || (cols[1].length === 0 && sum + w / 2 <= total / 2);
    cols[left ? 0 : 1].push({ ...g, start: line });
    sum += w;
    line += g.items.length;
  }
  return cols.filter((c) => c.length);
}

/** Titre de repli d'une section sans titre (libellés d'interface). */
const LABEL: Partial<Record<SiteBlock["type"], string>> = { feature: "Gros plan", plans: "Formules", steps: "Déroulé", planning: "Planning", faq: "Questions fréquentes", team: "Équipe", zone: "Secteur", gallery: "Galerie" };

/* ---------- Éléments de dessin ---------- */

const Arrow = ({ down = false }: { down?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" className={`b-arrow ${down ? "rotate-90" : ""}`} aria-hidden>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

/** Repères en croix posés sur les lignes de la grille, à la jonction de deux sections. */
const Marks = () => (
  <div className="b-marks" aria-hidden>
    <i /><i /><i /><i /><i />
  </div>
);

/** Ligne d'annotation d'une section : numéro, sur-titre, cote, position dans la page. */
function Note({ no, total, label, as: Tag = "p" }: { no: string; total: string; label?: string; as?: "p" | "h2" }) {
  return (
    <Tag className="b-mono flex items-center gap-3">
      <span className="b-no">{no}</span>
      {label && <span className="min-w-0">{label}</span>}
      <span className="b-cote min-w-6 flex-1" aria-hidden />
      <span aria-hidden>{no}/{total}</span>
    </Tag>
  );
}

function Head({ no, total, kicker, title, className = "", narrow = false }: { no: string; total: string; kicker?: string; title?: string; className?: string; narrow?: boolean }) {
  return (
    <div className={className}>
      <Note no={no} total={total} label={kicker} />
      {title && <h2 {...rv("up", 60)} className={`b-display b-h2 mt-5 @3xl:mt-7 ${narrow ? "b-h2-col" : ""}`}>{title}</h2>}
    </div>
  );
}

/** Univers « Béton » : charbon et gris béton, grille de construction apparente, capitales condensées, photos contrastées. */
export function Beton({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email.trim();
  const city = c.contact.city.trim();
  const hours = mainHours(c);
  const address = fullAddress(c);
  const logo = initials(c.businessName);
  const total = pad2(ctx.blocks.length + 2);
  const lines = splitTitle(c.title);
  const lineStyle = ["", "b-outline", "b-accent-text"];

  // Alternance des fonds : charbon, béton clair ; les chiffres prennent le béton foncé après une section sombre.
  type Tone = "dark" | "light" | "mid";
  const tones = ctx.blocks.reduce<Tone[]>((acc, b) => {
    const afterDark = acc.length > 0 && acc[acc.length - 1] === "dark";
    acc.push(b.type === "booking" ? "dark" : afterDark ? (b.type === "facts" ? "mid" : "light") : "dark");
    return acc;
  }, []);

  const facts = [
    hours && { label: "Horaires", value: `${hours.days} · ${hours.hours}`, cls: "col-span-2 @3xl:col-span-1" },
    city && { label: "Ville", value: city, cls: phone ? "" : "col-span-2 @3xl:col-span-1" },
    address && { label: "Adresse", value: address, cls: "hidden @3xl:block" },
    phone && { label: "Téléphone", value: phone, href: telHref(phone), cls: city ? "" : "col-span-2 @3xl:col-span-1" },
  ].filter(Boolean) as { label: string; value: string; href?: string; cls: string }[];

  const block = (b: SiteBlock, k: number): ReactNode => {
    const tone = `b-${tones[k]}`;
    const no = pad2(k + 2);
    const items = b.items ?? [];
    const title = b.title ?? LABEL[b.type];
    switch (b.type) {
      case "offer": {
        const cols = register(ctx.groups);
        return (
          <section key={k} id="offre" className={`${tone} scroll-mt-4`}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={b.title ?? ctx.offerTitle} className={cell} />
                {cols.length > 0 && (
                  <div className={`mt-10 grid gap-y-10 @3xl:mt-14 ${cols.length > 1 ? "@3xl:grid-cols-2" : ""}`}>
                    {cols.map((col, ci) => (
                      <div key={ci} className={`${cell} space-y-10 ${cols.length > 1 ? (ci ? "@3xl:pl-[8.333%]" : "@3xl:pr-[8.333%]") : ""}`}>
                        {col.map((g) => (
                          <div key={`${g.letter}${g.start}`} {...rv("up", ci * 80)}>
                            <div className="flex items-end justify-between gap-4 border-b-[3px] border-(--fg) pb-2.5">
                              <h3 className="b-display flex min-w-0 items-baseline gap-3 text-[1.75rem] leading-[0.95] @3xl:text-[2rem]">
                                <span className="b-mono shrink-0 text-(--mut)" aria-hidden>{g.letter}</span>
                                {g.name || b.title || ctx.offerTitle}
                                {g.cont && <span className="b-mono text-(--mut)">suite</span>}
                              </h3>
                              <span className="b-mono shrink-0 text-(--mut)" aria-hidden>[{pad2(g.items.length)}]</span>
                            </div>
                            <ul>
                              {g.items.map((s, si) => (
                                <li key={s.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-x-3 border-b border-(--rule) py-3.5">
                                  <span className="b-mono pt-[0.3rem] text-(--mut)" aria-hidden>{pad2(g.start + si)}</span>
                                  <div className="min-w-0">
                                    <p className="text-[17px] leading-snug font-semibold">{s.name}</p>
                                    {s.description && <p className="mt-1 text-[15px] leading-normal text-(--mut)">{s.description}</p>}
                                  </div>
                                  {s.price && <span className="b-price">{s.price}</span>}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
                <div className={`${cell} mt-10 flex flex-col gap-6 @3xl:mt-14 @3xl:flex-row @3xl:items-center @3xl:justify-between`}>
                  {b.text ? <p className="b-mono b-mono-text max-w-2xl text-(--mut)">{b.text}</p> : <span />}
                  <a href="#reserver" className="b-btn shrink-0 self-start">{ctx.cta}<Arrow /></a>
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "feature": {
        const flip = k % 2 === 1;
        const word = bigWord(title);
        const pts = points(b.items);
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative grid @3xl:grid-cols-12">
                <Marks />
                <figure className={`b-fig b-wordfig relative overflow-hidden @3xl:col-span-6 @3xl:row-start-1 ${flip ? "@3xl:col-start-7" : "@3xl:col-start-1"}`}>
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 50vw, 100vw" className="b-ph absolute inset-0 h-full w-full" />
                  <span className="b-tag absolute top-0 left-0">Fig. {no}</span>
                  {word && <span className="b-display b-word" style={vars({ "--n": Math.max(4, word.length) })} aria-hidden>{word}</span>}
                </figure>
                <div className={`${cell} py-12 @3xl:col-span-5 @3xl:row-start-1 @3xl:self-center @3xl:py-20 ${flip ? "@3xl:col-start-1" : "@3xl:col-start-8"}`}>
                  <Head no={no} total={total} kicker={b.kicker} title={title} narrow />
                  {b.text && <p {...rv("up", 120)} className="mt-6 text-[17px] leading-[1.7] text-(--mut)">{b.text}</p>}
                  {pts.length > 0 && (
                    <ul {...rv("up", 160)} className="mt-8 border-t-[3px] border-(--fg)">
                      {pts.map((p, i) => (
                        <li key={p} className="flex gap-4 border-b border-(--rule) py-3.5 text-[16px] leading-snug font-medium">
                          <span className="b-mono pt-[0.2rem] text-(--mut)" aria-hidden>{String.fromCharCode(65 + (i % 26))}</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                  <a href="#reserver" className="b-btn mt-9">{ctx.cta}<Arrow /></a>
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        if (!items.length) return null;
        const n = items.length;
        const colsN = n <= 4 ? n : 3;
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={title} className={cell} />
                <div className="mt-10 grid gap-y-4 @3xl:mt-14 @3xl:grid-cols-(--cols) @3xl:gap-y-0" style={vars({ "--cols": `repeat(${colsN}, minmax(0, 1fr))` })}>
                  {items.map((p, i) => {
                    const main = n === 3 && i === 1;
                    return (
                      <article key={p.title} className={`b-plan flex flex-col ${cell} pt-4 pb-7 @3xl:pb-9 ${main ? "b-accent" : ""}`}>
                        <p className="b-mono flex items-center justify-between gap-3 text-(--mut)" aria-hidden>
                          <span>N° {pad2(i + 1)}</span>
                          <span>{pad2(i + 1)}/{pad2(n)}</span>
                        </p>
                        <h3 className="b-display mt-6 text-[2rem] leading-[0.95]">{p.title}</h3>
                        {p.value && <p className="b-display b-fit mt-5" style={vars({ "--n": Math.max(4, p.value.length) })}>{p.value}</p>}
                        {p.text && <p className="mt-5 text-[16px] leading-relaxed text-(--mut)">{p.text}</p>}
                        {p.points && p.points.length > 0 && (
                          <ul className="mt-6 border-t border-(--rule-2)">
                            {p.points.map((x) => (
                              <li key={x} className="flex gap-3 border-b border-(--rule) py-2.5 text-[15px] leading-snug">
                                <span className="b-mono pt-[0.15rem]" aria-hidden>+</span>
                                {x}
                              </li>
                            ))}
                          </ul>
                        )}
                        <a href="#reserver" className="b-link mt-auto self-start pt-8">{ctx.cta}<Arrow /></a>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "steps": {
        if (!items.length) return null;
        const n = items.length;
        const colsN = n <= 4 ? n : n <= 6 ? 3 : 4;
        const fill = (colsN - (n % colsN)) % colsN;
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={title} className={cell} />
                <ol className="b-steps mt-10 grid @3xl:mt-14 @3xl:grid-cols-(--cols)" style={vars({ "--cols": `repeat(${colsN}, minmax(0, 1fr))` })}>
                  {items.map((s, i) => (
                    <li key={s.title} className="b-step grid grid-cols-[5.5rem_minmax(0,1fr)] content-start @3xl:block">
                      <p className="b-mono col-span-2 flex items-center gap-3">
                        <span className="b-tab">Phase {pad2(i + 1)}</span>
                        <span className="b-cote flex-1" aria-hidden />
                        <span className="pr-3 text-(--mut)" aria-hidden>{pad2(i + 1)}/{pad2(n)}</span>
                      </p>
                      <span className="b-display b-outline b-step-n pl-3.5 @3xl:pl-5" aria-hidden>{pad2(i + 1)}</span>
                      <div className="pt-5 pr-3.5 pb-6 @3xl:px-5 @3xl:pt-2 @3xl:pb-8">
                        <h3 className="b-display text-[1.7rem] leading-[0.95] @3xl:text-[1.9rem]">{s.title}</h3>
                        {s.text && <p className="mt-3 text-[16px] leading-relaxed text-(--mut)">{s.text}</p>}
                      </div>
                    </li>
                  ))}
                  {Array.from({ length: fill }, (_, i) => (
                    <li key={`vide-${i}`} className="b-step b-hatch hidden @3xl:block" aria-hidden />
                  ))}
                </ol>
              </div>
            </div>
          </section>
        );
      }
      case "planning": {
        if (!items.length) return null;
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={title} className={cell} />
                <div className="mt-10 border-t-[3px] border-(--fg) @3xl:mt-14">
                  {items.map((d, i) => {
                    const slots = d.points ?? [];
                    return (
                      <div key={d.title} className="grid border-b border-(--rule-2) @3xl:grid-cols-12">
                        <h3 className={`b-display ${cell} flex items-baseline gap-3 pt-4 pb-1 text-[1.9rem] leading-none @3xl:col-span-2 @3xl:py-4`}>
                          <span className="b-mono text-(--mut)" aria-hidden>{pad2(i + 1)}</span>
                          <span className="min-w-0">{d.title}</span>
                        </h3>
                        {slots.length > 0 ? (
                          <ul className="grid grid-cols-2 @3xl:col-span-10 @3xl:grid-cols-5">
                            {slots.map((x) => {
                              const [time, ...rest] = x.split(" · ");
                              return (
                                <li key={x} className={`${cell} py-3 @3xl:py-4`}>
                                  <span className="b-time">{time}</span>
                                  {rest.length > 0 && <span className="mt-0.5 block text-[15px] leading-snug text-(--mut)">{rest.join(" · ")}</span>}
                                </li>
                              );
                            })}
                            {Array.from({ length: (5 - (slots.length % 5)) % 5 }, (_, j) => (
                              <li key={`vide-${j}`} className="b-hatch b-hatch-soft hidden @3xl:block" aria-hidden />
                            ))}
                          </ul>
                        ) : (
                          <div className="b-hatch min-h-6 @3xl:col-span-10" aria-hidden />
                        )}
                      </div>
                    );
                  })}
                </div>
                {b.text && <p className={`${cell} b-mono b-mono-text mt-6 max-w-3xl text-(--mut)`}>{b.text}</p>}
              </div>
            </div>
          </section>
        );
      }
      case "facts": {
        if (!items.length) return null;
        const colsN = Math.min(4, items.length);
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-14 @3xl:py-20">
                <Marks />
                <div className={cell}>
                  {b.title ? <Head no={no} total={total} kicker={b.kicker} title={title} /> : <Note as="h2" no={no} total={total} label={b.kicker ?? "En chiffres"} />}
                </div>
                <dl className="mt-8 grid @3xl:mt-10 @3xl:grid-cols-(--cols)" style={vars({ "--cols": `repeat(${colsN}, minmax(0, 1fr))` })}>
                  {items.map((f, i) => (
                    <div key={f.title} className={`b-fact ${cell} flex flex-col-reverse pb-8`}>
                      <dt className="b-mono mt-3 flex gap-3 border-t-[3px] border-(--fg) pt-3">
                        <span className="text-(--mut)" aria-hidden>{pad2(i + 1)}</span>
                        <span>{f.title}</span>
                      </dt>
                      <dd className="b-display b-fit b-fit-xl" style={vars({ "--n": Math.max(2, (f.value ?? "").length) })}>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        );
      }
      case "faq": {
        if (!items.length) return null;
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={title} className={cell} />
                <div className="mt-10 border-t-[3px] border-(--fg) @3xl:mt-14">
                  {items.map((q, i) => (
                    <details key={q.title} className="b-faq border-b border-(--rule-2)">
                      <summary className={`${cell} grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-4 @3xl:grid-cols-12 @3xl:py-5`}>
                        <span className="b-mono hidden text-(--mut) @3xl:col-span-1 @3xl:block" aria-hidden>Q.{pad2(i + 1)}</span>
                        <span className="b-display text-[1.5rem] leading-[1.02] @3xl:col-span-9 @3xl:text-[2rem]">{q.title}</span>
                        <span className="b-faq-mark @3xl:col-span-2 @3xl:justify-self-end" aria-hidden />
                      </summary>
                      {q.text && (
                        <div className={`${cell} grid pb-7 @3xl:grid-cols-12`}>
                          <p className="text-[16px] leading-[1.7] text-(--mut) @3xl:col-span-7 @3xl:col-start-2 @3xl:text-[17px]">{q.text}</p>
                        </div>
                      )}
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "team": {
        if (!items.length) return null;
        const n = items.length;
        const colsN = n <= 4 ? n : 3;
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={title} className={cell} />
                <ul className="mt-10 grid gap-3 px-3.5 @3xl:mt-14 @3xl:grid-cols-(--cols) @3xl:gap-0 @3xl:px-0" style={vars({ "--cols": `repeat(${colsN}, minmax(0, 1fr))` })}>
                  {items.map((m, i) => (
                    <li key={m.title} {...rv("up", i * 70)} className="flex @3xl:p-3">
                      <article className="b-plate flex w-full flex-col">
                        <p className="b-mono flex items-center justify-between gap-3" aria-hidden>
                          <span>ID—{pad2(i + 1)}</span>
                          <span className="b-slot" />
                          <span>{pad2(i + 1)}/{pad2(n)}</span>
                        </p>
                        <div className="mt-7 flex items-end gap-4">
                          <span className="b-display b-plate-mono" aria-hidden>{initials(m.title)}</span>
                          <div className="min-w-0">
                            <h3 className="b-display text-[1.9rem] leading-[0.92]">{m.title}</h3>
                            {m.value && <p className="b-mono mt-2">{m.value}</p>}
                          </div>
                        </div>
                        {m.text && <p className="mt-5 border-t border-(--rule-2) pt-4 text-[15px] leading-relaxed">{m.text}</p>}
                        <span className="mt-auto block pt-5" aria-hidden><span className="b-barcode" /></span>
                      </article>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      }
      case "zone": {
        const pts = points(b.items);
        if (!pts.length && !b.text) return null;
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative grid gap-y-10 py-16 @3xl:grid-cols-12 @3xl:py-24">
                <Marks />
                <div className={`${cell} @3xl:col-span-5`}>
                  <Head no={no} total={total} kicker={b.kicker} title={title} narrow />
                  {b.text && <p {...rv("up", 120)} className="mt-6 max-w-xl text-[17px] leading-[1.7] text-(--mut)">{b.text}</p>}
                  <div className="b-situ mt-8" aria-hidden>
                    {city && <span className="b-tag">{city}</span>}
                  </div>
                </div>
                {pts.length > 0 && (
                  <ol className={`grid content-start self-start border-t-[3px] border-(--fg) @3xl:col-span-6 @3xl:col-start-7 ${pts.length > 8 ? "@xl:grid-cols-2" : ""}`}>
                    {pts.map((p, i) => (
                      <li key={p} className={`${cell} flex items-center gap-3 border-b border-(--rule-2) py-3.5 @3xl:gap-4 ${pts.length > 8 ? "" : "@3xl:py-4"}`}>
                        <span className="b-target" aria-hidden />
                        <span className={`b-display min-w-0 leading-none ${pts.length > 8 ? "text-[1.5rem]" : "text-[1.6rem] @3xl:text-[2rem]"}`}>{p}</span>
                        <span className="b-cote min-w-4 flex-1" aria-hidden />
                        <span className="b-mono shrink-0 text-(--mut)" aria-hidden>R.{pad2(i + 1)}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </section>
        );
      }
      case "gallery": {
        const n = Math.min(6, Math.max(0, ctx.photos.length - 1));
        if (!n) return null;
        const spans = ({ 1: [12], 2: [7, 5], 3: [7, 5, 12], 4: [7, 5, 5, 7], 5: [7, 5, 4, 4, 4], 6: [7, 5, 3, 3, 3, 3] } as Record<number, number[]>)[n];
        const frame: Record<number, { col: string; box: string }> = {
          12: { col: "@3xl:col-span-12", box: "@3xl:aspect-[21/9]" },
          7: { col: "@3xl:col-span-7", box: "@3xl:aspect-[4/3]" },
          5: { col: "@3xl:col-span-5", box: "@3xl:aspect-auto @3xl:flex-1" },
          4: { col: "@3xl:col-span-4", box: "@3xl:aspect-[4/3]" },
          3: { col: "@3xl:col-span-3", box: "@3xl:aspect-[4/5]" },
        };
        return (
          <section key={k} className={tone}>
            <div className={wrap}>
              <div className="relative py-16 @3xl:py-24">
                <Marks />
                <Head no={no} total={total} kicker={b.kicker} title={title} className={cell} />
                <div className="mt-10 grid grid-cols-2 gap-px @3xl:mt-14 @3xl:grid-cols-12">
                  {spans.map((s, i) => {
                    const wide = i === 0 || (i === n - 1 && n % 2 === 0);
                    const caption = items[i]?.title;
                    return (
                      <figure key={i} {...rv("up", (i % 4) * 60)} className={`b-fig flex min-w-0 flex-col ${wide ? "col-span-2" : ""} ${frame[s].col}`}>
                        <div className={`relative overflow-hidden ${i === 0 ? "aspect-[4/3]" : wide ? "aspect-[16/9]" : "aspect-square"} ${frame[s].box}`}>
                          <Pic ctx={ctx} i={i + 1} sizes={s >= 7 ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 34vw, 50vw"} className="b-ph absolute inset-0 h-full w-full" />
                        </div>
                        <figcaption className="b-mono flex flex-col gap-x-3 gap-y-0.5 px-2.5 py-2.5 @3xl:flex-row @3xl:px-3">
                          <span className="shrink-0 text-(--mut)">Fig. {no}.{i + 1}</span>
                          {caption && <span className="min-w-0 @3xl:truncate">{caption}</span>}
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "booking": {
        const call = b.title ?? ctx.cta;
        return (
          <section key={k} id="reserver" className="scroll-mt-0">
            <div className="b-accent">
              <div className={wrap}>
                <div className={`relative ${cell} pt-12 pb-10 @3xl:pt-16 @3xl:pb-14`}>
                  <Marks />
                  <Note no={no} total={total} label={b.kicker ?? c.businessName} />
                  <h2 className="b-display b-call mt-6 @3xl:mt-8" style={vars({ "--w": Math.max(7, longestWord(call)) })}>{call}</h2>
                  <p className="b-mono mt-8 flex items-center gap-3" aria-hidden>
                    <span className="b-call-arrow"><Arrow down /></span>
                    <span className="b-cote flex-1" />
                  </p>
                </div>
              </div>
            </div>
            <div className={tone}>
              <div className={wrap}>
                <div className="relative grid gap-y-10 py-12 @3xl:grid-cols-12 @3xl:py-20">
                  <div className={`${cell} @3xl:col-span-5`}>
                    {b.text && <p {...rv("up")} className="max-w-md text-[1.2rem] leading-[1.5] font-medium @3xl:text-[1.35rem]">{b.text}</p>}
                    <dl className="mt-8 border-t-[3px] border-(--fg)">
                      {phone && (
                        <div className="border-b border-(--rule-2) py-4">
                          <dt className="b-mono text-(--mut)">Téléphone</dt>
                          <dd className="mt-1"><a href={telHref(phone)} className="b-display b-phone">{phone}</a></dd>
                        </div>
                      )}
                      {hours && (
                        <div className="border-b border-(--rule-2) py-4">
                          <dt className="b-mono text-(--mut)">Horaires</dt>
                          <dd className="b-mono b-val mt-1.5">{hours.days} · {hours.hours}</dd>
                        </div>
                      )}
                      {address && (
                        <div className="border-b border-(--rule-2) py-4">
                          <dt className="b-mono text-(--mut)">Adresse</dt>
                          <dd className="b-mono b-val mt-1.5">{address}</dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  <div {...rv("up", 100)} className="px-3.5 @3xl:col-span-6 @3xl:col-start-7 @3xl:px-0">
                    <div className="b-form">
                      <p className="b-mono b-form-head" aria-hidden>
                        <span>Votre demande</span>
                        <span>N° {no}</span>
                      </p>
                      <div className="p-5 @3xl:p-8">
                        <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }
    }
  };

  return (
    <div className="u-beton">
      {/* Grille de construction : treize lignes verticales sur toute la hauteur de la page. */}
      <div className="b-grid" aria-hidden>
        <div className="mx-auto h-full w-full max-w-[88rem] px-3 @3xl:px-10">
          <div className="b-grid-in">
            {Array.from({ length: 13 }, (_, i) => <i key={i} />)}
          </div>
        </div>
      </div>

      <header className="b-dark relative flex min-h-[min(var(--vh,100svh),60rem)] flex-col">
        <nav className="b-in border-b border-(--rule-2)" aria-label="Navigation principale">
          <div className="mx-auto flex w-full max-w-[88rem] items-stretch px-3 @3xl:px-10">
            <div className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-3 pl-3.5 @3xl:gap-4 @3xl:py-3 @3xl:pl-5">
              <span className="b-display b-logo" aria-hidden>{logo}</span>
              <span className="b-display b-brand min-w-0">{c.businessName}</span>
            </div>
            <div className="hidden items-stretch @4xl:flex">
              <a href="#offre" className="b-navlink">{ctx.offerTitle}</a>
              <a href="#infos" className="b-navlink">Infos pratiques</a>
              {phone && <a href={telHref(phone)} className="b-navlink">{phone}</a>}
            </div>
            <a href="#reserver" className="b-display b-navcta">{ctx.cta}</a>
          </div>
        </nav>

        <div className="relative flex flex-1 flex-col">
          <div className="b-hero-ph">
            <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 65vw, 180vw" className="b-ph-main h-full w-full" />
          </div>
          <div className={`${wrap} flex flex-1 flex-col justify-end`}>
            <div className={`${cell} relative pt-24 pb-8 @3xl:pt-20 @3xl:pb-12`}>
              <p className="b-mono b-hero-note flex items-center gap-3">
                <span className="b-sq" aria-hidden />
                <span>{c.activity}{city && ` — ${city}`}</span>
              </p>
              <h1 className="b-display b-title mt-4 @3xl:mt-6" style={vars({ "--n": Math.max(8, ...lines.map((l) => l.length)), "--w": Math.max(10, longestWord(c.title)) })} data-model-title>
                {lines.map((l, i) => (
                  <span key={i} className={lineStyle[i % 3]}>{l}{i < lines.length - 1 ? " " : ""}</span>
                ))}
              </h1>
              <div className="mt-6 grid gap-6 @3xl:mt-9 @3xl:grid-cols-12 @3xl:items-end">
                {ctx.tagline && <p className="max-w-[34rem] text-[17px] leading-[1.5] text-(--fg) @3xl:col-span-5 @3xl:text-[1.15rem]">{ctx.tagline}</p>}
                <div className="flex flex-wrap gap-3 @3xl:col-span-7">
                  <a href="#reserver" className="b-btn">{ctx.cta}<Arrow /></a>
                  <a href="#offre" className="b-btn b-btn-line">{ctx.ctaMore}</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {facts.length > 0 && (
          <div className="b-in b-bar border-t border-(--rule-2)">
            <div className="mx-auto w-full max-w-[88rem] px-3 @3xl:px-10">
              <dl className="grid grid-cols-2 @3xl:grid-cols-(--cols)" style={vars({ "--cols": `repeat(${facts.length}, minmax(0, 1fr))` })}>
                {facts.map((f) => (
                  <div key={f.label} className={`${cell} min-w-0 py-3 @3xl:py-4 ${f.cls}`}>
                    <dt className="b-mono text-(--mut)">{f.label}</dt>
                    <dd className="b-mono b-val mt-1">{f.href ? <a href={f.href} className="b-tap">{f.value}</a> : f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </header>

      <section className="b-light">
        <div className={wrap}>
          <div className="relative grid gap-y-10 py-16 @3xl:grid-cols-12 @3xl:py-24">
            <Marks />
            <div className={`${cell} @3xl:col-span-5`}>
              <Note no="01" total={total} label={c.activity} />
              <h2 {...rv("up", 60)} className="b-display b-name mt-5 @3xl:mt-7" style={vars({ "--w": Math.max(7, longestWord(c.businessName)) })}>{c.businessName}</h2>
            </div>
            <div {...rv("up", 120)} className={`${cell} b-intro @3xl:col-span-6 @3xl:col-start-7 @3xl:pt-12`}>
              <Paragraphs text={c.intro} />
              <a href="#offre" className="b-link mt-8">{ctx.ctaMore}<Arrow /></a>
            </div>
            <figure className="b-fig @3xl:col-span-12">
              <div className="relative aspect-[4/3] overflow-hidden @3xl:aspect-[21/8]">
                <Pic ctx={ctx} i={Math.max(0, ctx.photos.length - 1)} sizes="(min-width: 768px) 95vw, 100vw" className="b-ph absolute inset-0 h-full w-full" />
                <span className="b-tag absolute top-0 left-0">Fig. 01</span>
              </div>
              <figcaption className="b-mono flex items-center gap-3 px-3.5 pt-3 @3xl:px-5" aria-hidden>
                <span className="b-cote flex-1"><span>{c.businessName}{city && ` — ${city}`}</span></span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="b-light scroll-mt-4">
        <div className={wrap}>
          <div className="relative py-16 @3xl:py-24">
            <Marks />
            <Head no={total} total={total} kicker={city || c.activity} title="Infos pratiques" className={cell} />
            <div className="b-cart mt-10 grid @3xl:mt-14 @3xl:grid-cols-12">
              <div className="b-cart-cell @3xl:col-span-5">
                <h3 className="b-mono b-cart-h"><span className="b-sq" aria-hidden />Horaires</h3>
                <div className={`${cell} py-4`}>
                  <HoursList c={c} className="b-hours text-[16px]" rowClass="border-b border-(--rule) last:border-b-0" />
                  {!c.hoursConfirmed && !c.fictitious && <p className="b-mono b-mono-text mt-3 text-(--mut)">Horaires indicatifs, à confirmer par téléphone.</p>}
                </div>
              </div>
              <div className="b-cart-cell flex flex-col @3xl:col-span-4">
                <h3 className="b-mono b-cart-h"><span className="b-sq" aria-hidden />Accès</h3>
                <div className={`${cell} flex flex-1 flex-col py-5`}>
                  <address className="b-display text-[2rem] leading-[0.98] not-italic @3xl:text-[2.3rem]">
                    {c.contact.address}
                    {c.contact.address && <br />}
                    {c.contact.postalCode} {c.contact.city}
                  </address>
                  <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="b-link mt-auto self-start pt-8">Voir l&apos;itinéraire<Arrow /></a>
                </div>
              </div>
              <div className="b-cart-cell flex flex-col @3xl:col-span-3">
                <h3 className="b-mono b-cart-h"><span className="b-sq" aria-hidden />Contact</h3>
                <div className={`${cell} flex flex-1 flex-col py-5`}>
                  {(phone || email) && (
                    <ul className="mb-8 space-y-1">
                      {phone && <li><a href={telHref(phone)} className="b-display b-tap text-[2rem] leading-none @3xl:text-[2.3rem]">{phone}</a></li>}
                      {email && <li><a href={`mailto:${email}`} className="b-tap text-[16px] font-medium break-all underline decoration-(--rule-2) underline-offset-4">{email}</a></li>}
                    </ul>
                  )}
                  {!phone && !email && <div className="b-hatch b-hatch-soft mb-6 min-h-12 flex-1" aria-hidden />}
                  <a href="#reserver" className="b-btn mt-auto self-start">{ctx.cta}<Arrow /></a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="b-dark">
        <div className={wrap}>
          <div className={`relative ${cell} pt-12 pb-28 @3xl:pt-16 @3xl:pb-12`}>
            <Marks />
            <p className="b-display b-outline b-foot" style={vars({ "--n": Math.max(8, c.businessName.length), "--w": Math.max(7, longestWord(c.businessName)) })}>{c.businessName}</p>
            <div className="mt-8 flex flex-col gap-4 border-t border-(--rule-2) pt-5 @3xl:flex-row @3xl:items-center @3xl:justify-between">
              <p className="b-mono flex items-center gap-3">
                <span className="b-display b-logo b-logo-sm" aria-hidden>{logo}</span>
                <span>{c.activity}{city && ` — ${city}`}</span>
              </p>
              <FictitiousNote c={c} dark />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
