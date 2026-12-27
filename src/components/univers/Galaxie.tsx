import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv, Spark } from "../templates/parts";
import { Booking } from "../models/Booking";
import { hoursSummary, IconArrow, IconCheck, IconClock, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";

const wrap = "mx-auto w-full max-w-[74rem] px-5 @3xl:px-10";

/** Titre de secours d'une section sans titre (libellés d'interface génériques). */
const LABEL: Record<SiteBlock["type"], string> = {
  offer: "Prestations",
  feature: "À la une",
  plans: "Formules",
  steps: "Déroulé",
  planning: "Planning",
  facts: "En chiffres",
  faq: "Questions fréquentes",
  team: "L'équipe",
  zone: "Secteur",
  gallery: "Galerie",
  booking: "Contact",
};

const STOP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "l", "d"]);

/** Initiales d'un nom, sans les petits mots (« Chez Marguerite & Fils » → MF). */
function initials(name: string) {
  const words = name.split(/[\s\-'’.]+/).filter((w) => /^\p{L}/u.test(w));
  const kept = words.filter((w) => !STOP.has(w.toLowerCase()));
  return (kept.length ? kept : words)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Logo de l'univers : un astre cerclé d'un anneau, frappé des initiales. */
function Mark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`g-mark ${className}`} aria-hidden>
      <span className="g-mark-ring" />
      <span className="g-mark-tx">{initials(name)}</span>
    </span>
  );
}

function Head({ kicker, title, center = false, className = "" }: { kicker?: string; title: string; center?: boolean; className?: string }) {
  return (
    <div className={`${center ? "mx-auto max-w-3xl text-center" : ""} ${className}`}>
      {kicker && (
        <p {...rv("up")} className={`g-kicker ${center ? "justify-center" : ""}`}>
          <Spark className="g-kicker-star" />
          {kicker}
        </p>
      )}
      <h2 {...rv("up", 70)} className={`g-h2 ${kicker ? "mt-4" : ""}`}>
        {title}
      </h2>
    </div>
  );
}

/** Univers « Galaxie » : nuit profonde, halos, verre et orbites. */
export function Galaxie({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email?.trim() ?? "";
  const city = c.contact.city?.trim() ?? "";
  const hours = hoursSummary(c).filter((h) => h.hours !== "Fermé")[0];

  /* Pastilles posées sur les orbites de l'ouverture : position sur l'anneau (étroit puis large) et sens de la dérive. */
  const at = (deg: number, radius: number, suffix: string) => {
    const a = (deg * Math.PI) / 180;
    return { [`--x${suffix}`]: `${(50 + radius * Math.sin(a)).toFixed(1)}%`, [`--y${suffix}`]: `${(50 - radius * Math.cos(a)).toFixed(1)}%`, [`--tx${suffix}`]: Math.cos(a).toFixed(3), [`--ty${suffix}`]: Math.sin(a).toFixed(3) };
  };
  const orbit = (m: [number, number], d: [number, number], dur: string) => vars({ ...at(m[0], m[1], "m"), ...at(d[0], d[1], "d"), "--dur": dur });
  const sats: { key: string; icon: ReactNode; label?: string; value: string; href?: string; pos: CSSProperties }[] = [];
  if (city) sats.push({ key: "ville", icon: <IconPin />, label: c.contact.postalCode, value: city, pos: orbit([318, 68], [290, 68], "38s") });
  if (hours) sats.push({ key: "horaires", icon: <IconClock />, label: hours.days, value: hours.hours.split(" · ")[0], pos: orbit([140, 68], [71, 90], "46s") });
  sats.push({ key: "action", icon: <IconArrow />, value: ctx.ctaMore, href: "#offre", pos: orbit([180, 90], [240, 90], "42s") });

  const block = (b: SiteBlock, k: number): ReactNode => {
    const title = b.title || LABEL[b.type];
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className="relative scroll-mt-8 py-20 @3xl:py-28">
            <span aria-hidden className="g-halo left-[-18rem] top-[8%] h-[44rem] w-[44rem] opacity-60" />
            <div className={`${wrap} grid gap-10 ${ctx.groups.length ? "@4xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1.5fr)] @4xl:gap-16" : ""}`}>
              <div className="@4xl:sticky @4xl:top-10 @4xl:self-start">
                <Head kicker={b.kicker} title={b.title || ctx.offerTitle} />
                {b.text && (
                  <p {...rv("up", 120)} className="mt-6 max-w-md text-[16px] leading-relaxed text-(--g-soft)">
                    {b.text}
                  </p>
                )}
                <a {...rv("up", 160)} href="#reserver" className="g-btn mt-8">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
              {ctx.groups.length > 0 && <div className="space-y-5">
                {ctx.groups.map((g, gi) => (
                  <div key={g.name || gi} {...rv("up", gi * 60)} className="g-glass g-menu px-5 pt-5 pb-2 @3xl:px-8 @3xl:pt-7 @3xl:pb-3">
                    {g.name && (
                      <h3 className="g-menu-title">
                        <span>{g.name}</span>
                        <span aria-hidden className="g-menu-rule" />
                        <span aria-hidden className="g-menu-count">{String(g.items.length).padStart(2, "0")}</span>
                      </h3>
                    )}
                    <ul>
                      {g.items.map((s) => (
                        <li key={s.id} className="g-menu-row">
                          <span aria-hidden className="g-star-dot mt-[0.6rem]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[17px] leading-snug font-medium text-(--g-text)">{s.name}</p>
                            {s.description && <p className="mt-1 text-[15px] leading-relaxed text-(--g-mute)">{s.description}</p>}
                          </div>
                          {s.price && <p className="g-price max-w-[38%] shrink-0 text-right">{s.price}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>}
            </div>
          </section>
        );
      case "feature": {
        const flip = k % 2 === 1;
        const list = points(b.items);
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <span aria-hidden className={`g-halo top-[10%] h-[40rem] w-[40rem] opacity-70 ${flip ? "left-[-12rem]" : "right-[-12rem]"}`} />
            <div className={`${wrap} grid items-center @3xl:grid-cols-12`}>
              <figure {...rv("clip")} className={`g-frame overflow-hidden rounded-[1.75rem] @3xl:col-span-9 @3xl:row-start-1 @3xl:rounded-[2.25rem] ${flip ? "@3xl:col-start-4" : "@3xl:col-start-1"}`}>
                <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 60vw, 100vw" className="aspect-[4/3] w-full @3xl:aspect-[16/11]" />
              </figure>
              <div {...rv("up", 120)} className={`g-glass g-glass-deep g-blur relative z-10 mx-3 -mt-14 p-6 @3xl:col-span-5 @3xl:row-start-1 @3xl:mx-0 @3xl:mt-0 @3xl:p-10 ${flip ? "@3xl:col-start-1" : "@3xl:col-start-8"}`}>
                {b.kicker && (
                  <p className="g-kicker">
                    <Spark className="g-kicker-star" />
                    {b.kicker}
                  </p>
                )}
                <h2 className={`g-h2 g-h2-sm ${b.kicker ? "mt-4" : ""}`}>{title}</h2>
                {b.text && <p className="mt-5 text-[16px] leading-[1.75] text-(--g-soft)">{b.text}</p>}
                {list.length > 0 && (
                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                    {list.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-[16px] leading-snug">
                        <span aria-hidden className="g-orb mt-[0.2rem]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <a href="#reserver" className="g-link mt-7">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        const items = b.items ?? [];
        if (!items.length) return null;
        const lit = items.length === 1 ? 0 : 1;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-[16px] leading-relaxed text-(--g-soft)">{b.text}</p>}
              <div className="g-plans relative mx-auto mt-14 grid max-w-xl gap-5 @4xl:mt-20 @4xl:max-w-none @4xl:grid-cols-(--cols) @4xl:items-stretch" style={vars({ "--cols": `repeat(${Math.min(4, items.length || 1)}, minmax(0, 1fr))` })}>
                <span aria-hidden className="g-plans-arc" />
                {items.map((p, i) => {
                  const on = i === lit;
                  return (
                    <article key={i} {...rv("up", i * 80)} className={`g-glass g-plan relative flex flex-col p-7 @3xl:p-8 ${on ? "g-plan-lit g-blur @4xl:-my-5 @4xl:py-13" : ""}`}>
                      {on && <span aria-hidden className="g-plan-beam" />}
                      <h3 className="g-plan-name">
                        <span aria-hidden className={on ? "g-star-dot g-star-dot-on" : "g-star-dot"} />
                        {p.title}
                      </h3>
                      {p.value && <p className="g-plan-price mt-5">{p.value}</p>}
                      {p.text && <p className="mt-4 text-[16px] leading-relaxed text-(--g-soft)">{p.text}</p>}
                      {p.points && p.points.length > 0 && (
                        <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-[15.5px]">
                          {p.points.map((x) => (
                            <li key={x} className="flex items-start gap-3 leading-snug">
                              <IconCheck className="mt-[0.2rem] h-4 w-4 shrink-0 text-(--g-acc)" />
                              {x}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto pt-8">
                        <a href="#reserver" className={on ? "g-btn w-full" : "g-btn g-btn-ghost w-full"}>
                          {ctx.cta}
                          <IconArrow />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      }
      case "steps": {
        const items = b.items ?? [];
        if (!items.length) return null;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <span aria-hidden className="g-halo top-[20%] left-1/2 h-[46rem] w-[46rem] -translate-x-1/2 opacity-45" />
            <div className={wrap}>
              <Head kicker={b.kicker} title={title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-[16px] leading-relaxed text-(--g-soft)">{b.text}</p>}
              <ol className="g-const mx-auto mt-12 max-w-[62rem] @3xl:mt-16">
                {items.map((s, i) => {
                  const x1 = i % 2 ? 78 : 22;
                  return (
                    <li key={i} className="g-const-item grid grid-cols-[3.75rem_minmax(0,1fr)] @3xl:grid-cols-[minmax(0,1fr)_11rem_minmax(0,1fr)]">
                      <span aria-hidden className="g-const-rail relative @3xl:col-start-2 @3xl:row-start-1">
                        {i < items.length - 1 && (
                          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="g-const-line">
                            <line x1={x1} y1="0" x2={100 - x1} y2="100" vectorEffect="non-scaling-stroke" />
                          </svg>
                        )}
                        <span className="g-const-node" style={{ left: `${x1}%` }} />
                      </span>
                      <div {...rv(i % 2 ? "right" : "left", 60)} className={`pb-11 @3xl:row-start-1 @3xl:pb-12 ${i % 2 ? "@3xl:col-start-3" : "@3xl:col-start-1 @3xl:text-right"}`}>
                        <p className="g-const-num">{String(i + 1).padStart(2, "0")}</p>
                        <h3 className="g-h3 mt-2">{s.title}</h3>
                        {s.text && <p className={`mt-3 max-w-[27rem] text-[16px] leading-relaxed text-(--g-soft) ${i % 2 ? "" : "@3xl:ml-auto"}`}>{s.text}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        );
      }
      case "planning":
        if (!b.items?.length) return null;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <span aria-hidden className="g-halo top-[12%] right-[-16rem] h-[42rem] w-[42rem] opacity-55" />
            <div className={wrap}>
              <div className="grid items-end gap-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] @4xl:gap-16">
                <Head kicker={b.kicker} title={title} />
                {b.text && (
                  <p {...rv("up", 120)} className="max-w-md text-[16px] leading-relaxed text-(--g-soft) @4xl:justify-self-end @4xl:pb-1">
                    {b.text}
                  </p>
                )}
              </div>
              <div {...rv("up", 100)} className="g-glass g-week mt-10 px-5 py-2 @3xl:mt-14 @3xl:px-9 @3xl:py-4">
                {(b.items ?? []).map((d, di) => (
                  <div key={di} className="g-day grid gap-x-8 gap-y-3 py-5 @3xl:grid-cols-[10.5rem_minmax(0,1fr)] @3xl:items-center @3xl:py-[1.15rem]">
                    <h3 className="g-day-name">
                      <span aria-hidden className="g-star-dot" />
                      {d.title}
                    </h3>
                    <ul className="g-slots">
                      {(d.points ?? []).map((x, xi) => {
                        const [head, ...rest] = x.split(" · ");
                        const timed = rest.length > 0 && /\d/.test(head);
                        return (
                          <li key={xi} className="g-slot">
                            {timed ? <span className="g-slot-time">{head}</span> : <span aria-hidden className="g-slot-dot" />}
                            <span>{timed ? rest.join(" · ") : x}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      case "facts": {
        const items = b.items ?? [];
        if (!items.length) return null;
        return (
          <section key={k} className="relative py-16 @3xl:py-24">
            <div className={wrap}>
              {b.title || b.kicker ? <Head kicker={b.kicker} title={title} center className="mb-12 @3xl:mb-16" /> : <h2 className="sr-only">{title}</h2>}
              <dl className="g-facts relative flex flex-col gap-7 @3xl:flex-row @3xl:justify-center @3xl:gap-[clamp(1.5rem,5cqw,5rem)]">
                <span aria-hidden className="g-facts-line" />
                {items.map((f, i) => {
                  const n = (f.value ?? "").length;
                  return (
                    <div key={i} {...rv("scale", i * 90)} className="relative flex items-center gap-6 @3xl:flex-col @3xl:gap-5 @3xl:text-center">
                      <dd className="g-fact-ring" style={vars({ "--k": n <= 3 ? 1 : n <= 5 ? 0.8 : n <= 7 ? 0.62 : 0.48, "--r0": `${50 + i * 115}deg` })}>
                        <span aria-hidden className="g-fact-orbit">
                          <i />
                        </span>
                        <span className="g-fact-value">{f.value}</span>
                      </dd>
                      <dt className="max-w-[15rem] text-[16px] leading-snug text-(--g-soft)">{f.title}</dt>
                    </div>
                  );
                })}
              </dl>
            </div>
          </section>
        );
      }
      case "faq":
        if (!b.items?.length) return null;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <span aria-hidden className="g-halo top-[5%] left-[-14rem] h-[38rem] w-[38rem] opacity-55" />
            <div className={`${wrap} grid gap-10 @4xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] @4xl:gap-16`}>
              <div className="@4xl:sticky @4xl:top-10 @4xl:self-start">
                <Head kicker={b.kicker} title={title} />
                {b.text && <p className="mt-6 max-w-md text-[16px] leading-relaxed text-(--g-soft)">{b.text}</p>}
              </div>
              <div className="space-y-3">
                {(b.items ?? []).map((q, i) => (
                  <details key={i} {...rv("up", i * 50)} className="g-glass g-faq" open={i === 0}>
                    <summary className="flex min-h-[3.75rem] cursor-pointer items-center justify-between gap-5 px-5 py-4 text-[17px] leading-snug font-medium @3xl:px-7 @3xl:py-5">
                      {q.title}
                      <span className="g-faq-mark" aria-hidden />
                    </summary>
                    {q.text && <p className="px-5 pb-6 text-[16px] leading-[1.7] text-(--g-soft) @3xl:max-w-[44rem] @3xl:px-7">{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team": {
        const items = b.items ?? [];
        if (!items.length) return null;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-[16px] leading-relaxed text-(--g-soft)">{b.text}</p>}
              <div className="g-team relative mt-12 grid gap-9 @3xl:mt-16 @3xl:grid-cols-(--cols) @3xl:gap-10 @3xl:pb-12" style={vars({ "--cols": `repeat(${Math.min(4, items.length || 1)}, minmax(0, 1fr))` })}>
                {items.map((m, i) => (
                  <article key={i} {...rv("up", i * 80)} className={`relative flex items-start gap-5 @3xl:flex-col @3xl:items-center @3xl:gap-0 @3xl:text-center ${i % 2 ? "@3xl:translate-y-12" : ""}`}>
                    <span aria-hidden className="g-body" style={vars({ "--r0": `${35 + i * 100}deg` })}>
                      <span className="g-body-orbit">
                        <i />
                      </span>
                      <span className="g-body-tx">{initials(m.title)}</span>
                    </span>
                    <div className="min-w-0 @3xl:mt-7">
                      <h3 className="g-h3">{m.title}</h3>
                      {m.value && <p className="mt-2 text-[13px] leading-snug font-semibold tracking-[0.14em] text-(--g-acc) uppercase">{m.value}</p>}
                      {m.text && <p className="mt-3 text-[16px] leading-relaxed text-(--g-soft) @3xl:mx-auto @3xl:max-w-[22rem]">{m.text}</p>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "zone": {
        const list = points(b.items);
        const orbit = list.length >= 3 && list.length <= 10;
        if (!list.length && !b.text) return null;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <div className={`${wrap} grid items-center gap-10 @5xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] @5xl:gap-12`}>
              <div>
                <Head kicker={b.kicker} title={title} />
                {b.text && (
                  <p {...rv("up", 120)} className="mt-6 max-w-lg text-[16px] leading-[1.75] text-(--g-soft)">
                    {b.text}
                  </p>
                )}
              </div>
              {list.length > 0 && (
                <div {...rv("scale", 80)} className="g-map" data-orbit={orbit ? "" : undefined}>
                  <span aria-hidden className="g-map-halo" />
                  <span aria-hidden className="g-map-ring g-map-ring-a" />
                  <span aria-hidden className="g-map-ring g-map-ring-b">
                    <i />
                  </span>
                  {city && (
                    <p className="g-map-core">
                      <IconPin className="h-4 w-4" />
                      {city}
                    </p>
                  )}
                  <ul className="g-map-list">
                    {list.map((p, i) => {
                      /* Moitié à droite, moitié à gauche du centre, sur deux anneaux alternés : jamais deux noms sur la même ligne. */
                      const right = Math.ceil(list.length / 2);
                      const side = i < right ? 1 : -1;
                      const j = side > 0 ? i : i - right;
                      const m = side > 0 ? right : list.length - right;
                      const a = ((m > 1 ? 28 + (124 * j) / (m - 1) : 90) * Math.PI) / 180;
                      const r = j % 2 ? 32 : 45;
                      return (
                        <li key={i} style={vars({ "--x": `${(50 + side * r * Math.sin(a)).toFixed(2)}%`, "--y": `${(50 - r * Math.cos(a)).toFixed(2)}%` })}>
                          <span aria-hidden className="g-star-dot" />
                          {p}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const n = ctx.photos.length;
        const count = n > 1 ? Math.min(6, n - 1) : n;
        if (!count) return null;
        return (
          <section key={k} className="relative py-20 @3xl:py-28">
            <span aria-hidden className="g-halo bottom-[-6rem] left-1/2 h-[40rem] w-[60rem] -translate-x-1/2 opacity-45" />
            <div className={wrap}>
              <Head kicker={b.kicker} title={title} center />
              {b.text && <p className="mx-auto mt-5 max-w-2xl text-center text-[16px] leading-relaxed text-(--g-soft)">{b.text}</p>}
            </div>
            <div className="g-ports mt-10 @3xl:mt-14">
              <ul className={`g-ports-track ${wrap}`}>
                {Array.from({ length: count }, (_, i) => (
                  <li key={i} {...rv("up", i * 70)} className="g-port">
                    <figure>
                      <div className="g-port-glass">
                        <Pic ctx={ctx} i={n > 1 ? i + 1 : i} sizes="(min-width: 768px) 20vw, 62vw" className="h-full w-full" />
                      </div>
                      {b.items?.[i]?.title && <figcaption className="g-port-cap">{b.items[i].title}</figcaption>}
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="relative scroll-mt-6 overflow-hidden py-20 @3xl:py-28">
            <span aria-hidden className="g-twinkle" />
            <span aria-hidden className="g-halo g-halo-strong top-1/2 left-1/2 h-[52rem] w-[72rem] max-w-[160%] -translate-x-1/2 -translate-y-1/2" />
            <span aria-hidden className="g-book-ring" />
            <div className={wrap}>
              <div {...rv("up")} className="g-glass g-blur g-book grid gap-10 p-6 @3xl:p-10 @4xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] @4xl:gap-12 @4xl:p-14">
                <div>
                  <p className="g-kicker">
                    <Spark className="g-kicker-star" />
                    {b.kicker ?? c.businessName}
                  </p>
                  <h2 className="g-h2 mt-4">{b.title || ctx.cta}</h2>
                  {b.text && <p className="mt-6 max-w-md text-[17px] leading-relaxed text-(--g-soft)">{b.text}</p>}
                  {(phone || hours) && (
                    <div className="mt-9 space-y-4 border-t border-white/10 pt-8">
                      {phone && (
                        <a href={telHref(phone)} className="g-call">
                          <span className="g-call-ic">
                            <IconPhone className="h-[18px] w-[18px]" />
                          </span>
                          <span className="tabular-nums">{phone}</span>
                        </a>
                      )}
                      {hours && (
                        <p className="flex items-center gap-3 text-[15px] text-(--g-mute)">
                          <IconClock className="h-4 w-4 shrink-0" />
                          {hours.days} · {hours.hours}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="g-book-form">
                  <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-galaxie">
      <header className="g-hero relative isolate flex min-h-[min(var(--vh,100svh),62rem)] flex-col">
        <span aria-hidden className="g-twinkle" />
        <span aria-hidden className="g-twinkle g-twinkle-b" />
        <span aria-hidden className="g-halo g-halo-strong top-[-22rem] left-1/2 h-[52rem] w-[80rem] max-w-[220%] -translate-x-1/2" />
        <nav aria-label="Navigation principale" className={`${wrap} relative z-20 pt-4 @3xl:pt-6`}>
          <div className="g-glass g-blur g-nav flex items-center gap-3 py-2 pr-2 pl-2.5 @3xl:gap-6 @3xl:pl-3">
            <span className="flex min-w-0 flex-1 items-center gap-3 @4xl:flex-none">
              <Mark name={c.businessName} />
              <span className="g-brand">{c.businessName}</span>
            </span>
            <div className="hidden flex-1 items-center justify-center gap-8 text-[14px] font-medium text-(--g-soft) @4xl:flex">
              <a href="#offre" className="g-navlink">{ctx.offerTitle}</a>
              <a href="#infos" className="g-navlink">Infos pratiques</a>
              {phone && (
                <a href={telHref(phone)} className="g-navlink tabular-nums">
                  {phone}
                </a>
              )}
            </div>
            <a href="#reserver" className="g-btn g-btn-nav" aria-label={ctx.cta}>
              <span className="hidden @2xl:inline">{ctx.cta}</span>
              <IconArrow />
            </a>
          </div>
        </nav>

        <div className={`${wrap} relative z-10 flex flex-1 flex-col items-center pt-12 text-center @3xl:pt-14`}>
          <p className="g-kicker md-fade justify-center">
            <Spark className="g-kicker-star" />
            <span>{c.activity}</span>
            {city && (
              <>
                <i aria-hidden className="g-sep" />
                <span>{city}</span>
              </>
            )}
          </p>
          <h1 data-model-title className="g-title mt-5 max-w-[20ch]">
            {c.title}
          </h1>
          {ctx.tagline && (
            <p className="md-fade mt-5 max-w-[38rem] text-[clamp(1.06rem,1.6cqw,1.25rem)] leading-relaxed text-(--g-soft)" style={{ animationDelay: "200ms" }}>
              {ctx.tagline}
            </p>
          )}
          <div className="md-fade mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "320ms" }}>
            <a href="#reserver" className="g-btn">
              {ctx.cta}
              <IconArrow />
            </a>
            {phone && (
              <a href={telHref(phone)} className="g-btn g-btn-ghost tabular-nums">
                <IconPhone />
                {phone}
              </a>
            )}
          </div>

          <div className="g-system">
            <span aria-hidden className="g-rings">
              <i className="g-ring-1" />
              <i className="g-ring-2" />
              <i className="g-ring-3" />
            </span>
            <span aria-hidden className="g-orbit g-orbit-1">
              <i />
            </span>
            <span aria-hidden className="g-orbit g-orbit-2">
              <i />
            </span>
            <span aria-hidden className="g-planet-glow" />
            <div className="g-planet">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 32vw, 66vw" className="h-full w-full" />
            </div>
            {sats.map((s) => (
              <div key={s.key} className="g-sat" style={s.pos}>
                {s.href ? (
                  <a href={s.href} className="g-chip g-chip-link">
                    <span className="g-chip-tx">
                      <b>{s.value}</b>
                    </span>
                    <span className="g-chip-ic" aria-hidden>
                      {s.icon}
                    </span>
                  </a>
                ) : (
                  <p className="g-chip">
                    <span className="g-chip-ic" aria-hidden>
                      {s.icon}
                    </span>
                    <span className="g-chip-tx">
                      {s.label && <small>{s.label}</small>}
                      <b>{s.value}</b>
                    </span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="relative py-20 @3xl:py-28">
        <div className={`${wrap} grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-8 @3xl:items-start @3xl:gap-x-16 @3xl:gap-y-6`}>
          <div {...rv("scale")} className="g-moon @3xl:row-span-2">
            <span aria-hidden className="g-moon-orbit">
              <i />
            </span>
            <div className="g-moon-disc">
              <Pic ctx={ctx} i={2} sizes="(min-width: 768px) 22vw, 30vw" className="h-full w-full" />
            </div>
          </div>
          <h2 {...rv("up")} className="g-kicker @3xl:pt-3">
            <Spark className="g-kicker-star" />
            {c.businessName}
          </h2>
          <div {...rv("up", 80)} className="g-intro col-span-2 @3xl:col-span-1 @3xl:col-start-2">
            <Paragraphs text={c.intro} />
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="relative scroll-mt-6 py-20 @3xl:py-28">
        <div className={wrap}>
          <div className="g-infos-head">
            <p {...rv("up")} className="g-kicker">
              <Spark className="g-kicker-star" />
              {c.businessName}
            </p>
            <h2 {...rv("up", 70)} className="g-h2 mt-4">
              Infos pratiques
            </h2>
          </div>
          <div className="mt-10 grid gap-10 @3xl:mt-14 @3xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)] @3xl:gap-14">
            <div {...rv("up")}>
              <h3 className="g-info-title">
                <IconClock className="h-4 w-4" />
                Horaires
              </h3>
              <HoursList c={c} className="g-hours mt-4 text-[16px] text-(--g-soft)" rowClass="border-b border-white/10" />
              {!c.hoursConfirmed && !c.fictitious && <p className="mt-4 text-[13px] text-(--g-mute)">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div {...rv("up", 80)}>
              <h3 className="g-info-title">
                <IconPin className="h-4 w-4" />
                Accès
              </h3>
              <address className="mt-6 text-[17px] leading-relaxed text-(--g-soft) not-italic">
                {c.contact.address}
                {c.contact.address && <br />}
                {c.contact.postalCode} {c.contact.city}
              </address>
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="g-link mt-5">
                Voir l&apos;itinéraire
                <IconArrow />
              </a>
            </div>
            <div {...rv("up", 160)}>
              <h3 className="g-info-title">
                <IconPhone className="h-4 w-4" />
                Contact
              </h3>
              {(phone || email) && (
                <ul className="mt-5 text-[17px] text-(--g-soft)">
                  {phone && (
                    <li>
                      <a href={telHref(phone)} className="g-contact tabular-nums">
                        {phone}
                      </a>
                    </li>
                  )}
                  {email && (
                    <li>
                      <a href={`mailto:${email}`} className="g-contact break-all">
                        {email}
                      </a>
                    </li>
                  )}
                </ul>
              )}
              <a href="#reserver" className="g-btn mt-6">
                {ctx.cta}
                <IconArrow />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="g-foot relative overflow-hidden pt-16 pb-40 @3xl:pt-20 @3xl:pb-36">
        <span aria-hidden className="g-foot-horizon" />
        <div className={`${wrap} relative flex flex-col items-center gap-4 text-center`}>
          <Mark name={c.businessName} className="g-mark-lg" />
          <p className="g-foot-name">{c.businessName}</p>
          <p className="text-[14px] tracking-[0.04em] text-(--g-mute)">
            {c.activity}
            {city && ` · ${city}`}
          </p>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
