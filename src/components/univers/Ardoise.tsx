import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconClock, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";

const wrap = "mx-auto w-full max-w-[78rem] px-5 @3xl:px-10";

const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "l", "d"]);
/** Initiales du commerce pour le logo, sans les petits mots (« Chez Marguerite & Fils » → MF). */
const monogram = (name: string) => {
  const letters = name
    .split(/[\s'’\-–·.,&/]+/)
    .filter((w) => w && !SKIP.has(w.toLowerCase()))
    .map((w) => /\p{L}|\d/u.exec(w)?.[0] ?? "")
    .filter(Boolean);
  return (letters.slice(0, 2).join("") || name.trim().slice(0, 1)).toUpperCase();
};
/** Initiales d'une personne (deux lettres au plus). */
const initials = (name: string) =>
  name
    .split(/[\s\-]+/)
    .map((w) => /\p{L}/u.exec(w)?.[0] ?? "")
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

/* ---------- Tracés à main levée (craie sur l'ardoise, stylo sur la nappe) ---------- */

function Stroke({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 14" preserveAspectRatio="none" className={`ua-stroke ${className}`} aria-hidden>
      <path d="M3 8.6C40 5.2 76 4.3 119 6.3c42 2 80 3.2 118-1.4" />
      <path d="M34 11.7c40-1.5 84-1.3 136 .4" />
    </svg>
  );
}
function Ring({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" preserveAspectRatio="none" className={`ua-doodle ${className}`} aria-hidden>
      <path d="M66 5C32 2 6 13 5 30c-1 17 24 26 57 25 31-1 54-11 53-27C114 12 90 3 50 8" />
    </svg>
  );
}
function Box({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 80" preserveAspectRatio="none" className={`ua-doodle ${className}`} aria-hidden>
      <path d="M9 6c62-3 192-4 285-1 3 21 3 46 1 69-82 3-202 3-290 0C2 52 3 27 6 4" />
    </svg>
  );
}
function Curl({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 44" className={`ua-doodle ${className}`} aria-hidden>
      <path d="M4 8c15-6 33-2 42 13 2 4 3 8 4 13" />
      <path d="M39 27c4 3 8 6 11 8 2-5 5-10 9-13" />
    </svg>
  );
}
function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 28" className={`ua-doodle ${className}`} aria-hidden>
      <path d="M4 15c3 2 6 6 8 9C16 14 21 8 29 3" />
    </svg>
  );
}
function Cross({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={`ua-doodle ${className}`} aria-hidden>
      <path d="M14.5 4c-.6 6-.4 13 0 20" />
      <path d="M4 14.4c7-.8 14-.7 20 0" />
    </svg>
  );
}
function Spot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 32" className={`ua-doodle ${className}`} aria-hidden>
      <path d="M13 29C8 22 4 17 4 12a9 9 0 0 1 18-.4C22 17 18 22 13 29Z" />
      <path d="M11 11.5c1-2 4-1.5 4 .6s-3 2.6-4 .6" />
    </svg>
  );
}

/** Libellé souligné d'un trait à main levée. */
function Ul({ children }: { children: ReactNode }) {
  return (
    <span className="ua-ul">
      {children}
      <Stroke />
    </span>
  );
}

function Mark({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`ua-mark ${className}`} aria-hidden>
      <span>{text}</span>
    </span>
  );
}

/** Titre de section posé sur la nappe : annotation au stylo, titre en Playfair. */
function Head({ kicker, title, center = false }: { kicker?: string; title?: string; center?: boolean }) {
  if (!kicker && !title) return null;
  return (
    <div className={center ? "text-center" : ""}>
      {kicker && (
        <p {...rv("up")} className="ua-hand text-[1.6rem] leading-tight text-(--u-pen)">
          {kicker}
        </p>
      )}
      {title && (
        <h2 {...rv("up", 60)} className="ua-serif mt-1 text-[clamp(2.05rem,4.4cqw,3.3rem)] leading-[1.08] font-medium tracking-[-0.01em]">
          {title}
        </h2>
      )}
      <Stroke className={`mt-4 h-[9px] w-24 text-(--u-pen) ${center ? "mx-auto" : ""}`} />
    </div>
  );
}

/** Titre écrit à la craie sur l'ardoise. */
function ChalkHead({ kicker, title, fx, center = false }: { kicker?: string; title?: string; fx?: CSSProperties; center?: boolean }) {
  if (!kicker && !title) return null;
  return (
    <div className={center ? "text-center" : ""}>
      {kicker && <p className="text-[12.5px] font-semibold tracking-[0.2em] text-(--u-chalk-accent) uppercase">{kicker}</p>}
      {title && (
        <h2 className="ua-hand mt-2 text-[clamp(2.9rem,7cqw,5rem)] leading-[0.95] font-bold" style={fx}>
          {title}
        </h2>
      )}
      <Stroke className={`mt-3 h-[11px] w-[min(15rem,60%)] text-(--u-chalk) opacity-90 ${center ? "mx-auto" : ""}`} />
    </div>
  );
}

const PRINTS = [
  { box: "w-[86%] @3xl:w-[38%] ua-r1", img: "aspect-[5/4]" },
  { box: "w-[46%] @3xl:w-[24%] @3xl:mt-14 ua-r2", img: "aspect-[3/4]" },
  { box: "w-[46%] @3xl:w-[30%] @3xl:-mt-3 ua-r3", img: "aspect-square" },
  { box: "w-[46%] @3xl:w-[27%] @3xl:-mt-6 ua-r4", img: "aspect-square" },
  { box: "w-[46%] @3xl:w-[36%] @3xl:mt-8 ua-r5", img: "aspect-[3/4] @3xl:aspect-[5/4]" },
  { box: "w-[86%] @3xl:w-[25%] @3xl:-mt-10 ua-r6", img: "aspect-[5/4] @3xl:aspect-[3/4]" },
];

/** Ardoise : l'adresse de quartier. L'ardoise à la craie pour ce qui se mange et se réserve, la nappe crème pour ce qui se raconte. */
export function Ardoise({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = (c.contact.email ?? "").trim();
  const hours = hoursSummary(c).filter((h) => h.hours !== "Fermé")[0];
  const mono = monogram(c.businessName);
  const place = [c.activity, c.contact.city].filter(Boolean).join(" · ");
  const address = fullAddress(c);
  /* Grain de craie : filtre SVG en ligne, réservé au rendu en grand (pas aux vignettes). */
  const fx: CSSProperties | undefined = ctx.hd ? { filter: "url(#ua-chalk)" } : undefined;
  const board = c.services.slice(0, 3);

  const block = (b: SiteBlock, k: number): ReactNode => {
    switch (b.type) {
      case "offer": {
        const n = Math.min(3, ctx.groups.length);
        return (
          <section key={k} id="offre" className="scroll-mt-6 py-16 @3xl:py-24">
            <div className={wrap}>
              <div {...rv("up")} className="ua-board">
                <div className="ua-frame">
                  <div className="ua-slate px-5 pt-9 pb-10 @3xl:px-12 @3xl:pt-14 @3xl:pb-14 @5xl:px-16">
                    <ChalkHead kicker={b.kicker} title={b.title ?? ctx.offerTitle} fx={fx} />
                    <div className="ua-cols mt-10 @3xl:mt-14" data-n={n}>
                      {ctx.groups.map((g, gi) => (
                        <div key={g.name || gi} className="ua-group pb-10">
                          {g.name && (
                            <div className="mb-4">
                              <h3 className="ua-hand text-[2.15rem] leading-none text-(--u-chalk-accent)">{g.name}</h3>
                              <Stroke className="mt-1.5 h-[8px] w-20 text-(--u-chalk-accent) opacity-80" />
                            </div>
                          )}
                          <ul>
                            {g.items.map((s) => (
                              <li key={s.id} className="ua-item py-2.5">
                                <div className="flex items-baseline gap-2.5">
                                  <span className="ua-serif text-[1.16rem] leading-snug">{s.name}</span>
                                  <span className="ua-dots" aria-hidden />
                                  {s.price && <span className="ua-price">{s.price}</span>}
                                </div>
                                {s.description && <p className="mt-0.5 pr-6 text-[15px] leading-normal text-(--u-chalk-dim) @3xl:text-[15.5px]">{s.description}</p>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t border-dashed border-(--u-chalk-line) pt-7">
                      {b.text && (
                        <p className="flex max-w-2xl items-start gap-3 text-[15.5px] leading-relaxed text-(--u-chalk-dim)">
                          <Curl className="mt-0.5 h-6 w-8 shrink-0 text-(--u-chalk-accent)" />
                          <span>{b.text}</span>
                        </p>
                      )}
                      <a href="#reserver" className="ua-btn w-full @3xl:w-auto">{ctx.cta}</a>
                    </div>
                  </div>
                </div>
                <div className="ua-ledge" aria-hidden />
              </div>
            </div>
          </section>
        );
      }
      case "feature": {
        const notes = points(b.items);
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={`${wrap} grid items-center gap-10 @3xl:grid-cols-2 @3xl:gap-12 @5xl:gap-16`}>
              <div {...rv("scale")} className={k % 2 ? "@3xl:order-2" : ""}>
                <div className="ua-plate">
                  <div className="ua-napkin ua-vichy" aria-hidden />
                  <div className="ua-dish">
                    <span>
                      <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 40vw, 90vw" />
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 100)} className="mt-6 max-w-xl text-[1.0625rem] leading-[1.8] text-(--u-ink-dim)">{b.text}</p>}
                {notes.length > 0 && (
                  <ul {...rv("up", 160)} className="mt-7 space-y-2.5">
                    {notes.map((p) => (
                      <li key={p} className="ua-note flex items-start gap-3">
                        <Tick className="mt-0.5 h-6 w-7 shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <a {...rv("up", 220)} href="#reserver" className="ua-btn mt-9">{ctx.cta}</a>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        const items = b.items ?? [];
        const cols = items.length === 4 ? 4 : Math.min(3, Math.max(1, items.length));
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-[1.0625rem] leading-relaxed text-(--u-ink-dim)">{b.text}</p>}
              <div className="mx-auto mt-12 grid max-w-[26rem] gap-8 @3xl:max-w-none @3xl:grid-cols-2 @4xl:mt-20 @4xl:grid-cols-(--cols) @4xl:gap-7" style={{ "--cols": `repeat(${cols}, minmax(0, 1fr))` } as CSSProperties}>
                {items.map((p, i) => {
                  const main = items.length === 3 && i === 1;
                  const inner = (
                    <>
                      <h3 className="ua-serif text-[1.65rem] leading-tight font-medium italic">{p.title}</h3>
                      {p.value && (
                        <p className="ua-menu-price">
                          {p.value}
                          <Ring />
                        </p>
                      )}
                      {p.text && <p className={`mt-4 text-[15.5px] leading-relaxed ${main ? "text-(--u-chalk-dim)" : "text-(--u-ink-dim)"}`}>{p.text}</p>}
                      {p.points && p.points.length > 0 && (
                        <ul className="ua-menu-list">
                          {p.points.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto pt-4">
                        <a href="#reserver" className="ua-link">
                          <Ul>{ctx.cta}</Ul>
                        </a>
                      </div>
                    </>
                  );
                  return (
                    <div key={p.title} {...rv("up", i * 80)} className={`ua-menu-wrap ${main ? "ua-menu-raise" : ""}`}>
                      {main ? (
                        <article className="ua-menu ua-menu-slate">
                          <div className="ua-frame">
                            <div className="ua-slate">{inner}</div>
                          </div>
                        </article>
                      ) : (
                        <article className="ua-menu">{inner}</article>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }
      case "steps": {
        const items = b.items ?? [];
        return (
          <section key={k} className="ua-kraft overflow-x-clip py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              {b.text && <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-(--u-ink-dim)">{b.text}</p>}
              {items.length > 0 && (
                <div className="ua-rail mt-12 @4xl:mt-16">
                  <ol className="ua-steps" style={{ "--n": Math.min(4, items.length) } as CSSProperties}>
                    {items.map((s, i) => (
                      <li key={s.title} className="ua-ticket-wrap">
                        <span className="ua-pin" aria-hidden />
                        <div {...rv("up", i * 80)} className="ua-ticket">
                          <span className="ua-num">
                            {i + 1}
                            <Ring />
                          </span>
                          <h3 className="ua-serif mt-3 text-[1.45rem] leading-tight font-medium">{s.title}</h3>
                          {s.text && <p className="mt-2.5 text-[15.5px] leading-relaxed text-(--u-ink-dim)">{s.text}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>
        );
      }
      case "planning": {
        const items = b.items ?? [];
        return (
          <section key={k} className="ua-slate ua-wall py-16 @3xl:py-24">
            <div className={wrap}>
              <ChalkHead kicker={b.kicker} title={b.title} fx={fx} />
              {items.length > 0 && (
                <div className="ua-week mt-10 @3xl:mt-14" style={{ "--n": items.length } as CSSProperties}>
                  {items.map((d, i) => (
                    <div key={d.title} {...rv("up", i * 45)} className="ua-day">
                      <div>
                        <h3>{d.title}</h3>
                        <Stroke />
                      </div>
                      <ul>
                        {(d.points ?? []).map((x) => {
                          const [time, ...rest] = x.split(" · ");
                          return rest.length ? (
                            <li key={x}>
                              <span className="ua-time">{time}</span>
                              {rest.join(" · ")}
                            </li>
                          ) : (
                            <li key={x}>{x}</li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6 @3xl:mt-14">
                {b.text && (
                  <p className="ua-boxed text-[1rem] leading-relaxed text-(--u-chalk)">
                    <Box />
                    <span className="relative">{b.text}</span>
                  </p>
                )}
                <a href="#reserver" className="ua-btn-chalk">{ctx.cta}</a>
              </div>
            </div>
          </section>
        );
      }
      case "facts": {
        const items = b.items ?? [];
        if (!items.length) return null;
        return (
          <section key={k} className="ua-facts overflow-x-clip py-10 @3xl:py-20">
            {b.title ? (
              <div className={`${wrap} mb-10`}>
                <Head kicker={b.kicker} title={b.title} center />
              </div>
            ) : (
              <h2 className="sr-only">En chiffres</h2>
            )}
            <div className="relative">
              <div className="ua-runner ua-vichy" aria-hidden />
              <dl className={`${wrap} ua-coasters`}>
                {items.map((f, i) => (
                  <div key={f.title} {...rv("scale", i * 90)} className="ua-coaster">
                    <dd>{f.value}</dd>
                    <dt>{f.title}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      }
      case "faq":
        return (
          <section key={k} className="ua-stitch py-16 @3xl:py-24">
            <div className={`${wrap} grid gap-10 @4xl:grid-cols-[0.8fr_1.5fr] @4xl:gap-16`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p className="mt-5 max-w-md text-[1.0625rem] leading-relaxed text-(--u-ink-dim)">{b.text}</p>}
                {phone && (
                  <a {...rv("up", 120)} href={telHref(phone)} className="mt-6 inline-flex min-h-[48px] items-center gap-3">
                    <IconPhone className="h-5 w-5 text-(--u-pen)" />
                    <span className="ua-phone">{phone}</span>
                  </a>
                )}
              </div>
              <div>
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)} className="ua-faq">
                    <summary className="flex min-h-[4rem] items-center gap-3 py-4">
                      <span className="ua-faq-n" aria-hidden>{i + 1}.</span>
                      <span className="ua-serif flex-1 text-[1.2rem] leading-snug font-medium text-pretty @3xl:text-[1.3rem]">{q.title}</span>
                      <Cross className="ua-plus" />
                    </summary>
                    {q.text && <p className="pr-4 pb-6 pl-11 text-[1rem] leading-[1.75] text-(--u-ink-dim) @3xl:pr-12">{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team": {
        const items = b.items ?? [];
        return (
          <section key={k} className="ua-slate ua-wall py-16 @3xl:py-24">
            <div className={wrap}>
              <ChalkHead kicker={b.kicker} title={b.title} fx={fx} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-[1.0625rem] leading-relaxed text-(--u-chalk-dim)">{b.text}</p>}
              <ul className="mt-12 grid gap-9 @3xl:mt-16 @3xl:flex @3xl:flex-wrap @3xl:justify-center @3xl:gap-x-14 @3xl:gap-y-14">
                {items.map((m, i) => (
                  <li key={m.title} {...rv("up", i * 80)} className="ua-member flex items-center gap-5 @3xl:w-[17.5rem] @3xl:flex-col @3xl:gap-0 @3xl:text-center">
                    <span className="ua-oval" aria-hidden>
                      <span>{initials(m.title)}</span>
                    </span>
                    <div className="min-w-0 @3xl:mt-6">
                      <h3 className="ua-hand text-[1.9rem] leading-none @3xl:text-[2.2rem]">{m.title}</h3>
                      {m.value && <p className="mt-2 text-[12.5px] font-semibold tracking-[0.16em] text-(--u-chalk-accent) uppercase">{m.value}</p>}
                      {m.text && <p className="mt-2.5 text-[15.5px] leading-relaxed text-(--u-chalk-dim)">{m.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      }
      case "zone": {
        const places = points(b.items);
        return (
          <section key={k} className="ua-stitch overflow-x-clip py-16 @3xl:py-24">
            <div className={`${wrap} grid items-center gap-12 ${places.length ? "@4xl:grid-cols-[1fr_1.05fr] @4xl:gap-16" : ""}`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 100)} className="mt-6 max-w-xl text-[1.0625rem] leading-[1.8] text-(--u-ink-dim)">{b.text}</p>}
                <a {...rv("up", 160)} href="#reserver" className="ua-btn mt-8">{ctx.cta}</a>
              </div>
              {places.length > 0 && (
                <div {...rv("up", 80)}>
                  <div className="ua-hang">
                    <span className="ua-nail" aria-hidden />
                    <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="ua-cord" aria-hidden>
                      <path d="M2 60 100 5 198 60" />
                    </svg>
                    <div className="ua-frame">
                      <div className="ua-slate px-6 py-8 @3xl:px-9 @3xl:py-10">
                        <ul className="grid gap-x-6 gap-y-4 @xl:grid-cols-2">
                          {places.map((p) => (
                            <li key={p} className="ua-place flex items-start gap-2.5">
                              <Spot className="mt-0.5 h-6 w-5 shrink-0 text-(--u-chalk-accent)" />
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const shots = ctx.photos.slice(1, 7);
        if (!shots.length) return null;
        return (
          <section key={k} className="overflow-x-clip py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              <div className="mt-12 flex flex-wrap items-start justify-center gap-x-[4%] gap-y-8 @3xl:mt-16 @3xl:gap-x-[3%] @3xl:gap-y-4">
                {shots.map((_, i) => {
                  const p = PRINTS[i % PRINTS.length];
                  const caption = b.items?.[i]?.title;
                  return (
                    <div key={i} {...rv("up", (i % 3) * 80)} className={p.box}>
                      <figure className={`ua-print ${caption ? "" : "ua-print-bare"}`}>
                        <span className={`ua-print-img ${p.img}`}>
                          <Pic ctx={ctx} i={i + 1} sizes="(min-width: 768px) 38vw, 86vw" />
                        </span>
                        {caption && <figcaption>{caption}</figcaption>}
                      </figure>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="ua-vichy ua-booking scroll-mt-0 px-3 py-12 @3xl:px-8 @3xl:py-24">
            <div {...rv("up")} className="ua-carton mx-auto grid w-full max-w-[70rem] @4xl:grid-cols-[0.85fr_1.15fr]">
              <Mark text={mono} className="ua-mark-lg ua-seal" />
              <div className="px-6 pt-11 pb-8 @3xl:px-12 @3xl:py-14">
                <p className="ua-hand pr-16 text-[1.6rem] leading-tight text-(--u-pen)">{b.kicker ?? c.businessName}</p>
                <h2 className="ua-serif mt-1 text-[clamp(2rem,4cqw,3rem)] leading-[1.08] font-medium tracking-[-0.01em]">{b.title ?? ctx.cta}</h2>
                <Stroke className="mt-4 h-[9px] w-24 text-(--u-pen)" />
                {b.text && <p className="mt-6 max-w-md text-[1.0625rem] leading-[1.75] text-(--u-ink-dim)">{b.text}</p>}
                {phone && (
                  <a href={telHref(phone)} className="mt-7 inline-flex min-h-[48px] items-center gap-3">
                    <IconPhone className="h-5 w-5 text-(--u-pen)" />
                    <span className="ua-phone">{phone}</span>
                  </a>
                )}
                {hours && (
                  <p className="mt-3 flex items-center gap-2.5 text-[15px] text-(--u-ink-dim)">
                    <IconClock className="h-4 w-4 shrink-0" />
                    {hours.days} · {hours.hours}
                  </p>
                )}
                {address && (
                  <p className="mt-2 flex items-start gap-2.5 text-[15px] text-(--u-ink-dim)">
                    <IconPin className="mt-[3px] h-4 w-4 shrink-0" />
                    {address}
                  </p>
                )}
              </div>
              <div className="ua-carton-split px-6 pt-8 pb-9 @3xl:px-12 @3xl:py-14">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-ardoise">
      {fx && (
        <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
          <defs>
            <filter id="ua-chalk" x="-4%" y="-12%" width="108%" height="124%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="7" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="d" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.3 0 0 0 -0.22" result="g" />
              <feComposite in="d" in2="g" operator="in" />
            </filter>
          </defs>
        </svg>
      )}

      <header className="ua-hero flex min-h-[min(var(--vh,100svh),50rem)] flex-col">
        <div className="ua-valance ua-vichy" aria-hidden />
        <nav aria-label="Navigation principale" className={`${wrap} flex items-center justify-between gap-4 pt-4 @3xl:pt-6`}>
          <a href="#" className="flex min-h-[44px] min-w-0 items-center gap-2.5 @md:gap-3" aria-label={c.businessName}>
            <Mark text={mono} />
            <span className="ua-serif min-w-0 text-[1rem] @md:text-[1.12rem] leading-[1.1] font-semibold tracking-[-0.01em] text-balance @3xl:text-[1.4rem]">{c.businessName}</span>
          </a>
          <div className="hidden items-center gap-8 @4xl:flex">
            <a href="#offre" className="ua-navlink">{ctx.offerTitle}</a>
            <a href="#infos" className="ua-navlink">Infos pratiques</a>
            {phone && <a href={telHref(phone)} className="ua-navlink tabular-nums">{phone}</a>}
          </div>
          <a href="#reserver" className="ua-btn ua-btn-sm shrink-0">{ctx.cta}</a>
        </nav>

        <div className={`${wrap} grid flex-1 items-end gap-x-12 gap-y-10 pt-10 @5xl:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] @5xl:pt-8`}>
          <div className="@5xl:self-center @5xl:pb-16">
            {place && <p className="text-[12.5px] font-semibold tracking-[0.2em] text-(--u-pen) uppercase">{place}</p>}
            <h1 className="ua-serif mt-4 max-w-[20ch] @5xl:max-w-[16ch] text-[clamp(2.5rem,5.5cqw,4.9rem)] leading-[1.03] font-medium tracking-[-0.015em]" data-model-title>
              {c.title}
            </h1>
            <Stroke className="mt-5 h-[11px] w-32 text-(--u-pen)" />
            {ctx.tagline && <p className="ua-serif mt-6 max-w-[30rem] text-[clamp(1.15rem,1.75cqw,1.4rem)] leading-[1.45] text-(--u-ink-dim) italic">{ctx.tagline}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a href="#reserver" className="ua-btn">{ctx.cta}</a>
              <a href="#offre" className="ua-link">
                <Ul>{ctx.ctaMore}</Ul>
              </a>
            </div>
            {(hours || address) && (
              <ul className="mt-8 space-y-1.5 text-[15px] text-(--u-ink-dim)">
                {hours && (
                  <li className="flex items-start gap-2.5">
                    <IconClock className="mt-[3px] h-4 w-4 shrink-0 text-(--u-pen)" />
                    <span>{hours.days} · {hours.hours}</span>
                  </li>
                )}
                {address && (
                  <li className="flex items-start gap-2.5">
                    <IconPin className="mt-[3px] h-4 w-4 shrink-0 text-(--u-pen)" />
                    <span>{address}</span>
                  </li>
                )}
              </ul>
            )}
          </div>

          <div className="ua-scene">
            <div className="ua-shop">
              <div className="ua-window">
                <div className="ua-glass">
                  <Pic ctx={ctx} i={0} eager sizes="(min-width: 900px) 34vw, 92vw" />
                </div>
              </div>
              <div className="ua-plinth" aria-hidden />
            </div>
            <div className="ua-easel">
              <span className="ua-leg ua-leg-l" aria-hidden />
              <span className="ua-leg ua-leg-r" aria-hidden />
              <span className="ua-easel-shadow" aria-hidden />
              <div className="ua-frame">
                <div className="ua-slate px-5 pt-5 pb-4 @3xl:pt-6">
                  <p className="ua-hand text-[clamp(1.9rem,3cqw,2.5rem)] leading-[0.98] font-bold text-balance" style={fx}>
                    {board.length ? ctx.offerTitle : c.activity}
                  </p>
                  <Stroke className="mt-1.5 h-[9px] w-[62%] text-(--u-chalk) opacity-90" />
                  {board.length > 0 ? (
                    <ul className="ua-chalk-list mt-4 space-y-2.5">
                      {board.map((s) => (
                        <li key={s.id}>
                          <span className="ua-hand text-[1.42rem] leading-[1.08] font-medium @5xl:text-[1.5rem]">{s.name}</span>
                          <span className="ua-dots" aria-hidden />
                          {s.price && <span className="ua-price">{s.price}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    c.contact.city && <p className="ua-hand mt-3 text-[1.5rem] leading-tight text-(--u-chalk-accent)">{c.contact.city}</p>
                  )}
                  <a href="#offre" className="ua-hand mt-4 flex min-h-[44px] items-center justify-end gap-2 text-[1.45rem] leading-none text-(--u-chalk-accent)">
                    <Curl className="h-6 w-9 -scale-y-100" />
                    {ctx.ctaMore}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="py-16 @3xl:py-24">
        <div className={`${wrap} grid items-center gap-12 @3xl:grid-cols-[1.25fr_0.75fr] @5xl:gap-20`}>
          <div>
            <h2 {...rv("up")} className="ua-hand text-[clamp(2rem,3.4cqw,2.6rem)] leading-none text-(--u-pen)">{c.businessName}</h2>
            <Stroke className="mt-2 h-[9px] w-24 text-(--u-pen)" />
            <div {...rv("up", 80)} className="ua-lead mt-7">
              <Paragraphs text={c.intro} />
            </div>
          </div>
          <div {...rv("up", 140)} className="mx-auto w-[82%] max-w-[23rem] @3xl:w-full">
            <figure className="ua-print ua-print-bare ua-r2">
              <span className="ua-print-img aspect-[4/5]">
                <Pic ctx={ctx} i={2} sizes="(min-width: 900px) 26vw, 80vw" />
              </span>
            </figure>
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="ua-slate ua-wall scroll-mt-0 py-16 @3xl:py-24">
        <div className={wrap}>
          <ChalkHead title="Infos pratiques" fx={fx} />
          <div className="mt-10 grid gap-12 @3xl:mt-14 @4xl:grid-cols-[1.15fr_1fr_1fr] @4xl:gap-14">
            <div>
              <h3 className="ua-hand text-[2rem] leading-none text-(--u-chalk-accent)">Horaires</h3>
              <HoursList c={c} className="ua-hours mt-4 text-[1rem]" />
              {!c.hoursConfirmed && !c.fictitious && <p className="mt-4 text-[14px] text-(--u-chalk-dim)">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div>
              <h3 className="ua-hand text-[2rem] leading-none text-(--u-chalk-accent)">Accès</h3>
              <address className="mt-5 text-[1.0625rem] leading-relaxed not-italic">
                {c.contact.address}
                {c.contact.address && <br />}
                {c.contact.postalCode} {c.contact.city}
              </address>
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="ua-link mt-3">
                <IconPin className="h-4 w-4" />
                <Ul>Voir l&apos;itinéraire</Ul>
              </a>
            </div>
            <div>
              <h3 className="ua-hand text-[2rem] leading-none text-(--u-chalk-accent)">Contact</h3>
              <ul className="mt-4">
                {phone && (
                  <li>
                    <a href={telHref(phone)} className="ua-hand inline-flex min-h-[48px] items-center text-[2.1rem] leading-none tabular-nums">{phone}</a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="inline-flex min-h-[44px] items-center text-[1rem] break-all underline decoration-(--u-chalk-line) underline-offset-4">{email}</a>
                  </li>
                )}
              </ul>
              <a href="#reserver" className="ua-btn mt-5">{ctx.cta}</a>
            </div>
          </div>
        </div>
      </section>

      <div className="ua-lisere ua-vichy" aria-hidden />
      <footer className="ua-foot pt-9 pb-28 @3xl:pb-10">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-10 gap-y-5`}>
          <div className="flex items-center gap-4">
            <Mark text={mono} />
            <p className="text-[15px] leading-snug">
              <span className="ua-serif block text-[1.2rem] font-semibold text-(--u-chalk)">{c.businessName}</span>
              {place}
            </p>
          </div>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
