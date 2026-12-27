import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";
import { Booking } from "../models/Booking";
import { hoursSummary, IconArrow, IconCheck, IconClock, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";

const wrap = "mx-auto w-full max-w-[78rem] px-5 @3xl:px-10";
const PASTELS = ["ct-p1", "ct-p2", "ct-p3"];
const COLORS = ["ct-c1", "ct-c2", "ct-c3", "ct-c4"];
const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "&", "l", "d", "a", "à", "en"]);

/** Initiales du commerce, sans les petits mots (« Chez Marguerite & Fils » → MF). */
function monogram(name: string) {
  const words = name.split(/[\s'’\-–.,·]+/).filter(Boolean);
  const kept = words.filter((w) => !SKIP.has(w.toLowerCase()));
  return (kept.length ? kept : words).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();
}

/** Nombre de cartes par tablette pour une rubrique de n articles. */
const shelfSize = (n: number) => (n <= 4 ? Math.max(n, 2) : n % 4 === 0 || (n % 3 === 1 && n % 4 !== 1) ? 4 : 3);
function rows<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/** Le store rayé à bord festonné. */
function Awning({ small = false, className = "" }: { small?: boolean; className?: string }) {
  return (
    <div className={`ct-awning ${small ? "ct-awning-sm" : ""} ${className}`} aria-hidden>
      <div className="ct-awning-in" />
    </div>
  );
}

/** Étiquette de prix à œillet. */
function Tag({ children, plain = false }: { children: ReactNode; plain?: boolean }) {
  return (
    <span className={`ct-tag ${plain ? "ct-tag-plain" : ""}`}>
      <span className="ct-tag-in">{children}</span>
    </span>
  );
}

function Head({ kicker, title, center = false, className = "" }: { kicker?: string; title?: string; center?: boolean; className?: string }) {
  if (!kicker && !title) return null;
  return (
    <div className={`${center ? "text-center" : ""} ${className}`}>
      {kicker && (
        <p {...rv("up")}>
          <span className="ct-kicker">{kicker}</span>
        </p>
      )}
      {title && (
        <h2 {...rv("up", 70)} className={`ct-title text-[clamp(2.1rem,4.7cqw,3.7rem)] ${kicker ? "mt-4" : ""} ${center ? "mx-auto max-w-[20ch]" : "max-w-[18ch]"}`}>
          {title}
        </h2>
      )}
    </div>
  );
}

/** Univers « Comptoir » : la devanture d'un commerce de quartier — store rayé, vitrine, étagères, étiquettes de prix. */
export function Comptoir({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const city = c.contact.city.trim();
  const mono = monogram(c.businessName);
  const summary = hoursSummary(c);
  const open = summary.filter((h) => h.hours !== "Fermé")[0];
  const place = [c.activity, city].filter(Boolean).join(" · ");

  /* Texte de la pastille tournante : activité et ville, répétées pour faire le tour. */
  const unit = `${place} · `;
  const ring = unit.repeat(Math.max(1, Math.round(34 / unit.length)));
  const ringSize = Math.min(12.5, 272 / (ring.length * 0.74));

  /* Fonds pastel des sections en aplat : ils tournent, en partant de la teinte que la dernière étagère n'utilise pas. */
  const SLABS = new Set<SiteBlock["type"]>(["feature", "steps", "faq", "zone"]);
  const slab = (k: number) => PASTELS[(ctx.groups.length + ctx.blocks.slice(0, k).filter((x) => SLABS.has(x.type)).length) % 3];

  const block = (b: SiteBlock, k: number): ReactNode => {
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className="scroll-mt-6 py-16 @3xl:py-24">
            <div className={wrap}>
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
                <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} />
                {b.text && <p {...rv("up", 120)} className="max-w-[26rem] text-[1rem] leading-relaxed text-(--u-text) @3xl:pb-1">{b.text}</p>}
              </div>
              <div className="mt-9 space-y-5 @3xl:mt-12 @3xl:space-y-7">
                {ctx.groups.map((g, gi) => {
                  const size = shelfSize(g.items.length);
                  const Name = g.name ? "h4" : "h3";
                  return (
                    <div key={g.name || gi} {...rv("up", 60)} className={`ct-rayon ${PASTELS[gi % 3]}`}>
                      {g.name && (
                        <div className="flex items-center gap-3">
                          <span className="ct-num" aria-hidden>{gi + 1}</span>
                          <h3 className="ct-title text-[clamp(1.5rem,2.9cqw,2.1rem)]">{g.name}</h3>
                        </div>
                      )}
                      {rows(g.items, size).map((row, ri) => (
                        <ul key={ri} className="ct-shelf" style={{ "--cols": size } as CSSProperties}>
                          {row.map((s) => (
                            <li key={s.id} className="ct-item">
                              <div className="ct-item-card">
                                <Name className="ct-b text-[1.13rem] leading-[1.2]">{s.name}</Name>
                                {s.description && <p className="mt-1.5 text-[1rem] leading-[1.45] text-(--u-text) @5xl:text-[0.95rem] @5xl:leading-[1.5]">{s.description}</p>}
                              </div>
                              {s.price && <Tag>{s.price}</Tag>}
                            </li>
                          ))}
                        </ul>
                      ))}
                    </div>
                  );
                })}
              </div>
              <div className="mt-9 flex justify-center @3xl:mt-10">
                <a href="#reserver" className="ct-btn">{ctx.cta}<IconArrow /></a>
              </div>
            </div>
          </section>
        );
      case "feature": {
        const list = points(b.items);
        const flip = k % 2 === 1;
        return (
          <section key={k} className="px-3 py-6 @3xl:px-6 @3xl:py-10">
            <div className={`ct-slab ${slab(k)} mx-auto max-w-[86rem] px-5 py-12 @3xl:px-9 @3xl:py-20 @5xl:px-14`}>
              <div className="mx-auto grid max-w-[70rem] items-center gap-10 @3xl:grid-cols-[0.82fr_1fr] @3xl:gap-16">
                <div {...rv("scale")} className={`ct-arch-wrap mx-auto w-full max-w-[19rem] @3xl:max-w-[25rem] ${flip ? "ct-flip @3xl:order-2" : ""}`}>
                  <div className="ct-arch relative z-[1]">
                    <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 40vw, 90vw" className="aspect-[4/5] w-full" />
                  </div>
                </div>
                <div>
                  <Head kicker={b.kicker} title={b.title} />
                  {b.text && <p {...rv("up", 120)} className="mt-6 max-w-[34rem] text-[1.06rem] leading-[1.7] text-(--u-text)">{b.text}</p>}
                  {list.length > 0 && (
                    <ul {...rv("up", 180)} className="mt-7 space-y-3">
                      {list.map((p) => (
                        <li key={p} className="flex items-start gap-3 text-[1rem] leading-snug font-medium">
                          <span className="ct-check" aria-hidden><IconCheck className="h-3.5 w-3.5" /></span>
                          <span className="pt-0.5">{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div {...rv("up", 240)} className="mt-9">
                    <a href="#reserver" className="ct-btn ct-btn-plain">{ctx.cta}<IconArrow /></a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        const items = b.items ?? [];
        const n = items.length;
        const cols = n === 2 ? "@3xl:max-w-[52rem] @3xl:grid-cols-2" : n === 3 ? "@4xl:max-w-none @4xl:grid-cols-3" : n >= 4 ? "@3xl:max-w-[52rem] @3xl:grid-cols-2 @6xl:max-w-none @6xl:grid-cols-4" : "";
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-(--u-text)">{b.text}</p>}
              {n > 0 && (
                <ul className={`mx-auto mt-14 grid max-w-[26rem] gap-x-6 gap-y-12 @3xl:mt-16 @5xl:gap-x-9 ${cols}`}>
                  {items.map((p, i) => {
                    const main = n === 3 && i === 1;
                    return (
                      <li key={p.title} {...rv("up", i * 80)} className={`ct-plan ${main ? "ct-plan-main" : ""}`}>
                        <div className="ct-plan-out">
                          <article className="ct-plan-in">
                            <h3 className="text-center text-[0.95rem] leading-snug font-semibold tracking-[0.02em]">{p.title}</h3>
                            {p.value && <p className="ct-title mt-3 text-center text-[clamp(1.9rem,3.4cqw,2.5rem)]">{p.value}</p>}
                            {p.text && <p className={`mt-4 text-center text-[1rem] leading-[1.55] ${main ? "opacity-90" : "text-(--u-text)"}`}>{p.text}</p>}
                            {p.points && p.points.length > 0 && (
                              <>
                                <hr className="ct-plan-rule mt-6" aria-hidden />
                                <ul className="mt-6 space-y-2.5 text-[1rem] leading-snug">
                                  {p.points.map((x) => (
                                    <li key={x} className="flex items-start gap-2.5">
                                      <span className="ct-check" aria-hidden><IconCheck className="h-3.5 w-3.5" /></span>
                                      <span className="pt-0.5">{x}</span>
                                    </li>
                                  ))}
                                </ul>
                              </>
                            )}
                            <div className="mt-auto pt-7">
                              <a href="#reserver" className={`ct-btn ct-btn-sm w-full ${main ? "ct-btn-plain" : ""}`}>{ctx.cta}</a>
                            </div>
                          </article>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        );
      }
      case "steps": {
        const items = b.items ?? [];
        const n = items.length;
        const cols = n >= 4 ? "@3xl:max-w-none @3xl:grid-cols-2 @6xl:grid-cols-4" : n === 3 ? "@4xl:max-w-none @4xl:grid-cols-3" : n === 2 ? "@3xl:max-w-none @3xl:grid-cols-2" : "";
        return (
          <section key={k} className="px-3 py-6 @3xl:px-6 @3xl:py-10">
            <div className={`ct-slab ${slab(k)} mx-auto max-w-[86rem] px-5 py-14 @3xl:px-9 @3xl:py-20 @5xl:px-14`}>
              <div className="mx-auto max-w-[72rem]">
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p className="mt-5 max-w-2xl text-(--u-text)">{b.text}</p>}
                {n > 0 && (
                  <ol className={`mt-10 grid max-w-[27rem] gap-5 @3xl:mt-14 @3xl:gap-7 @4xl:pb-5 ${cols}`}>
                    {items.map((s, i) => (
                      <li key={s.title} {...rv("up", i * 90)} className="ct-step flex">
                        <div className="ct-ticket flex-1">
                          <div className="ct-ticket-in">
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="text-[0.8rem] font-semibold tracking-[0.14em] text-(--u-mute) uppercase" aria-hidden>N°</span>
                              <span className="ct-title text-[3.1rem] tabular-nums @3xl:text-[3.6rem]">{String(i + 1).padStart(2, "0")}</span>
                            </div>
                            <hr className="ct-ticket-rule mt-3" aria-hidden />
                            <h3 className="ct-title mt-4 text-[1.5rem] leading-[1.08]">{s.title}</h3>
                            {s.text && <p className="mt-2.5 text-[1rem] leading-[1.6] text-(--u-text)">{s.text}</p>}
                            <hr className="ct-ticket-rule mt-5" aria-hidden />
                            <div className="mt-4 flex items-center justify-between gap-3" aria-hidden>
                              <span className="ct-barcode" />
                              <span className="ct-b text-[0.85rem] tabular-nums">{i + 1}/{n}</span>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </section>
        );
      }
      case "planning": {
        const items = b.items ?? [];
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              {items.length > 0 && (
                <ol className="mt-10 grid gap-3 @2xl:grid-cols-2 @4xl:grid-cols-3 @3xl:mt-12 @3xl:gap-4 @6xl:grid-cols-(--cols)" style={{ "--cols": `repeat(${Math.min(7, items.length)}, minmax(0, 1fr))` } as CSSProperties}>
                  {items.map((d, i) => (
                    <li key={d.title} {...rv("up", i * 40)} className="ct-day">
                      <h3 className={`ct-day-cap ct-title pr-14 text-[1.2rem] ${PASTELS[i % 3]}`}>{d.title}</h3>
                      <ul className="space-y-3 p-4">
                        {(d.points ?? []).map((x) => {
                          const [time, ...rest] = x.split(" · ");
                          const label = rest.join(" · ");
                          return (
                            <li key={x} className="flex items-baseline gap-3 @6xl:block">
                              {label ? <span className="ct-time shrink-0">{time}</span> : <span className="text-[1rem] leading-snug font-medium">{time}</span>}
                              {label && <span className="text-[1rem] leading-snug text-(--u-text) @6xl:mt-1.5 @6xl:block @6xl:text-[0.95rem]">{label}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ol>
              )}
              {b.text && <p className="mt-6 max-w-2xl text-[0.95rem] text-(--u-mute)">{b.text}</p>}
            </div>
          </section>
        );
      }
      case "facts": {
        const items = b.items ?? [];
        if (!items.length && !b.title) return null;
        return (
          <section key={k} className="py-12 @3xl:py-16" aria-label={b.title ? undefined : "En chiffres"}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center className="mb-10" />
              <dl className="ct-facts flex flex-wrap justify-center gap-x-5 gap-y-8 @3xl:gap-x-8 @5xl:gap-x-14">
                {items.map((f, i) => {
                  const len = (f.value ?? "").length;
                  const size = len <= 2 ? 48 : len <= 4 ? 35 : len <= 6 ? 27 : len <= 7 ? 23 : len <= 9 ? 19 : len <= 12 ? 15 : 12;
                  return (
                    <div key={f.title} {...rv("scale", i * 80)} className="ct-fact flex flex-col items-center">
                      <dt className="order-2 mt-5 max-w-[13rem] text-center text-[1rem] leading-snug font-medium text-(--u-text)">{f.title}</dt>
                      <dd className={`ct-disc order-1 w-full ${COLORS[i % 4]}`}>
                        <span style={{ "--k": size } as CSSProperties}>{f.value}</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </section>
        );
      }
      case "faq":
        return (
          <section key={k} className="px-3 py-6 @3xl:px-6 @3xl:py-10">
            <div className={`ct-slab ${slab(k)} mx-auto max-w-[86rem] px-4 py-14 @3xl:px-9 @3xl:py-20 @5xl:px-14`}>
              <div className="mx-auto grid max-w-[70rem] gap-9 @3xl:grid-cols-[0.8fr_1.2fr] @3xl:gap-14">
                <div className="px-1 @3xl:px-0">
                  <Head kicker={b.kicker} title={b.title} />
                  {b.text && <p className="mt-5 text-(--u-text)">{b.text}</p>}
                  {phone && (
                    <a href={telHref(phone)} className="ct-link mt-6 tabular-nums">
                      <IconPhone />
                      {phone}
                    </a>
                  )}
                </div>
                <div className="space-y-3">
                  {(b.items ?? []).map((q, i) => (
                    <details key={q.title} {...rv("up", i * 50)} className="ct-faq" open={i === 0}>
                      <summary>
                        <span className="ct-b text-[1.08rem] leading-snug text-pretty">{q.title}</span>
                        <span className="ct-faq-mark" aria-hidden />
                      </summary>
                      {q.text && <p className="px-5 pb-5 text-[1rem] leading-[1.65] text-(--u-text) @3xl:pr-16">{q.text}</p>}
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      case "team": {
        const items = b.items ?? [];
        const n = items.length;
        const cols = n >= 4 ? "@2xl:grid-cols-2 @5xl:grid-cols-4" : n === 3 ? "@3xl:grid-cols-3" : n === 2 ? "@2xl:grid-cols-2" : "";
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-(--u-text)">{b.text}</p>}
              {n > 0 && (
                <ul className={`mx-auto mt-10 grid gap-5 @3xl:mt-14 @3xl:gap-6 ${cols} ${n < 3 ? "max-w-[46rem]" : ""} ${n === 1 ? "max-w-[22rem]" : ""}`}>
                  {items.map((m, i) => (
                    <li key={m.title} {...rv("up", i * 70)} className="ct-badge">
                      <div className={`ct-badge-cap ${COLORS[i % 4]}`} aria-hidden />
                      <span className="ct-face" aria-hidden>
                        {m.title.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).map((w) => w[0]).slice(0, 2).join("") || [...m.title][0]}
                      </span>
                      <div className="px-5 pt-4 pb-6 text-center">
                        <h3 className="ct-title text-[1.45rem] leading-[1.1]">{m.title}</h3>
                        {m.value && <p className="mt-3"><Tag plain>{m.value}</Tag></p>}
                        {m.text && <p className="mt-4 text-[1rem] leading-[1.6] text-(--u-text)">{m.text}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      }
      case "zone": {
        const list = points(b.items);
        return (
          <section key={k} className="px-3 py-6 @3xl:px-6 @3xl:py-10">
            <div className={`ct-slab ${slab(k)} mx-auto max-w-[86rem] px-5 py-14 @3xl:px-9 @3xl:py-20 @5xl:px-14`}>
              <div className="mx-auto grid max-w-[70rem] items-center gap-9 @3xl:grid-cols-[0.9fr_1.1fr] @3xl:gap-14">
                <div>
                  <Head kicker={b.kicker} title={b.title} />
                  {b.text && <p {...rv("up", 120)} className="mt-5 max-w-[32rem] text-[1.04rem] leading-[1.7] text-(--u-text)">{b.text}</p>}
                  <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="ct-link mt-5">
                    <IconPin />
                    Voir l&apos;itinéraire
                  </a>
                </div>
                {list.length > 0 && (
                  <ul className="ct-plaques flex flex-wrap gap-x-3 gap-y-4 @3xl:justify-end @3xl:gap-x-4 @3xl:gap-y-5">
                    {list.map((p, i) => (
                      <li key={p} {...rv("up", i * 40)} className="max-w-full">
                        <span className="ct-plaque">{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        );
      }
      case "gallery": {
        const have = Math.max(0, ctx.photos.length - 1);
        const n = Math.min(6, Math.max(3, have));
        const big = n >= 5 ? 2 : 1;
        const small = n - big;
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              <div {...rv("up", 100)} className="mx-auto mt-10 max-w-[70rem] px-2 @3xl:mt-14 @3xl:px-4">
                <Awning small className="-mx-2 @3xl:-mx-4" />
                <div className="ct-front -mt-px">
                  <div className="ct-panes">
                    {Array.from({ length: n }, (_, i) => {
                      const isBig = i < big;
                      const lastOdd = !isBig && small % 2 === 1 && i === n - 1;
                      const caption = b.items?.[i]?.title;
                      return (
                        <figure key={i} className={`ct-pane ${isBig ? "ct-pane-big" : lastOdd ? "ct-pane-wide" : ""}`} style={{ "--span": isBig ? 12 / big : 12 / small } as CSSProperties}>
                          <Pic ctx={ctx} i={i + 1} sizes={isBig ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} />
                          {caption && <figcaption className="ct-cap">{caption}</figcaption>}
                        </figure>
                      );
                    })}
                  </div>
                </div>
                <div className="ct-sill" aria-hidden />
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="scroll-mt-6 px-3 py-14 @3xl:px-6 @3xl:py-20">
            <div className="mx-auto max-w-[86rem] px-1.5 @3xl:px-3">
              <div className="ct-counter-top" aria-hidden />
              <div className="ct-counter px-4 pt-12 pb-10 @3xl:px-14 @3xl:pt-20 @3xl:pb-20">
                <div className="mx-auto grid max-w-[70rem] gap-11 @4xl:grid-cols-[1fr_1.08fr] @4xl:items-center @4xl:gap-16">
                  <div className="px-1 @3xl:px-0">
                    <p {...rv("up")}><span className="ct-kicker">{b.kicker ?? c.businessName}</span></p>
                    <h2 {...rv("up", 70)} className="ct-title mt-4 max-w-[14ch] text-[clamp(2.3rem,5.2cqw,4.2rem)]">{b.title ?? ctx.cta}</h2>
                    {b.text && <p {...rv("up", 120)} className="mt-6 max-w-md text-[1.06rem] leading-[1.65] opacity-95">{b.text}</p>}
                    {phone && (
                      <p {...rv("up", 180)} className="mt-8">
                        <a href={telHref(phone)} className="ct-call"><i aria-hidden><IconPhone className="h-5 w-5" /></i>{phone}</a>
                      </p>
                    )}
                    {open && (
                      <p className="mt-5 flex items-center gap-2.5 text-[1rem] font-medium">
                        <IconClock className="h-[1.1rem] w-[1.1rem] shrink-0" />
                        <span>{open.days} · {open.hours}</span>
                      </p>
                    )}
                  </div>
                  <div {...rv("up", 100)} className="ct-pad p-4 pt-8 @3xl:p-9 @3xl:pt-11">
                    <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-comptoir">
      {/* Enseigne, store, vitrine */}
      <header className="relative flex min-h-[min(var(--vh,100svh),62rem)] flex-col">
        <nav className="ct-nav" aria-label="Navigation principale">
          <div className={`${wrap} flex items-center justify-between gap-4 py-3 @3xl:py-4`}>
            <a href="#" className="flex min-w-0 items-center gap-3" aria-label={c.businessName}>
              <span className="ct-logo" aria-hidden>{mono}</span>
              <span className="ct-title min-w-0 text-[1.12rem] leading-[1.05] @3xl:text-[1.3rem]">{c.businessName}</span>
            </a>
            <div className="hidden items-center gap-7 @4xl:flex">
              <a href="#offre" className="ct-navlink">{ctx.offerTitle}</a>
              <a href="#infos" className="ct-navlink">Infos pratiques</a>
              {phone && <a href={telHref(phone)} className="ct-navlink tabular-nums">{phone}</a>}
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              {phone && (
                <span className="@4xl:hidden">
                  <a href={telHref(phone)} className="ct-round" aria-label={`Appeler le ${phone}`}>
                    <IconPhone className="h-[1.15rem] w-[1.15rem]" />
                  </a>
                </span>
              )}
              <span className="hidden @2xl:block">
                <a href="#reserver" className="ct-btn ct-btn-sm">{ctx.cta}</a>
              </span>
            </div>
          </div>
        </nav>
        <Awning />

        <div className={`${wrap} grid flex-1 items-center gap-9 pt-8 pb-14 @3xl:grid-cols-2 @3xl:gap-10 @3xl:pt-10 @3xl:pb-20 @5xl:grid-cols-[1fr_1.02fr] @5xl:gap-14 @5xl:pb-24`}>
          <div>
            {place && (
              <p className="md-fade">
                <span className="ct-kicker">{place}</span>
              </p>
            )}
            <h1 data-model-title className="ct-title mt-5 max-w-[14ch] text-[clamp(2.65rem,6cqw,5.1rem)] leading-[1]">{c.title}</h1>
            {ctx.tagline && <p className="md-fade mt-5 max-w-[30rem] text-[clamp(1.08rem,1.7cqw,1.3rem)] leading-[1.5] text-(--u-text)" style={{ animationDelay: "200ms" }}>{ctx.tagline}</p>}
            <div className="md-fade mt-8 flex flex-wrap gap-x-3 gap-y-4" style={{ animationDelay: "320ms" }}>
              <a href="#reserver" className="ct-btn">{ctx.cta}<IconArrow /></a>
              <a href="#offre" className="ct-btn ct-btn-plain">{ctx.ctaMore}</a>
            </div>
          </div>

          <div className="relative @5xl:pb-10 @5xl:pl-10">
            <div className="ct-window">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 900px) 50vw, 100vw" className="aspect-[5/4] w-full @3xl:aspect-[6/7] @5xl:aspect-[1/1]" />
            </div>
            {place && (
              <div className="ct-spin -top-6 right-3 @4xl:-top-9 @4xl:-right-4" aria-hidden>
                <svg viewBox="0 0 120 120">
                  <defs>
                    <path id="ct-ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0" />
                  </defs>
                  <text fontSize={ringSize}>
                    <textPath href="#ct-ring" textLength="268" lengthAdjust="spacing">{ring}</textPath>
                  </text>
                </svg>
                <b>{mono}</b>
              </div>
            )}
            {summary.length > 0 && (
              <aside className="ct-sign -mt-9 ml-3 relative @5xl:absolute @5xl:bottom-[-2.2rem] @5xl:left-[-1.2rem] @5xl:mt-0 @5xl:ml-0" aria-label="Horaires">
                <svg className="ct-sign-cord" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
                  <path d="M1 40 50 5 99 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  <circle cx="50" cy="5" r="3.2" fill="currentColor" />
                </svg>
                <div className="ct-sign-card">
                  <p className="ct-title mt-2 text-center text-[1.3rem]">Horaires</p>
                  <dl className="mt-3 space-y-1.5 text-[1rem] leading-snug">
                    {summary.slice(0, 4).map((h) => (
                      <div key={h.days} className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <dt className="ct-b">{h.days}</dt>
                        <dd className={h.hours === "Fermé" ? "text-(--u-mute)" : "text-right tabular-nums"}>{h.hours}</dd>
                      </div>
                    ))}
                  </dl>
                  <a href="#infos" className="ct-link mt-1 w-full justify-center text-[0.92rem]">Infos pratiques<IconArrow className="h-3.5 w-3.5" /></a>
                </div>
              </aside>
            )}
          </div>
        </div>
      </header>

      {/* Présentation */}
      <section className="pb-8 @3xl:pb-12" aria-label="Présentation">
        <div className={`${wrap} grid items-center gap-10 @3xl:grid-cols-[1.25fr_0.75fr] @3xl:gap-16`}>
          <div {...rv("up")} className="[&>p]:mt-5 [&>p]:max-w-[40rem] [&>p]:text-[1.06rem] [&>p]:leading-[1.75] [&>p]:text-(--u-text) [&>p:first-of-type]:mt-6 [&>p:first-of-type]:max-w-none [&>p:first-of-type]:font-(family-name:--font-bricolage) [&>p:first-of-type]:text-[clamp(1.4rem,2.5cqw,1.95rem)] [&>p:first-of-type]:leading-[1.24] [&>p:first-of-type]:font-semibold [&>p:first-of-type]:tracking-[-0.02em] [&>p:first-of-type]:text-(--u-ink)">
            <span className="ct-kicker">{c.businessName}</span>
            <Paragraphs text={c.intro} />
          </div>
          <div {...rv("scale", 120)} className="relative mx-auto w-full max-w-[17rem] @3xl:max-w-[22rem]">
            <span className="ct-c2 absolute -top-3 -left-4 h-[38%] w-[38%] rounded-full border-2 border-(--u-ink)" aria-hidden />
            <span className="ct-c3 absolute right-[-0.6rem] bottom-2 h-[24%] w-[24%] rounded-full border-2 border-(--u-ink)" aria-hidden />
            <div className="relative overflow-hidden rounded-full border-2 border-(--u-ink) bg-(--u-p1)">
              <Pic ctx={ctx} i={2} sizes="(min-width: 768px) 30vw, 70vw" className="aspect-square w-full" />
            </div>
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      {/* Infos pratiques */}
      <section id="infos" className="scroll-mt-6 py-16 @3xl:py-24">
        <div className={wrap}>
          <Head kicker={place || undefined} title="Infos pratiques" />
          <div className={`mt-10 grid gap-5 @3xl:mt-12 @3xl:gap-6 ${c.hours.length > 0 ? "@3xl:grid-cols-[1.1fr_1fr]" : ""}`}>
            {c.hours.length > 0 && (
              <div {...rv("up")} className="ct-card ct-p1 p-6 @3xl:p-9">
                <h3 className="ct-title flex items-center gap-3 text-[1.7rem]">
                  <span className="ct-num" aria-hidden><IconClock className="h-[1.15rem] w-[1.15rem]" /></span>
                  Horaires
                </h3>
                <HoursList c={c} className="ct-hours mt-5 text-[1rem]" />
                {!c.hoursConfirmed && !c.fictitious && <p className="mt-4 text-[0.9rem] text-(--u-mute)">Horaires indicatifs, à confirmer par téléphone.</p>}
              </div>
            )}
            <div className="grid gap-5 @3xl:gap-6">
              <div {...rv("up", 80)} className="ct-card ct-p2 p-6 @3xl:p-9">
                <h3 className="ct-title flex items-center gap-3 text-[1.7rem]">
                  <span className="ct-num" aria-hidden><IconPin className="h-[1.15rem] w-[1.15rem]" /></span>
                  Accès
                </h3>
                <address className="mt-5 text-[1.08rem] leading-[1.55] font-medium not-italic">
                  {c.contact.address && <>{c.contact.address}<br /></>}
                  {c.contact.postalCode} {c.contact.city}
                </address>
                <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="ct-btn ct-btn-plain ct-btn-sm mt-6">Voir l&apos;itinéraire<IconArrow /></a>
              </div>
              <div {...rv("up", 160)} className="ct-card ct-p3 p-6 @3xl:p-9">
                <h3 className="ct-title flex items-center gap-3 text-[1.7rem]">
                  <span className="ct-num" aria-hidden><IconPhone className="h-[1.15rem] w-[1.15rem]" /></span>
                  Contact
                </h3>
                {(phone || c.contact.email) && (
                  <ul className="mt-4 text-[1.08rem] font-medium">
                    {phone && <li><a href={telHref(phone)} className="inline-flex min-h-11 items-center tabular-nums underline decoration-2 underline-offset-4">{phone}</a></li>}
                    {c.contact.email && <li><a href={`mailto:${c.contact.email}`} className="inline-flex min-h-11 items-center break-all underline decoration-2 underline-offset-4">{c.contact.email}</a></li>}
                  </ul>
                )}
                <a href="#reserver" className="ct-btn ct-btn-sm mt-5">{ctx.cta}<IconArrow /></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pied de page */}
      <footer className="ct-foot">
        <Awning small />
        <div className={`${wrap} pt-10 pb-28 @3xl:pt-14 @3xl:pb-12`}>
          <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-7">
            <div className="flex min-w-0 items-center gap-4">
              <span className="ct-logo" aria-hidden>{mono}</span>
              <div className="min-w-0">
                <p className="ct-title text-[clamp(1.5rem,3.4cqw,2.3rem)]">{c.businessName}</p>
                <p className="mt-1.5 text-[1rem] text-[#e9dccd]">{place}</p>
              </div>
            </div>
            <ul className="flex flex-wrap gap-x-7 gap-y-1">
              <li><a href="#offre" className="ct-link">{ctx.offerTitle}</a></li>
              <li><a href="#infos" className="ct-link">Infos pratiques</a></li>
              <li><a href="#reserver" className="ct-link">{ctx.cta}</a></li>
            </ul>
          </div>
          {c.fictitious && (
            <div className="mt-8 border-t border-[#fff8ef]/20 pt-5">
              <FictitiousNote c={c} dark />
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
