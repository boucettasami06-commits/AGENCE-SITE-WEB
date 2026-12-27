import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { hoursSummary, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

/* Une seule grille, d'un bout à l'autre : 12 colonnes (4 sur mobile), mêmes marges, mêmes gouttières.
   Le contenu occupe les colonnes 3 à 12 ; `sub` reprend ces dix colonnes pour que tout tombe sur les mêmes lignes. */
const wrap = "mx-auto w-full max-w-[90rem] px-5 @3xl:px-10";
const grid = "grid grid-cols-4 gap-x-4 @3xl:grid-cols-12 @3xl:gap-x-8";
const sub = "grid grid-cols-4 gap-x-4 @3xl:grid-cols-10 @3xl:gap-x-8";
const body = "text-[16px] leading-[1.7] text-(--ep-mid)";
const two = (n: number) => String(n).padStart(2, "0");

const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "l", "d"]);
/** Initiales du commerce, sans les petits mots (« Chez Marguerite & Fils » → MF). */
const initials = (name: string) => {
  const letters = name
    .split(/[\s'’\-–&]+/)
    .filter((w) => w && !SKIP.has(w.toLowerCase()) && /^[\p{L}\d]/u.test(w))
    .map((w) => w[0].toUpperCase());
  return letters.slice(0, 2).join("") || name.trim().slice(0, 1).toUpperCase();
};

/** Sections dont le contenu tient dans une liste : sans élément, on ne les affiche pas. */
const LISTS = new Set(["plans", "steps", "planning", "facts", "faq", "team"]);

/** Galerie : place de chaque photo sur la grille (colonnes, bande), format, et largeur dans la bande mobile. */
type Slot = { c: string; band: 1 | 2; a: string; w: string };
const BAND_1: Slot[] = [
  { c: "1 / span 5", band: 1, a: "4 / 3", w: "74cqw" },
  { c: "7 / span 2", band: 1, a: "3 / 4", w: "44cqw" },
  { c: "10 / span 3", band: 1, a: "4 / 5", w: "56cqw" },
];
const BAND_2: Record<number, Slot[]> = {
  1: [{ c: "8 / span 5", band: 2, a: "3 / 2", w: "74cqw" }],
  2: [
    { c: "3 / span 3", band: 2, a: "3 / 4", w: "48cqw" },
    { c: "8 / span 5", band: 2, a: "3 / 2", w: "74cqw" },
  ],
  3: [
    { c: "1 / span 3", band: 2, a: "3 / 4", w: "48cqw" },
    { c: "5 / span 4", band: 2, a: "1 / 1", w: "62cqw" },
    { c: "10 / span 3", band: 2, a: "3 / 2", w: "70cqw" },
  ],
};

function Arrow() {
  return (
    <svg viewBox="0 0 28 12" fill="none" stroke="currentColor" strokeWidth="1" className="ep-arrow" aria-hidden>
      <path d="M0 6h27M22 1l5 5-5 5" />
    </svg>
  );
}

/** Une section : un filet, son numéro dans la colonne étroite de gauche, le contenu dans les colonnes de droite. */
function Sec({ n, label, id, after, children }: { n: string; label?: string; id?: string; after?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 pb-24 @3xl:pb-40">
      <div className={wrap}>
        <div {...rv("line")} className="ep-rule" aria-hidden />
        <div className={`${grid} pt-4 @3xl:pt-5`}>
          <p className="ep-mark col-span-4 @3xl:sticky @3xl:top-6 @3xl:col-span-2 @3xl:self-start">
            <span className="ep-num" aria-hidden>{n}</span>
            {label && <span className="ep-label">{label}</span>}
          </p>
          <div className="col-span-4 mt-8 @3xl:col-span-10 @3xl:mt-0">{children}</div>
        </div>
        {after}
      </div>
    </section>
  );
}

/** Univers « Épure » : le vide comme matière. Une grille stricte, une seule famille en graisses légères, des filets d'un pixel. */
export function Epure({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const city = c.contact.city.trim();
  const hours = hoursSummary(c).filter((h) => h.hours !== "Fermé")[0];
  const mono = initials(c.businessName);

  /** Légende d'une photo du catalogue (vide pour une photo du commerce). */
  const caption = (i: number) => {
    const n = ctx.photos.length;
    if (!n) return "";
    const src = ctx.photos[((i % n) + n) % n];
    return ctx.trade?.photos.find((p) => src.includes(`/photos/${p.id}/`))?.alt ?? "";
  };

  // Photos de la galerie : toutes sauf la principale, six au plus, en deux bandes.
  const shots = Math.min(6, Math.max(3, ctx.photos.length - 1));
  const slots = [...BAND_1, ...(BAND_2[shots - 3] ?? [])];

  // Numéro de chaque section (01 : la présentation), rang de chaque figure (01 : l'ouverture), côté des gros plans.
  const shown = ctx.blocks.map((b) => !(LISTS.has(b.type) && !b.items?.length));
  const num: string[] = [];
  const fig: number[] = [];
  const flip: boolean[] = [];
  let sections = 1;
  let figures = 1;
  let features = 0;
  ctx.blocks.forEach((b, k) => {
    num[k] = two(shown[k] ? ++sections : sections);
    fig[k] = figures + 1;
    flip[k] = features % 2 === 1;
    if (b.type === "feature") {
      figures += 1;
      features += 1;
    }
    if (b.type === "gallery") figures += slots.length;
  });

  const h2 = (title: string | undefined, fallback: string) => (
    <h2 {...(title ? rv("up") : {})} className={title ? "ep-h2" : "sr-only"}>
      {title || fallback}
    </h2>
  );

  const block = (b: SiteBlock, k: number): ReactNode => {
    if (!shown[k]) return null;
    const items = b.items ?? [];
    switch (b.type) {
      case "offer": {
        // Le tableau des prix : nom, description discrète, prix aligné à droite — sur les colonnes de la page.
        const named = ctx.groups.some((g) => g.name);
        return (
          <Sec key={k} n={num[k]} label={b.kicker} id="offre">
            {h2(b.title ?? ctx.offerTitle, ctx.offerTitle)}
            <div className="mt-10 space-y-12 @3xl:mt-20 @3xl:space-y-16">
              {ctx.groups.map((g, gi) => (
                <div key={g.name || gi} {...rv("up")} className={sub}>
                  {named && g.name && <h3 className="ep-label ep-ink col-span-4 pb-3 @3xl:col-span-2 @3xl:pt-[1.2rem] @3xl:pb-0">{g.name}</h3>}
                  <ul className={`ep-table ep-table-end col-span-4 ${named ? "@3xl:col-span-8 @3xl:col-start-3" : "@3xl:col-span-10"}`}>
                    {g.items.map((s) => (
                      <li key={s.id} className={`grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-4 @3xl:gap-x-8 ${named ? "@3xl:grid-cols-8" : "@3xl:grid-cols-10"}`}>
                        <span className={`text-[16px] leading-snug @3xl:row-start-1 ${named ? "@3xl:col-span-3" : "@3xl:col-span-4"}`}>{s.name}</span>
                        {s.price && (
                          <span className={`max-w-[42cqw] text-right text-[15px] leading-snug @3xl:col-span-2 @3xl:row-start-1 @3xl:max-w-none ${named ? "@3xl:col-start-7" : "@3xl:col-start-9"}`}>{s.price}</span>
                        )}
                        {s.description && (
                          <span className={`col-span-2 mt-1 text-[15px] leading-snug text-(--ep-mid) @3xl:row-start-1 @3xl:mt-0 @3xl:text-[14px] ${named ? "@3xl:col-span-3 @3xl:col-start-4" : "@3xl:col-span-4 @3xl:col-start-5"}`}>{s.description}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className={`${sub} mt-8 items-baseline gap-y-4 @3xl:mt-10`}>
              {b.text && <p className={`col-span-4 text-[14px] leading-relaxed text-(--ep-mid) ${named ? "@3xl:col-span-5 @3xl:col-start-3" : "@3xl:col-span-6"}`}>{b.text}</p>}
              <p className="col-span-4 flex @3xl:col-span-3 @3xl:col-start-8 @3xl:justify-end">
                <a href="#reserver" className="ep-link ep-link-main">{ctx.cta}<Arrow /></a>
              </p>
            </div>
          </Sec>
        );
      }
      case "feature": {
        // Le gros plan : une photo au cadrage précis d'un côté, le titre en haut et le texte en bas de l'autre.
        const side = flip[k];
        const cap = caption(b.photo ?? 1) || b.kicker || c.businessName;
        return (
          <Sec key={k} n={num[k]} label={b.kicker}>
            <div className={`${sub} gap-y-8 @3xl:grid-rows-[auto_1fr]`}>
              <div className={`col-span-4 @3xl:col-span-4 @3xl:row-start-1 ${side ? "@3xl:col-start-1" : "@3xl:col-start-7"}`}>{h2(b.title, b.kicker ?? c.activity)}</div>
              <figure {...rv("up")} className={`col-span-3 @3xl:col-span-5 @3xl:row-span-2 @3xl:row-start-1 ${side ? "col-start-2 @3xl:col-start-6" : "@3xl:col-start-1"}`}>
                <div className="overflow-hidden">
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 40vw, 80vw" className="aspect-[4/5] w-full" />
                </div>
                <figcaption className="ep-cap">
                  <span>Fig. {two(fig[k])}</span>
                  <span>{cap}</span>
                </figcaption>
              </figure>
              <div className={`col-span-4 @3xl:col-span-4 @3xl:row-start-2 @3xl:self-end @3xl:pb-9 ${side ? "@3xl:col-start-1" : "@3xl:col-start-7"}`}>
                {b.text && <p {...rv("up")} className={`${body} text-[17px]`}>{b.text}</p>}
                {points(b.items).length > 0 && (
                  <ul {...rv("up", 80)} className="ep-table ep-table-end mt-7">
                    {points(b.items).map((p, i) => (
                      <li key={p} className="flex items-baseline gap-4 py-3 text-[15px] leading-snug">
                        <span className="ep-idx" aria-hidden>{two(i + 1)}</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <a href="#reserver" className="ep-link ep-link-main mt-5">{ctx.cta}<Arrow /></a>
              </div>
            </div>
          </Sec>
        );
      }
      case "plans":
        // Les formules : des lignes, pas des cartes — nom, contenu, prix en grande graisse légère à droite.
        return (
          <Sec key={k} n={num[k]} label={b.kicker}>
            {h2(b.title, b.kicker ?? ctx.offerTitle)}
            <ul className="ep-table ep-table-end mt-10 @3xl:mt-20">
              {items.map((p, i) => (
                <li key={p.title} {...rv("up", i * 60)} className={`${sub} items-baseline gap-y-3 py-7 @3xl:py-10`}>
                  <h3 className={`ep-h3 @3xl:col-span-3 @3xl:row-start-1 ${p.value ? "col-span-2" : "col-span-4"}`}>{p.title}</h3>
                  {p.value && <p className="ep-figure col-span-2 text-right @3xl:col-span-3 @3xl:col-start-8 @3xl:row-start-1">{p.value}</p>}
                  {(p.text || (p.points?.length ?? 0) > 0) && (
                    <div className="col-span-4 @3xl:col-span-4 @3xl:col-start-4 @3xl:row-start-1">
                      {p.text && <p className={body}>{p.text}</p>}
                      {p.points && p.points.length > 0 && (
                        <ul className="ep-dash mt-4 space-y-1.5 text-[15px] leading-snug">
                          {p.points.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex @3xl:justify-end">
              <a href="#reserver" className="ep-link ep-link-main">{ctx.cta}<Arrow /></a>
            </p>
          </Sec>
        );
      case "steps": {
        // Le déroulé : une ligne segmentée sur toute la grille, un point par étape.
        const n = items.length;
        const span = n === 4 ? "@3xl:col-span-3" : n === 2 ? "@3xl:col-span-6" : "@3xl:col-span-4";
        return (
          <Sec
            key={k}
            n={num[k]}
            label={b.kicker}
            after={
              <ol className={`${grid} mt-10 @3xl:mt-20 @3xl:gap-y-16`}>
                {items.map((s, i) => (
                  <li key={s.title} {...rv("up", i * 80)} className={`ep-step col-span-4 grid grid-cols-4 gap-x-4 pt-5 pb-9 @3xl:block @3xl:pb-0 ${span}`}>
                    <span className="ep-step-n" aria-hidden>
                      {i + 1}
                      <span> / {n}</span>
                    </span>
                    <div className="col-span-3 @3xl:mt-12 @3xl:pr-4">
                      <h3 className="ep-h3">{s.title}</h3>
                      {s.text && <p className={`${body} mt-3 @3xl:mt-4 @3xl:text-[15px]`}>{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            }
          >
            {h2(b.title, b.kicker ?? "Le déroulé")}
          </Sec>
        );
      }
      case "planning":
        // Le planning : un tableau fin, un jour par ligne, les créneaux sur les colonnes de la page.
        return (
          <Sec key={k} n={num[k]} label={b.kicker}>
            {h2(b.title, b.kicker ?? "La semaine")}
            <div className="ep-table ep-table-end mt-10 @3xl:mt-20">
              {items.map((d, i) => {
                const slotsOfDay = d.points ?? [];
                const timed = slotsOfDay.some((x) => x.includes(" · "));
                return (
                  <div key={d.title} {...rv("up", i * 40)} className={`${sub} gap-y-2 py-5`}>
                    <h3 className="ep-label ep-ink col-span-4 @3xl:col-span-2 @3xl:pt-[0.2rem]">{d.title}</h3>
                    {slotsOfDay.length > 0 ? (
                      <ul className={`col-span-4 grid gap-x-4 gap-y-3 @3xl:col-span-8 @3xl:gap-x-8 ${timed ? "grid-cols-2 @3xl:grid-cols-4" : "grid-cols-1 @3xl:grid-cols-2"}`}>
                        {slotsOfDay.map((x) => {
                          const [time, ...rest] = x.split(" · ");
                          const what = rest.join(" · ");
                          return (
                            <li key={x} className="text-[15px] leading-snug">
                              {what ? (
                                <>
                                  <span className="block">{time}</span>
                                  <span className="text-(--ep-mid)">{what}</span>
                                </>
                              ) : (
                                x
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="col-span-4 text-[15px] text-(--ep-faint) @3xl:col-span-8" aria-hidden>—</p>
                    )}
                  </div>
                );
              })}
            </div>
            {b.text && <p className="mt-6 text-[14px] leading-relaxed text-(--ep-mid)">{b.text}</p>}
          </Sec>
        );
      case "facts": {
        // Les chiffres : de grandes valeurs très légères, calées sur les colonnes, sans cadre.
        const span = items.length === 3 ? "@3xl:col-span-3" : "@3xl:col-span-5";
        return (
          <Sec key={k} n={num[k]} label={b.kicker ?? b.title}>
            <h2 className="sr-only">{b.title ?? b.kicker ?? "En chiffres"}</h2>
            <ul className={`${sub} @3xl:gap-y-14`}>
              {items.map((f, i) => (
                <li key={f.title} {...rv("up", i * 80)} className={`ep-fact col-span-4 flex items-baseline justify-between gap-6 py-5 first:pt-0 @3xl:block @3xl:py-0 ${span}`}>
                  <p className="ep-big">{f.value}</p>
                  <p className="ep-label max-w-[46%] text-right @3xl:mt-5 @3xl:max-w-[22ch] @3xl:text-left">{f.title}</p>
                </li>
              ))}
            </ul>
          </Sec>
        );
      }
      case "faq":
        // Les questions : une liste de lignes, la réponse en retrait de deux colonnes.
        return (
          <Sec key={k} n={num[k]} label={b.kicker}>
            {h2(b.title, b.kicker ?? "Questions fréquentes")}
            <div className="ep-table ep-table-end mt-10 @3xl:mt-20">
              {items.map((q, i) => (
                <details key={q.title} {...rv("up", i * 40)} className="ep-faq">
                  <summary className={`${sub} cursor-pointer items-baseline py-5 @3xl:py-6`}>
                    <span className="col-span-3 text-[1.0625rem] leading-snug text-balance @3xl:col-span-8 @3xl:text-[1.2rem] @3xl:tracking-[-0.01em]">{q.title}</span>
                    <span className="ep-plus self-center justify-self-end @3xl:col-start-10" aria-hidden />
                  </summary>
                  {q.text && (
                    <div className={sub}>
                      <p className={`${body} col-span-4 pb-7 @3xl:col-span-6 @3xl:col-start-3 @3xl:pb-9`}>{q.text}</p>
                    </div>
                  )}
                </details>
              ))}
            </div>
          </Sec>
        );
      case "team":
        // L'équipe : un générique — nom, rôle en petites capitales, quelques mots.
        return (
          <Sec key={k} n={num[k]} label={b.kicker}>
            {h2(b.title, b.kicker ?? "L'équipe")}
            <ul className="ep-table ep-table-end mt-10 @3xl:mt-20">
              {items.map((m, i) => (
                <li key={m.title} {...rv("up", i * 60)} className={`${sub} items-baseline gap-y-1.5 py-6 @3xl:py-8`}>
                  <h3 className="ep-h3 col-span-4 @3xl:col-span-3">{m.title}</h3>
                  {m.value && <p className="ep-label col-span-4 @3xl:col-span-3 @3xl:col-start-4">{m.value}</p>}
                  {m.text && <p className={`${body} col-span-4 mt-2 @3xl:col-span-4 @3xl:col-start-7 @3xl:mt-0 @3xl:text-[15px]`}>{m.text}</p>}
                </li>
              ))}
            </ul>
          </Sec>
        );
      case "zone": {
        // Le secteur : le texte à gauche, les communes en index sur deux colonnes à droite.
        const towns = points(b.items);
        return (
          <Sec key={k} n={num[k]} label={b.kicker}>
            <div className={`${sub} gap-y-10`}>
              <div className="col-span-4 @3xl:col-span-5">
                {h2(b.title, b.kicker ?? "Secteur")}
                {b.text && <p {...rv("up", 80)} className={`${body} mt-6 text-[17px] @3xl:mt-8`}>{b.text}</p>}
              </div>
              {towns.length > 0 && (
                <ul {...rv("up", 120)} className="col-span-4 grid grid-cols-2 content-start gap-x-4 border-t border-(--ep-line-2) @3xl:col-span-4 @3xl:col-start-7 @3xl:gap-x-8 @3xl:border-t-0 @3xl:pt-1">
                  {towns.map((t, i) => (
                    <li key={t} className="flex items-baseline gap-3 border-b border-(--ep-line) py-3 text-[16px] leading-snug">
                      <span className="ep-idx" aria-hidden>{two(i + 1)}</span>
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Sec>
        );
      }
      case "gallery":
        // La galerie : deux bandes de formats différents, de larges gouttières, toutes les photos posées sur une même ligne.
        return (
          <Sec
            key={k}
            n={num[k]}
            label={b.kicker}
            after={
              <div className="ep-band mt-10 @3xl:mt-20">
                {slots.map((s, i) => (
                  <figure key={i} data-rv="up" data-band={s.band} className="ep-shot" style={{ "--d": `${(i % 3) * 80}ms`, "--c": s.c, "--r": s.band * 2 - 1, "--a": s.a, "--w": s.w } as CSSProperties}>
                    <div>
                      <Pic ctx={ctx} i={i + 1} sizes="(min-width: 768px) 40vw, 75vw" />
                    </div>
                    <figcaption className="ep-cap">
                      <span>Fig. {two(fig[k] + i)}</span>
                      {items[i]?.title && <span>{items[i].title}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            }
          >
            {h2(b.title, b.kicker ?? "Galerie")}
          </Sec>
        );
      case "booking":
        // La réservation : fond blanc, champs soulignés, un seul aplat — le bouton.
        return (
          <Sec key={k} n={num[k]} label={b.kicker ?? c.businessName} id="reserver">
            <div className={`${sub} gap-y-12`}>
              <div className="col-span-4 @3xl:col-span-3">
                {h2(b.title ?? ctx.cta, ctx.cta)}
                {b.text && <p {...rv("up", 80)} className={`${body} mt-6 @3xl:mt-8`}>{b.text}</p>}
                {phone && (
                  <p className="mt-7 @3xl:mt-10">
                    <span className="ep-label block">Par téléphone</span>
                    <a href={telHref(phone)} className="ep-tel">{phone}</a>
                  </p>
                )}
                {hours && <p className={`ep-label text-balance ${phone ? "mt-3" : "mt-7 @3xl:mt-10"}`}>{hours.days} · {hours.hours}</p>}
              </div>
              <div {...rv("up", 120)} className="ep-form col-span-4 @3xl:col-span-6 @3xl:col-start-5">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
              </div>
            </div>
          </Sec>
        );
    }
  };

  return (
    <div className="u-epure">
      {/* Ouverture : pas de photo plein écran. Le titre en haut à gauche, une seule photo calée en bas à droite, du blanc entre les deux. */}
      <header>
        <div className={`${wrap} flex min-h-[min(var(--vh,100svh),62rem)] flex-col`}>
          <nav aria-label="Navigation principale" className="flex items-center justify-between gap-5 py-4 @3xl:py-6 @4xl:grid @4xl:grid-cols-12 @4xl:gap-x-8">
            <p className="flex min-w-0 items-center gap-3 @4xl:col-span-6">
              <span className="ep-logo" aria-hidden>{mono}</span>
              <span className="ep-brand">{c.businessName}</span>
            </p>
            <div className="hidden items-center gap-8 @4xl:col-span-4 @4xl:flex">
              <a href="#offre" className="ep-nav">{ctx.offerTitle}</a>
              <a href="#infos" className="ep-nav">Infos pratiques</a>
              {phone && <a href={telHref(phone)} className="ep-nav whitespace-nowrap">{phone}</a>}
            </div>
            <a href="#reserver" className="ep-link ep-link-main shrink-0 text-right @4xl:col-span-2 @4xl:justify-self-end">{ctx.cta}</a>
          </nav>

          <div className={`${grid} flex-1 content-start pb-8 @3xl:grid-rows-[auto_1fr_auto] @3xl:content-normal @3xl:pb-10`}>
            <div className="col-span-4 pt-[15cqw] @3xl:col-span-9 @3xl:pt-[7cqw]">
              <p className="ep-label flex items-center gap-3">
                <span className="ep-dot" aria-hidden />
                <span>
                  {c.activity}
                  {city && ` — ${city}`}
                </span>
              </p>
              <h1 className="ep-h1 mt-6 @3xl:mt-8" data-model-title>{c.title}</h1>
            </div>
            <div className="col-span-4 mt-7 @3xl:col-span-4 @3xl:row-start-3 @3xl:mt-0 @3xl:self-end @3xl:pb-8">
              {ctx.tagline && <p className="max-w-[34ch] text-[17px] leading-[1.6] text-(--ep-mid)">{ctx.tagline}</p>}
              <div className="mt-5 flex flex-wrap items-center gap-x-9 gap-y-0 @3xl:mt-7">
                <a href="#reserver" className="ep-link ep-link-main">{ctx.cta}<Arrow /></a>
                <a href="#offre" className="ep-link">{ctx.ctaMore}</a>
              </div>
              {hours && <p className="ep-label mt-5 @3xl:mt-8">{hours.days} · {hours.hours}</p>}
            </div>
            <figure className="col-span-3 col-start-2 mt-12 @3xl:col-span-6 @3xl:col-start-7 @3xl:row-span-2 @3xl:row-start-2 @3xl:mt-14 @3xl:self-end">
              <div className="overflow-hidden">
                <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 50vw, 80vw" className="aspect-[4/5] w-full @3xl:aspect-[3/2]" />
              </div>
              <figcaption className="ep-cap">
                <span>Fig. 01</span>
                <span>{caption(0) || [c.activity, city].filter(Boolean).join(", ")}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </header>

      {/* 01 — La présentation : un premier paragraphe en grand, la suite décalée de deux colonnes. */}
      <Sec n="01" label={c.businessName}>
        <h2 className="sr-only">{c.businessName}</h2>
        <div {...rv("up")} className={`${sub} ep-lede gap-y-6 @3xl:gap-y-10 [&>p]:col-span-4 @3xl:[&>p]:col-span-5 @3xl:[&>p]:col-start-5 @3xl:[&>p:first-child]:col-span-9 @3xl:[&>p:first-child]:col-start-1`}>
          <Paragraphs text={c.intro} />
        </div>
      </Sec>

      {ctx.blocks.map(block)}

      {/* Infos pratiques : trois colonnes de la même grille. */}
      <Sec n={two(sections + 1)} label={city || undefined} id="infos">
        <h2 {...rv("up")} className="ep-h2">Infos pratiques</h2>
        <div className={`${sub} mt-10 gap-y-12 @3xl:mt-20`}>
          <div className="col-span-4 @3xl:col-span-4">
            <h3 className="ep-label ep-ink">Horaires</h3>
            <HoursList c={c} className="ep-hours mt-4 text-[15px]" />
            {!c.hoursConfirmed && !c.fictitious && <p className="mt-3 text-[13px] text-(--ep-mid)">Horaires indicatifs, à confirmer par téléphone.</p>}
          </div>
          <div className="col-span-4 @3xl:col-span-3 @3xl:col-start-5">
            <h3 className="ep-label ep-ink">Accès</h3>
            <address className="mt-4 border-t border-(--ep-line-2) pt-3 text-[16px] leading-[1.7] not-italic">
              {c.contact.address && (
                <>
                  {c.contact.address}
                  <br />
                </>
              )}
              {c.contact.postalCode} {c.contact.city}
            </address>
            <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="ep-link mt-3">Voir l&apos;itinéraire<Arrow /></a>
          </div>
          <div className="col-span-4 @3xl:col-span-3 @3xl:col-start-8">
            <h3 className="ep-label ep-ink">Contact</h3>
            <ul className="mt-4 border-t border-(--ep-line-2) pt-1 text-[16px]">
              {phone && (
                <li>
                  <a href={telHref(phone)} className="inline-flex min-h-11 items-center">{phone}</a>
                </li>
              )}
              {c.contact.email && (
                <li>
                  <a href={`mailto:${c.contact.email}`} className="inline-flex min-h-11 items-center break-all">{c.contact.email}</a>
                </li>
              )}
            </ul>
            <a href="#reserver" className="ep-link ep-link-main mt-1">{ctx.cta}<Arrow /></a>
          </div>
        </div>
      </Sec>

      <footer className="pb-28 @3xl:pb-12">
        <div className={wrap}>
          <div className="ep-rule" aria-hidden />
          <div className={`${grid} items-center gap-y-4 pt-6`}>
            <p className="col-span-4 flex items-center gap-3 @3xl:col-span-5">
              <span className="ep-logo" aria-hidden>{mono}</span>
              <span className="ep-brand">{c.businessName}</span>
            </p>
            <p className="ep-label col-span-4 @3xl:col-span-3 @3xl:col-start-7">
              {c.activity}
              {city && ` — ${city}`}
            </p>
            <div className="col-span-4 @3xl:col-span-3 @3xl:col-start-10 [&>p]:text-(--ep-mid)">
              <FictitiousNote c={c} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
