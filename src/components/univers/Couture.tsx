import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";
import { Booking } from "../models/Booking";
import { hoursSummary, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";

const wrap = "mx-auto w-full max-w-[85rem] px-6 @3xl:px-10";
const sec = "py-20 @3xl:py-28 @5xl:py-[8.5rem]";
const pad = (n: number) => String(n).padStart(2, "0");
const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Mots sur lesquels une ligne de titre ne doit pas se terminer. */
const WEAK = /^(?:l[ea]s?|des?|du|aux?|et|en|à|a|un|une|ou|sur|pour|par|chez|dans|avec|sans|vos?|votre|nos?|notre|&)$/i;
const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "&", "l", "d", "à"]);

/** Découpe un titre en `max` lignes au plus, de longueurs voisines, sans finir une ligne sur un petit mot. */
function split(text: string, max: number): string[] {
  const w = text.trim().split(/\s+/).filter(Boolean);
  const n = Math.min(max, w.length);
  if (n <= 1) return w.length ? [w.join(" ")] : [];
  let best: string[] = [];
  let bestCost = Infinity;
  const walk = (start: number, left: number, acc: string[]) => {
    if (left === 1) {
      const lines = [...acc, w.slice(start).join(" ")];
      const len = lines.map((l) => l.length);
      let cost = Math.max(...len) + 0.3 * (Math.max(...len) - Math.min(...len));
      lines.slice(0, -1).forEach((l) => {
        if (WEAK.test(l.split(" ").at(-1) ?? "")) cost += 7;
      });
      if (cost < bestCost) {
        bestCost = cost;
        best = lines;
      }
      return;
    }
    for (let end = start + 1; end <= w.length - (left - 1); end++) walk(end, left - 1, [...acc, w.slice(start, end).join(" ")]);
  };
  walk(0, n, []);
  return best;
}
const longest = (lines: string[], min: number) => Math.max(min, ...lines.map((l) => l.length));

/** Monogramme : les initiales du nom, sans les petits mots. */
function monogram(name: string): string[] {
  const letters = name
    .split(/[\s'’-]+/)
    .filter((w) => w && !SKIP.has(w.toLowerCase()))
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean)
    .map((w) => w[0].toUpperCase());
  const first = name.trim().replace(/[^\p{L}\p{N}]/gu, "")[0]?.toUpperCase();
  return (letters.length ? letters : first ? [first] : []).slice(0, 2);
}
const initials = (name: string) =>
  name
    .split(/[\s-]+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("") || name.trim().slice(0, 1).toUpperCase();

const Arrow = () => (
  <svg viewBox="0 0 34 10" fill="none" stroke="currentColor" strokeWidth="1" className="u-couture-arrow" aria-hidden>
    <path d="M0 5h33M28.5 1 33 5l-4.5 4" />
  </svg>
);

/** En-tête de section : libellé doré en capitales, titre dont la fin passe en italique. */
function Head({ kicker, title, xl = false, gold = false, className = "" }: { kicker?: string; title?: string; xl?: boolean; gold?: boolean; className?: string }) {
  if (!kicker && !title) return null;
  const parts = title ? split(title, 2) : [];
  return (
    <div className={className}>
      {kicker && (
        <p {...rv("up")} className="u-couture-label u-couture-or mb-5">
          {kicker}
        </p>
      )}
      {title && (
        <h2 {...rv("up", 70)} className={`u-couture-h2 ${xl ? "u-couture-h2-xl" : ""} ${gold ? "u-couture-h2-or" : ""}`}>
          {parts.length === 2 ? (
            <>
              {parts[0]} <em>{parts[1]}</em>
            </>
          ) : (
            title
          )}
        </h2>
      )}
    </div>
  );
}

/** Noir couture : noir profond, filets d'or, grands titres en italique — l'allure d'une maison de couture. */
export function Couture({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = (c.contact.email ?? "").trim();
  const city = (c.contact.city ?? "").trim();
  const open = hoursSummary(c).filter((h) => h.hours !== "Fermé");
  const total = Math.max(ctx.photos.length, 1);
  const rank = (i: number) => (((i % total) + total) % total) + 1;
  const mono = monogram(c.businessName);
  const title = split(c.title, 3);
  const name = split(c.businessName, 2);
  const flat = ctx.groups.length === 1 && !ctx.groups[0].name;

  // Bande de mots : les rubriques, complétées par les prestations au nom court.
  const seen = new Set<string>();
  const words = [...ctx.groups.map((g) => g.name), ...c.services.map((s) => s.name).filter((n) => n.length <= 26)]
    .map((x) => x.trim())
    .filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()))
    .slice(0, 9);
  const band: string[] = [];
  while (words.length && band.join("").length < 130) band.push(...words);

  // La citation plein écran précède la galerie (à défaut, la réservation).
  const quoteAt = [ctx.blocks.findIndex((b) => b.type === "gallery"), ctx.blocks.findIndex((b) => b.type === "booking")].find((i) => i >= 0) ?? -1;
  const quote = ctx.tagline ? (
    <section key="citation" aria-label={c.businessName} className="bg-(--u-panel) px-6 py-24 text-center @3xl:px-10 @3xl:py-36 @5xl:py-[9.5rem]">
      <figure className="mx-auto max-w-[62rem]">
        <blockquote {...rv("up")} className="u-couture-serif text-[clamp(2.1rem,4.4cqw,4rem)] leading-[1.2] font-light italic text-balance">
          <p>«&nbsp;{ctx.tagline}&nbsp;»</p>
        </blockquote>
        <figcaption {...rv("up", 120)} className="u-couture-label u-couture-or mt-10">
          {c.businessName}
          {c.activity && `, ${c.activity}`}
        </figcaption>
      </figure>
    </section>
  ) : null;

  const block = (b: SiteBlock, k: number): ReactNode => {
    const items = b.items ?? [];
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className={`scroll-mt-6 ${sec}`}>
            <div className={`${wrap} grid gap-14 @4xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @4xl:gap-20`}>
              <div className="@4xl:sticky @4xl:top-10 @4xl:self-start">
                <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} />
                {b.text && <p {...rv("up", 120)} className="mt-8 max-w-[28rem] text-[16px] leading-[1.75] text-(--u-mute) @3xl:text-[15px]">{b.text}</p>}
                <a {...rv("up", 160)} href="#reserver" className="u-couture-link mt-8">
                  {ctx.cta}
                  <Arrow />
                </a>
              </div>
              {ctx.groups.length === 0 ? null : flat ? (
                <ol className="border-b border-(--u-line)">
                  {ctx.groups[0].items.map((s, i) => (
                    <li key={s.id} {...rv("up", Math.min(i, 6) * 50)} className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-(--u-line) py-8">
                      <span className="u-couture-serif w-10 shrink-0 text-[1.25rem] text-(--u-num) tabular-nums" aria-hidden>{pad(i + 1)}</span>
                      <div className="min-w-0 flex-[1_1_16rem]">
                        <h3 className="u-couture-serif text-[1.75rem] leading-[1.15] font-normal @3xl:text-[2.1rem]">{s.name}</h3>
                        {s.description && <p className="mt-2 max-w-[29rem] text-[16px] leading-[1.7] text-(--u-mute) @3xl:text-[15px]">{s.description}</p>}
                      </div>
                      {s.price && <span className="u-couture-price">{s.price}</span>}
                    </li>
                  ))}
                </ol>
              ) : (
                <ol className="border-b border-(--u-line)">
                  {ctx.groups.map((g, gi) => (
                    <li key={g.name || gi} {...rv("up", Math.min(gi, 5) * 60)} className="grid gap-x-6 gap-y-5 border-t border-(--u-line) py-9 @3xl:grid-cols-[2.5rem_minmax(0,12.5rem)_minmax(0,1fr)] @3xl:py-10">
                      <div className="flex items-baseline gap-5 @3xl:contents">
                        <span className="u-couture-serif text-[1.25rem] leading-[2.1rem] text-(--u-num) tabular-nums" aria-hidden>{pad(gi + 1)}</span>
                        {g.name ? <h3 className="u-couture-serif text-[2rem] leading-[1.1] font-normal @3xl:text-[2.1rem]">{g.name}</h3> : <span aria-hidden />}
                      </div>
                      <ul className="u-couture-rows">
                        {g.items.map((s) => (
                          <li key={s.id} className="flex items-baseline gap-5 py-4 first:pt-0 last:pb-0 @3xl:first:pt-1.5">
                            <div className="min-w-0 flex-1">
                              <p className="u-couture-serif text-[1.375rem] leading-[1.25] text-(--u-ivory)">{s.name}</p>
                              {s.description && <p className="mt-1 text-[16px] leading-[1.65] text-(--u-mute) @3xl:text-[15px]">{s.description}</p>}
                            </div>
                            {s.price && <span className="u-couture-price shrink-0">{s.price}</span>}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        );
      case "feature": {
        const ph = b.photo ?? 1;
        const flip = ctx.blocks.slice(0, k).filter((x) => x.type === "feature").length % 2 === 1;
        const pts = points(items);
        return (
          <section key={k} className={sec}>
            <div className={`${wrap} grid items-center gap-12 @4xl:grid-cols-12 @4xl:gap-10`}>
              <figure {...rv("up")} className={`@4xl:col-span-5 @4xl:row-start-1 ${flip ? "@4xl:col-start-8" : "@4xl:col-start-1"}`}>
                <div className="u-couture-frame u-couture-ph">
                  <Pic ctx={ctx} i={ph} sizes="(min-width: 900px) 40vw, 100vw" className="aspect-[4/5] w-full" />
                </div>
                <figcaption className="u-couture-cap mt-3.5 flex justify-between gap-6">
                  <span>{b.kicker ?? c.businessName}</span>
                  <span className="shrink-0 tabular-nums">{pad(rank(ph))} / {pad(total)}</span>
                </figcaption>
              </figure>
              <div className={`@4xl:col-span-6 @4xl:row-start-1 ${flip ? "@4xl:col-start-1" : "@4xl:col-start-7"}`}>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="mt-8 max-w-[34rem] text-[17px] leading-[1.8] text-(--u-text)">{b.text}</p>}
                {pts.length > 0 && (
                  <ul {...rv("up", 180)} className="mt-9 max-w-[34rem] border-t border-(--u-line)">
                    {pts.map((p) => (
                      <li key={p} className="flex items-baseline gap-5 border-b border-(--u-line) py-4 text-[16px] leading-[1.6]">
                        <span className="h-px w-7 shrink-0 -translate-y-[0.3em] bg-(--u-or)" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <a {...rv("up", 240)} href="#reserver" className="u-couture-link mt-9">
                  {ctx.cta}
                  <Arrow />
                </a>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        if (!items.length) return null;
        const n = Math.min(4, items.length);
        return (
          <section key={k} className={sec}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} className="mb-12 @3xl:mb-16" />
              <div className="u-couture-plans" style={vars({ "--u-n": n, "--u-len": longest(items.map((p) => p.value ?? ""), 7) })}>
                {items.map((p, i) => (
                  <article key={p.title} {...rv("up", Math.min(i, 4) * 80)} className="u-couture-plan" data-main={items.length === 3 && i === 1 ? "" : undefined}>
                    <div className="u-couture-plan-head">
                      <h3 className="u-couture-label text-(--u-ivory)">
                        <span className="mr-3 text-(--u-num) tabular-nums" aria-hidden>{pad(i + 1)}</span>
                        {p.title}
                      </h3>
                      {p.value && <p className="u-couture-plan-value">{p.value}</p>}
                    </div>
                    {p.text && <p className="mt-6 text-[16px] leading-[1.75] text-(--u-text)">{p.text}</p>}
                    {p.points && p.points.length > 0 && (
                      <ul className="mt-7 border-t border-(--u-line)">
                        {p.points.map((x) => (
                          <li key={x} className="border-b border-(--u-line) py-3 text-[16px] leading-[1.55] @3xl:text-[15px]">{x}</li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-auto pt-6">
                      <a href="#reserver" className="u-couture-link">
                        {ctx.cta}
                        <Arrow />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "steps":
        if (!items.length) return null;
        return (
          <section key={k} className={sec}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} className="mb-12 @3xl:mb-20" />
              <ol className="u-couture-steps" style={vars({ "--u-n": Math.min(4, items.length) })}>
                {items.map((s, i) => (
                  <li key={s.title} {...rv("up", Math.min(i, 5) * 90)} className="u-couture-step">
                    <span className="u-couture-outline u-couture-outline-or u-couture-step-n block tabular-nums" aria-hidden>{pad(i + 1)}</span>
                    <h3 className="u-couture-serif mt-5 text-[1.75rem] leading-[1.15] font-normal @3xl:mt-7 @3xl:text-[1.9rem]">{s.title}</h3>
                    {s.text && <p className="mt-3 max-w-[26rem] text-[16px] leading-[1.75] text-(--u-text) @4xl:text-[15px]">{s.text}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      case "planning":
        if (!items.length) return null;
        return (
          <section key={k} className={sec}>
            <div className={`${wrap} grid gap-12 @4xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @4xl:gap-20`}>
              <div className="@4xl:sticky @4xl:top-10 @4xl:self-start">
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="mt-8 max-w-[28rem] text-[16px] leading-[1.75] text-(--u-text)">{b.text}</p>}
              </div>
              <div className="border-b border-(--u-line)">
                {items.map((d, i) => (
                  <div key={d.title} {...rv("up", Math.min(i, 6) * 40)} className="grid gap-x-8 gap-y-3 border-t border-(--u-line) py-6 @3xl:grid-cols-[10.5rem_minmax(0,1fr)] @3xl:py-7">
                    <h3 className="u-couture-serif u-couture-or text-[1.9rem] leading-[1.1] font-light italic @3xl:text-[2.1rem]">{d.title}</h3>
                    <ul className="grid gap-x-8 gap-y-2.5 self-center @2xl:grid-cols-2">
                      {(d.points ?? []).map((x) => {
                        const [head, ...rest] = x.split(" · ");
                        return rest.length ? (
                          <li key={x} className="flex items-baseline gap-4 text-[16px] leading-[1.5]">
                            <span className="w-[3.4rem] shrink-0 text-[13px] tracking-[0.14em] text-(--u-mute) tabular-nums">{head}</span>
                            <span>{rest.join(" · ")}</span>
                          </li>
                        ) : (
                          <li key={x} className="text-[16px] leading-[1.5]">{x}</li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      case "facts":
        if (!items.length) return null;
        return (
          <section key={k} aria-label={b.title ? undefined : "En chiffres"} className={sec}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} className="mb-12 @3xl:mb-16" />
              <dl className="u-couture-facts" style={vars({ "--u-n": Math.min(4, items.length), "--u-len": longest(items.map((f) => f.value ?? ""), 5) })}>
                {items.map((f, i) => (
                  <div key={f.title} {...rv("up", Math.min(i, 4) * 80)} className="u-couture-fact">
                    <dt className="u-couture-label max-w-[22rem] text-(--u-mute)">{f.title}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      case "faq":
        if (!items.length) return null;
        return (
          <section key={k} className={sec}>
            <div className={`${wrap} grid gap-12 @4xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @4xl:gap-20`}>
              <Head kicker={b.kicker} title={b.title} className="@4xl:sticky @4xl:top-10 @4xl:self-start" />
              <div className="border-t border-(--u-line)">
                {items.map((q, i) => (
                  <details key={q.title} className="u-couture-faq border-b border-(--u-line)">
                    <summary className="flex min-h-11 cursor-pointer items-baseline gap-4 py-6 transition-colors @3xl:gap-6 @3xl:py-7">
                      <span className="u-couture-serif w-7 shrink-0 text-[1.125rem] text-(--u-num) tabular-nums" aria-hidden>{pad(i + 1)}</span>
                      <span className="u-couture-serif flex-1 text-[1.5rem] leading-[1.2] @3xl:text-[1.75rem]">{q.title}</span>
                      <span className="u-couture-plus" aria-hidden />
                    </summary>
                    {q.text && <p className="max-w-[44rem] pr-6 pb-8 pl-11 text-[16px] leading-[1.8] text-(--u-text) @3xl:pl-[3.25rem]">{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team":
        if (!items.length) return null;
        return (
          <section key={k} className={sec}>
            <div className={`${wrap} grid gap-12 @4xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @4xl:gap-20`}>
              <Head kicker={b.kicker} title={b.title} className="@4xl:sticky @4xl:top-10 @4xl:self-start" />
              <ul className={`grid gap-x-12 border-b border-(--u-line) ${items.length > 3 ? "@5xl:grid-cols-2" : ""}`}>
                {items.map((m, i) => (
                  <li key={m.title} {...rv("up", Math.min(i, 5) * 70)} className="flex items-start gap-6 border-t border-(--u-line) py-8 @3xl:gap-10 @3xl:py-10">
                    <span className="u-couture-plate" aria-hidden>
                      <span className="u-couture-outline u-couture-outline-or">{initials(m.title)}</span>
                    </span>
                    <div className="min-w-0 flex-1 @3xl:grid @3xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] @3xl:gap-8">
                      <div>
                        <p className="u-couture-cap tabular-nums" aria-hidden>N° {pad(i + 1)}</p>
                        <h3 className="u-couture-serif mt-2 text-[1.9rem] leading-[1.1] font-normal @3xl:text-[2.1rem]">{m.title}</h3>
                        {m.value && <p className="u-couture-label u-couture-or mt-3">{m.value}</p>}
                      </div>
                      {m.text && <p className="mt-4 text-[16px] leading-[1.75] text-(--u-text) @3xl:mt-8">{m.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      case "zone": {
        const pts = points(items);
        if (!pts.length && !b.text && !b.title) return null;
        return (
          <section key={k} className={sec}>
            <div className={`${wrap} grid gap-12 @4xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] @4xl:gap-20`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="mt-8 max-w-[30rem] text-[16px] leading-[1.8] text-(--u-text)">{b.text}</p>}
              </div>
              {pts.length > 0 && (
                <ul {...rv("up", 100)} className="u-couture-serif u-couture-zone border-t border-(--u-line) pt-8 @4xl:pt-10">
                  {pts.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const count = ctx.photos.length > 6 ? 6 : 3;
        return (
          <section key={k} className={sec}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} className="mb-12 @3xl:mb-16" />
              <div className="u-couture-gallery">
                {Array.from({ length: count }, (_, i) => (
                  <figure key={i} {...rv("up", (i % 3) * 80)} className="u-couture-shot u-couture-ph">
                    <Pic ctx={ctx} i={i + 1} sizes="(min-width: 768px) 32vw, 50vw" />
                    <figcaption className="u-couture-cap">
                      <span>{items[i]?.title}</span>
                      <span className="u-couture-shot-n shrink-0 tabular-nums">{pad(rank(i + 1))} / {pad(total)}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className={`scroll-mt-6 border-t border-(--u-line) ${sec}`}>
            <div className={`${wrap} grid gap-12 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,31rem)] @4xl:gap-20`}>
              <div>
                <Head kicker={b.kicker ?? c.businessName} title={b.title ?? ctx.cta} xl gold />
                {b.text && <p {...rv("up", 120)} className="mt-8 max-w-[30rem] text-[17px] leading-[1.8] text-(--u-text)">{b.text}</p>}
                {(phone || open.length > 0) && (
                  <dl {...rv("up", 180)} className="mt-10 max-w-[30rem] border-t border-(--u-line)">
                    {phone && (
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-(--u-line) py-4">
                        <dt className="u-couture-cap">Téléphone</dt>
                        <dd className="ml-auto">
                          <a href={telHref(phone)} className="u-couture-serif inline-flex min-h-11 items-center text-[1.9rem] leading-none tabular-nums hover:text-(--u-or)">{phone}</a>
                        </dd>
                      </div>
                    )}
                    {open.slice(0, 3).map((h) => (
                      <div key={h.days} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-(--u-line) py-4">
                        <dt className="u-couture-cap">{h.days}</dt>
                        <dd className="ml-auto text-right text-[16px] text-(--u-text) tabular-nums">{h.hours}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              <div {...rv("up", 100)} className="u-couture-form self-start">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-couture">
      <div className="flex min-h-[min(var(--vh,100svh),60rem)] flex-col">
        <header className="border-b border-(--u-line)">
          <nav aria-label="Navigation principale" className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 pt-5 @3xl:flex-nowrap @3xl:py-6`}>
            <div className="flex min-w-0 items-center gap-4 pb-5 @3xl:pb-0">
              {mono.length > 0 && (
                <span className="u-couture-mono" aria-hidden>
                  <span>
                    {mono[0]}
                    {mono[1] && <i>{mono[1]}</i>}
                  </span>
                </span>
              )}
              <span className="u-couture-name min-w-0 text-[1.05rem] @3xl:text-[1.3rem]">{c.businessName}</span>
            </div>
            <div className="hidden shrink-0 items-center gap-9 whitespace-nowrap @6xl:flex">
              <a href="#offre" className="u-couture-nav">{ctx.offerTitle}</a>
              <a href="#infos" className="u-couture-nav">Infos pratiques</a>
              {phone && (
                <span className="hidden @7xl:block">
                  <a href={telHref(phone)} className="u-couture-nav tabular-nums">{phone}</a>
                </span>
              )}
            </div>
            <div className="flex w-full items-center justify-between gap-6 border-t border-(--u-line) py-1.5 @3xl:w-auto @3xl:shrink-0 @3xl:gap-8 @3xl:border-0 @3xl:py-0 @3xl:whitespace-nowrap">
              <span className="@3xl:hidden">
                <a href="#infos" className="u-couture-nav u-couture-nav-s">Infos</a>
              </span>
              {phone && (
                <span className="hidden @4xl:block @6xl:hidden">
                  <a href={telHref(phone)} className="u-couture-nav tabular-nums">{phone}</a>
                </span>
              )}
              <span className="@3xl:hidden">
                <a href="#reserver" className="u-couture-nav u-couture-nav-s u-couture-or text-right">{ctx.cta}</a>
              </span>
              <span className="hidden @3xl:block">
                <a href="#reserver" className="u-couture-btn-line">{ctx.cta}</a>
              </span>
            </div>
          </nav>
        </header>

        <section className={`${wrap} my-auto grid items-end gap-14 pt-14 pb-16 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,min(30cqw,26rem))] @3xl:gap-10 @3xl:pt-20 @3xl:pb-24 @5xl:gap-16 @5xl:pt-24 @5xl:pb-[7.5rem]`}>
          <div className="min-w-0">
            <p className="u-couture-label mb-8 text-(--u-mute) @3xl:mb-10">
              {c.activity}
              {city && ` · ${city}`}
            </p>
            <h1 data-model-title className="u-couture-h1" style={vars({ "--u-len": longest(title, 7) })}>
              {title.map((l, i) =>
                i === title.length - 1 && title.length > 1 ? (
                  <em key={i}>{l}</em>
                ) : (
                  <span key={i}>{l} </span>
                ),
              )}
            </h1>
            <div className="mt-10 flex flex-wrap items-center gap-x-12 gap-y-8 @3xl:mt-16">
              {ctx.tagline && <p className="max-w-[22.5rem] text-[16px] leading-[1.8] text-(--u-text)">{ctx.tagline}</p>}
              <div className="flex flex-wrap items-center gap-x-9 gap-y-3">
                <a href="#reserver" className="u-couture-btn">
                  {ctx.cta}
                  <Arrow />
                </a>
                <a href="#offre" className="u-couture-nav text-(--u-text)">{ctx.ctaMore}</a>
              </div>
            </div>
          </div>
          <figure className="grid min-w-0 grid-cols-[1.4rem_minmax(0,1fr)] gap-x-4 pl-[8%] @3xl:block @3xl:pl-0">
            <div className="u-couture-frame u-couture-ph col-start-2 row-start-1">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 30vw, 80vw" className="aspect-[4/5] w-full @3xl:aspect-[52/70]" />
            </div>
            <figcaption className="u-couture-cap u-couture-hero-cap col-start-1 row-start-1">
              <span>{c.businessName}</span>
              <span className="shrink-0 tabular-nums">01 / {pad(total)}</span>
            </figcaption>
          </figure>
        </section>
      </div>

      {band.length > 0 && (
        <div className="u-couture-band" aria-hidden>
          <div className="u-couture-band-track">
            {[0, 1].map((r) => (
              <div key={r} className="u-couture-band-row u-couture-outline">
                {band.map((t, i) => (
                  <Fragment key={i}>
                    <span>{t}</span>
                    <i>—</i>
                  </Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {c.intro && (
        <section aria-label="Présentation" className={sec}>
          <div className={`${wrap} grid gap-10 @4xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] @4xl:gap-20`}>
            <div {...rv("up")} className="flex items-center gap-5 self-start @4xl:pt-3">
              <span className="h-px w-10 bg-(--u-or)" aria-hidden />
              <p className="u-couture-label u-couture-or">{c.businessName}</p>
            </div>
            <div {...rv("up", 80)} className="u-couture-intro">
              <Paragraphs text={c.intro} />
            </div>
          </div>
        </section>
      )}

      {ctx.blocks.map((b, k) => (k === quoteAt ? [quote, block(b, k)] : block(b, k)))}

      <section id="infos" className={`scroll-mt-6 border-t border-(--u-line) ${sec}`}>
        <div className={wrap}>
          <Head kicker={city || c.activity} title="Infos pratiques" className="mb-12 @3xl:mb-16" />
          <div className="grid border-y border-(--u-line) @4xl:grid-cols-3">
            <div className="py-9 @4xl:py-12 @4xl:pr-12">
              <h3 className="u-couture-label u-couture-or">Horaires</h3>
              <HoursList c={c} className="u-couture-hours mt-6 text-[16px] @4xl:text-[15px]" rowClass="border-b border-(--u-line)" />
              {!c.hoursConfirmed && !c.fictitious && <p className="mt-4 text-[13px] leading-[1.6] text-(--u-mute)">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div className="border-t border-(--u-line) py-9 @4xl:border-t-0 @4xl:border-l @4xl:px-12 @4xl:py-12">
              <h3 className="u-couture-label u-couture-or">Accès</h3>
              <address className="u-couture-serif mt-6 text-[1.75rem] leading-[1.25] font-light not-italic @4xl:text-[2rem]">
                {c.contact.address}
                {c.contact.address && <br />}
                {c.contact.postalCode} {city}
              </address>
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-couture-link mt-6">
                Voir l&apos;itinéraire
                <Arrow />
              </a>
            </div>
            <div className="border-t border-(--u-line) py-9 @4xl:border-t-0 @4xl:border-l @4xl:py-12 @4xl:pl-12">
              <h3 className="u-couture-label u-couture-or">Contact</h3>
              <ul className="mt-5">
                {phone && (
                  <li>
                    <a href={telHref(phone)} className="u-couture-serif inline-flex min-h-11 items-center text-[1.75rem] leading-[1.25] font-light tabular-nums hover:text-(--u-or) @4xl:text-[2rem]">{phone}</a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center text-[16px] break-all text-(--u-text) hover:text-(--u-or)">{email}</a>
                  </li>
                )}
              </ul>
              <a href="#reserver" className="u-couture-btn-line mt-6">
                {ctx.cta}
                <Arrow />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-(--u-line)">
        <div className={`${wrap} flex flex-wrap items-end justify-between gap-x-16 gap-y-12 pt-20 pb-12 @3xl:pt-[6.25rem]`}>
          <p className="u-couture-giant min-w-0 flex-[1_1_20rem]" style={vars({ "--u-len": longest(name, 7) })}>
            {name.map((l, i) => (i === name.length - 1 && name.length > 1 ? <em key={i}>{l}</em> : <span key={i}>{l} </span>))}
          </p>
          <div className="text-[15px] leading-[2] text-(--u-text)">
            <p>
              {c.contact.address}
              {c.contact.address && (c.contact.postalCode || city) && ", "}
              {c.contact.postalCode} {city}
            </p>
            {phone && (
              <p>
                <a href={telHref(phone)} className="-my-3 inline-block py-3 tabular-nums hover:text-(--u-or)">{phone}</a>
              </p>
            )}
            {open.slice(0, 2).map((h) => (
              <p key={h.days} className="tabular-nums">{h.days} · {h.hours}</p>
            ))}
          </div>
        </div>
        <div className={`${wrap} flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 pb-28 @3xl:pb-10`}>
          <p className="u-couture-cap">
            {c.businessName}
            {c.activity && ` · ${c.activity}`}
            {city && ` · ${city}`}
          </p>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
