import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Marquee, ScrubText, Spark, rv } from "../templates/parts";
import { Booking } from "./Booking";
import { IconArrow, IconCheck, IconPhone, mapsHref, Pic, points, telHref, type ModelCtx } from "./shared";
import { Tabs } from "./Tabs";

const wrap = "mx-auto w-full max-w-[84rem] px-5 @3xl:px-10";
const num = (i: number) => String(i).padStart(2, "0");

/** Studio : composition éditoriale affirmée. Grands titres, sections numérotées, mises en page décalées, offre mise en scène. */
export function Studio({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const titleSize = c.title.length > 40 ? "clamp(2.5rem,5.4cqw,5.2rem)" : c.title.length > 26 ? "clamp(2.8rem,6.4cqw,6.2rem)" : "clamp(3.1rem,7.8cqw,7.6rem)";
  let n = 1;

  /** En-tête de section : numéro, intitulé court, grand titre. */
  const head = (b: SiteBlock, fallback: string, light = false) => (
    <div className="grid gap-4 @4xl:grid-cols-[11rem_1fr] @4xl:gap-10">
      <p {...rv("up")} className={`flex items-baseline gap-3 text-[13px] font-semibold tracking-[0.2em] uppercase ${light ? "text-white/60" : "text-(--ink)/55"}`}>
        <span className="font-display text-[1.6rem] tracking-normal text-(--accent) tabular-nums">{num(++n)}</span>
        {b.kicker ?? fallback}
      </p>
      <h2 {...rv("up", 80)} className="font-display text-[clamp(2.4rem,6.2cqw,5.4rem)] leading-[0.95] tracking-[-0.02em]">{b.title ?? fallback}</h2>
    </div>
  );

  const block = (b: SiteBlock, k: number): ReactNode => {
    switch (b.type) {
      case "offer": {
        const list = (items: typeof c.services) => (
          <ul>
            {items.map((s, i) => (
              <li key={s.id} className="group grid grid-cols-[2.2rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b-2 border-(--ink)/10 py-5 transition-colors hover:border-(--accent)">
                <span className="text-[12px] font-semibold text-(--ink)/35 tabular-nums">{num(i + 1)}</span>
                <span className="font-display text-[clamp(1.35rem,2.4cqw,1.9rem)] leading-tight hyphens-auto [overflow-wrap:anywhere] transition-transform duration-500 group-hover:translate-x-1.5">{s.name}</span>
                {s.price && <span className="font-display text-[clamp(1.1rem,1.9cqw,1.5rem)] max-w-[38cqw] text-right text-(--accent) tabular-nums">{s.price}</span>}
                {s.description && <span className="col-start-2 mt-1 text-[15px] text-(--ink)/60">{s.description}</span>}
              </li>
            ))}
          </ul>
        );
        return (
          <section key={k} id="offre" className="scroll-mt-10 py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, ctx.offerTitle)}
              <div className="mt-10 grid gap-10 @4xl:mt-14 @4xl:grid-cols-[1fr_0.72fr] @4xl:gap-14">
                <div {...rv("up", 100)}>
                  {ctx.groups.length > 1 ? (
                    <Tabs labels={ctx.groups.map((g) => g.name || "Tout")}>{ctx.groups.map((g) => <div key={g.name}>{list(g.items)}</div>)}</Tabs>
                  ) : (
                    list(c.services)
                  )}
                  {b.text && <p className="mt-6 text-sm text-(--ink)/55">{b.text}</p>}
                  <a href="#reserver" className="md-btn md-btn-ink mt-8">{ctx.cta}<IconArrow /></a>
                </div>
                <div {...rv("clip", 160)} className="hidden self-start overflow-hidden rounded-[22px] @4xl:sticky @4xl:top-8 @4xl:block">
                  <Pic ctx={ctx} i={3} sizes="64vw" className="st-px aspect-[4/5] w-full" />
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "feature":
        return (
          <section key={k} className="overflow-hidden bg-(--accent) py-20 text-(--on-accent) @3xl:py-28">
            <div className={`${wrap} grid items-center gap-12 @4xl:grid-cols-[1fr_0.9fr] @4xl:gap-20`}>
              <div>
                <p {...rv("up")} className="flex items-baseline gap-3 text-[13px] font-semibold tracking-[0.2em] uppercase opacity-75">
                  <span className="font-display text-[1.6rem] tracking-normal tabular-nums">{num(++n)}</span>
                  {b.kicker ?? "À la une"}
                </p>
                <h2 {...rv("up", 80)} className="mt-5 font-display text-[clamp(2.6rem,6.6cqw,5.8rem)] leading-[0.93] tracking-[-0.02em]">{b.title}</h2>
                {b.text && <p {...rv("up", 140)} className="mt-7 max-w-xl text-[18px] leading-[1.65] opacity-90">{b.text}</p>}
                <ol {...rv("up", 200)} className="mt-8 border-t border-current/25">
                  {points(b.items).map((p, i) => (
                    <li key={p} className="flex items-baseline gap-4 border-b border-current/25 py-3.5 text-[17px] font-medium">
                      <span className="font-display text-sm tabular-nums opacity-60">{num(i + 1)}</span>
                      {p}
                    </li>
                  ))}
                </ol>
              </div>
              <div {...rv("scale", 120)} className="relative mx-auto w-[86%] @4xl:w-full">
                <div className="overflow-hidden rounded-[26px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.55)] @4xl:rotate-[2.5deg]">
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 900px) 78vw, 160vw" className="st-px aspect-[4/5] w-full" />
                </div>
                <span className="md-spin absolute -top-9 -left-9 hidden h-28 w-28 @3xl:block" aria-hidden>
                  <svg viewBox="0 0 100 100" className="h-full w-full fill-current">
                    <path id={`md-ring-${k}`} d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" fill="none" />
                    <text className="text-[10.5px] font-semibold tracking-[0.22em] uppercase"><textPath href={`#md-ring-${k}`}>{`${ctx.cta} · ${ctx.cta} · `}</textPath></text>
                  </svg>
                </span>
              </div>
            </div>
          </section>
        );
      case "plans":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, "Formules")}
              <div className="md-snap mt-10 @4xl:mt-14 @4xl:grid @4xl:grid-cols-(--cols) @4xl:gap-5" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((p, i) => (
                  <article key={p.title} {...rv("up", i * 80)} className="md-plan group flex w-[80%] shrink-0 snap-start flex-col rounded-[22px] border-2 border-(--ink) p-7 @4xl:w-auto @4xl:p-8">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-[1.7rem] leading-none">{p.title}</h3>
                      <span className="text-[12px] font-semibold tabular-nums opacity-50">{num(i + 1)}</span>
                    </div>
                    <p className="mt-8 font-display text-[clamp(2.8rem,5cqw,4rem)] leading-none tracking-[-0.03em]">{p.value}</p>
                    {p.text && <p className="mt-4 text-[15px] leading-relaxed opacity-75">{p.text}</p>}
                    {p.points && p.points.length > 0 && (
                      <ul className="mt-6 space-y-2 text-[15px]">
                        {p.points.map((x) => (
                          <li key={x} className="flex items-start gap-2.5"><IconCheck className="mt-1 h-3.5 w-3.5 shrink-0" />{x}</li>
                        ))}
                      </ul>
                    )}
                    <a href="#reserver" className="mt-auto flex items-center justify-between pt-8 text-[14px] font-semibold">{ctx.cta}<span className="grid h-9 w-9 place-items-center rounded-full border-2 border-current"><IconArrow /></span></a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      case "steps":
        return (
          <section key={k} className="border-y-2 border-(--ink) py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, "Le déroulé")}
              <ol className="mt-12 space-y-10 @4xl:mt-16 @4xl:space-y-6">
                {(b.items ?? []).map((s, i) => (
                  <li key={s.title} {...rv(i % 2 ? "right" : "left", i * 70)} className="grid gap-x-8 gap-y-2 @3xl:grid-cols-[7rem_1fr] @4xl:ml-(--off) @4xl:max-w-[62%]" style={{ "--off": `${i * 12}%` } as CSSProperties}>
                    <span className="font-display text-[clamp(3.6rem,8cqw,6.4rem)] leading-[0.8] text-(--accent) tabular-nums">{num(i + 1)}</span>
                    <div className="border-t-2 border-(--ink)/15 pt-4">
                      <h3 className="font-display text-[1.7rem] leading-tight">{s.title}</h3>
                      {s.text && <p className="mt-2 text-[16px] leading-relaxed text-(--ink)/65">{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      case "planning":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, "Planning")}
              <Tabs labels={(b.items ?? []).map((d) => d.title)} className="mt-10 @4xl:mt-14 @4xl:pl-[13.5rem]">
                {(b.items ?? []).map((d) => (
                  <ul key={d.title}>
                    {(d.points ?? []).map((x) => {
                      const [time, ...rest] = x.split(" · ");
                      return (
                        <li key={x} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b-2 border-(--ink)/10 py-5 @3xl:grid-cols-[9rem_1fr]">
                          <span className="font-display text-[clamp(1.5rem,2.8cqw,2.2rem)] text-(--accent) tabular-nums">{time}</span>
                          <span className="font-display text-[clamp(1.3rem,2.4cqw,1.9rem)] leading-tight">{rest.join(" · ")}</span>
                        </li>
                      );
                    })}
                  </ul>
                ))}
              </Tabs>
              {b.text && <p className="mt-6 text-sm text-(--ink)/55 @4xl:pl-[13.5rem]">{b.text}</p>}
            </div>
          </section>
        );
      case "facts":
        return (
          <section key={k} className={wrap}>
            <dl className="grid border-2 border-(--ink) @3xl:grid-cols-3">
              {(b.items ?? []).map((f, i) => (
                <div key={f.title} {...rv("up", i * 80)} className="border-b-2 border-(--ink) p-7 last:border-b-0 @3xl:border-r-2 @3xl:border-b-0 @3xl:p-10 @3xl:last:border-r-0">
                  <dd className="font-display text-[clamp(2.8rem,6.4cqw,5.2rem)] leading-[0.9] tracking-[-0.03em]">{f.value}</dd>
                  <dt className="mt-4 text-[14px] font-semibold tracking-[0.12em] text-(--ink)/60 uppercase">{f.title}</dt>
                </div>
              ))}
            </dl>
          </section>
        );
      case "faq":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, "Questions")}
              <div className="mt-10 border-t-2 border-(--ink) @4xl:mt-14 @4xl:ml-[13.5rem]">
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)} className="md-faq border-b-2 border-(--ink)">
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 font-display text-[clamp(1.3rem,2.6cqw,1.9rem)] leading-tight">
                      {q.title}
                      <span className="md-faq-mark" aria-hidden />
                    </summary>
                    <p className="max-w-3xl pb-7 text-[17px] leading-relaxed text-(--ink)/70">{q.text}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, "L'équipe")}
              <div className="mt-10 grid gap-5 @xl:grid-cols-2 @4xl:mt-14 @4xl:grid-cols-(--cols)" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((m, i) => (
                  <article key={m.title} {...rv("up", i * 80)} className={`rounded-[22px] bg-(--ink)/[0.05] p-7 ${i % 2 ? "@4xl:translate-y-10" : ""}`}>
                    <span className="grid h-20 w-20 place-items-center rounded-[18px] bg-(--accent) font-display text-[1.7rem] text-(--on-accent)">
                      {m.title.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                    <h3 className="mt-6 font-display text-[1.6rem] leading-tight">{m.title}</h3>
                    {m.value && <p className="mt-1 text-[13px] font-semibold tracking-[0.14em] text-(--accent) uppercase">{m.value}</p>}
                    {m.text && <p className="mt-3 text-[15px] leading-relaxed text-(--ink)/65">{m.text}</p>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      case "zone":
        return (
          <section key={k} className="overflow-hidden border-y-2 border-(--ink) py-16 @3xl:py-20">
            <div className={wrap}>{head(b, "Secteur")}</div>
            <Marquee items={points(b.items)} separator={<Spark className="mx-6 text-(--accent)" />} duration={32} className="mt-10" itemClass="font-display text-[clamp(2.4rem,6cqw,5rem)] leading-none" />
            {b.text && <p className={`${wrap} mt-10 max-w-3xl text-[17px] leading-relaxed text-(--ink)/70`}>{b.text}</p>}
          </section>
        );
      case "gallery": {
        const spans = ["@3xl:col-span-7 @3xl:aspect-[4/3]", "@3xl:col-span-5 @3xl:mt-24 @3xl:aspect-[4/5]", "@3xl:col-span-4 @3xl:aspect-square", "@3xl:col-span-8 @3xl:-mt-16 @3xl:aspect-[16/10]", "@3xl:col-span-6 @3xl:col-start-4 @3xl:aspect-[4/3]"];
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              {head(b, "En images")}
              <div className="mt-10 grid grid-cols-2 gap-4 @3xl:mt-16 @3xl:grid-cols-12 @3xl:gap-6">
                {ctx.photos.slice(1, 6).map((_, i) => (
                  <figure key={i} {...rv("clip", i * 60)} className={`${i === 0 ? "col-span-2" : ""} ${spans[i] ?? ""}`}>
                    <div className="h-full overflow-hidden rounded-[18px]">
                      <Pic ctx={ctx} i={i + 1} sizes="(min-width: 768px) 55vw, 100vw" className="st-px aspect-[4/3] h-full w-full @3xl:aspect-auto" />
                    </div>
                    {b.items?.[i]?.title && <figcaption className="mt-2.5 flex gap-2 text-[13px] font-medium"><span className="text-(--accent) tabular-nums">{num(i + 1)}</span>{b.items[i].title}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="scroll-mt-6 bg-(--ink) py-20 text-white @3xl:py-28">
            <div className={wrap}>
              <p {...rv("up")} className="flex items-baseline gap-3 text-[13px] font-semibold tracking-[0.2em] text-white/55 uppercase">
                <span className="font-display text-[1.6rem] tracking-normal text-(--accent) tabular-nums">{num(++n)}</span>
                {b.kicker ?? c.businessName}
              </p>
              <h2 {...rv("up", 80)} className="mt-5 font-display text-[clamp(3rem,10cqw,9rem)] leading-[0.88] tracking-[-0.03em]">{b.title ?? ctx.cta}</h2>
              <div className="mt-12 grid gap-10 @4xl:grid-cols-[0.8fr_1fr] @4xl:gap-16">
                <div>
                  {b.text && <p {...rv("up", 120)} className="max-w-md text-[18px] leading-relaxed text-white/70">{b.text}</p>}
                  {phone && (
                    <a {...rv("up", 180)} href={telHref(phone)} className="mt-8 flex w-fit items-center gap-4 rounded-full border-2 border-white/25 py-2 pr-7 pl-2 font-display text-[1.6rem] transition-colors hover:border-(--accent)">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-(--accent) text-(--on-accent)"><IconPhone className="h-5 w-5" /></span>
                      {phone}
                    </a>
                  )}
                </div>
                <div {...rv("up", 100)} className="rounded-[26px] bg-(--paper) p-6 text-(--ink) @3xl:p-10">
                  <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="bg-(--paper) text-(--ink)">
      <header className="relative overflow-hidden">
        <nav className={`${wrap} flex items-center justify-between gap-4 py-5`}>
          <span className="font-display text-[1.5rem] leading-none tracking-tight">{c.businessName}</span>
          <div className="hidden items-center gap-1 rounded-full border-2 border-(--ink) p-1 text-[13px] font-semibold @4xl:flex">
            <a href="#offre" className="rounded-full px-4 py-1.5 transition-colors hover:bg-(--ink) hover:text-(--paper)">{ctx.offerTitle}</a>
            <a href="#infos" className="rounded-full px-4 py-1.5 transition-colors hover:bg-(--ink) hover:text-(--paper)">Infos pratiques</a>
            {phone && <a href={telHref(phone)} className="rounded-full px-4 py-1.5 tabular-nums transition-colors hover:bg-(--ink) hover:text-(--paper)">{phone}</a>}
          </div>
          <a href="#reserver" className="md-btn md-btn-accent !px-5 !py-2.5 text-[13px]">{ctx.cta}</a>
        </nav>
        <div className={`${wrap} grid gap-10 pt-4 pb-12 @4xl:grid-cols-[1.12fr_0.88fr] @4xl:gap-12 @4xl:pt-8 @4xl:pb-16`}>
          <div className="flex flex-col justify-end">
            <p className="md-fade flex items-center gap-3 text-[13px] font-semibold tracking-[0.2em] text-(--ink)/55 uppercase">
              <span className="h-[2px] w-10 bg-(--accent)" />
              {c.activity}{c.contact.city && ` — ${c.contact.city}`}
            </p>
            <h1 className="mt-6 font-display leading-[0.9] tracking-[-0.03em]" style={{ fontSize: titleSize }} data-model-title>{c.title}</h1>
            <div className="md-fade mt-9 grid items-end gap-6 border-t-2 border-(--ink) pt-6 @3xl:grid-cols-[1fr_auto]" style={{ animationDelay: "300ms" }}>
              {ctx.tagline && <p className="max-w-md text-[clamp(1.05rem,1.7cqw,1.25rem)] leading-snug text-(--ink)/75">{ctx.tagline}</p>}
              <div className="flex flex-wrap gap-3">
                <a href="#reserver" className="md-btn md-btn-ink">{ctx.cta}<IconArrow /></a>
                <a href="#offre" className="md-btn md-btn-line">{ctx.ctaMore}</a>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="md-reveal overflow-hidden rounded-t-[999px] rounded-b-[22px]">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 900px) 80vw, 180vw" className="st-kenburns aspect-[4/5] w-full @4xl:aspect-[5/6]" />
            </div>
            <div className="absolute bottom-8 -left-8 hidden w-[36%] overflow-hidden rounded-[18px] border-[6px] border-(--paper) @3xl:block @4xl:-left-12">
              <Pic ctx={ctx} i={1} sizes="18vw" className="aspect-square w-full" />
            </div>
            <span className="md-spin absolute top-3 right-1 grid h-24 w-24 place-items-center rounded-full bg-(--accent) text-(--on-accent) @3xl:h-28 @3xl:w-28" aria-hidden>
              <svg viewBox="0 0 100 100" className="h-full w-full fill-current">
                <path id="md-ring-hero" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" fill="none" />
                <text className="text-[10.5px] font-semibold tracking-[0.2em] uppercase"><textPath href="#md-ring-hero">{`${c.activity} · ${c.contact.city || c.businessName} · `}</textPath></text>
              </svg>
            </span>
          </div>
        </div>
        <Marquee items={c.services.map((s) => s.name)} separator={<Spark className="mx-5 text-(--accent)" />} duration={46} className="border-y-2 border-(--ink) py-3.5" itemClass="font-display text-[clamp(1.3rem,2.6cqw,2rem)]" />
      </header>

      <section className="py-20 @3xl:py-28">
        <div className={`${wrap} grid gap-6 @4xl:grid-cols-[11rem_1fr] @4xl:gap-10`}>
          <p className="flex items-baseline gap-3 text-[13px] font-semibold tracking-[0.2em] text-(--ink)/55 uppercase">
            <span className="font-display text-[1.6rem] tracking-normal text-(--accent) tabular-nums">{num(1)}</span>
            La maison
          </p>
          <ScrubText text={c.intro} className="max-w-4xl space-y-6 font-display text-[clamp(1.5rem,3.2cqw,2.6rem)] leading-[1.22]" />
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="scroll-mt-6 py-20 @3xl:py-24">
        <div className={`${wrap} grid gap-10 @3xl:grid-cols-3 @3xl:gap-8`}>
          <div className="border-t-2 border-(--ink) pt-5">
            <h2 className="font-display text-[1.9rem]">Horaires</h2>
            <HoursList c={c} className="mt-4 text-[15px]" rowClass="border-b border-(--ink)/10" />
            {!c.hoursConfirmed && !c.fictitious && <p className="mt-3 text-xs text-(--ink)/50">Horaires indicatifs, à confirmer par téléphone.</p>}
          </div>
          <div className="border-t-2 border-(--ink) pt-5">
            <h2 className="font-display text-[1.9rem]">Adresse</h2>
            <address className="mt-4 text-[17px] leading-relaxed not-italic text-(--ink)/75">{c.contact.address}<br />{c.contact.postalCode} {c.contact.city}</address>
            <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="md-btn md-btn-line mt-6">Itinéraire<IconArrow /></a>
          </div>
          <div className="border-t-2 border-(--ink) pt-5">
            <h2 className="font-display text-[1.9rem]">Contact</h2>
            <ul className="mt-4 space-y-1.5 text-[17px] text-(--ink)/75">
              {phone && <li><a href={telHref(phone)} className="tabular-nums">{phone}</a></li>}
              {c.contact.email && <li><a href={`mailto:${c.contact.email}`} className="break-all">{c.contact.email}</a></li>}
            </ul>
            <a href="#reserver" className="md-btn md-btn-accent mt-6">{ctx.cta}<IconArrow /></a>
          </div>
        </div>
      </section>

      <footer className="overflow-hidden border-t-2 border-(--ink) pt-8 pb-6">
        <div className={wrap}>
          <p className="font-display text-[clamp(3rem,13cqw,12rem)] leading-[0.85] tracking-[-0.04em] whitespace-nowrap text-(--accent)">{c.businessName}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-(--ink)/55">
            <span>{c.activity}{c.contact.city && ` · ${c.contact.city}`}</span>
            <FictitiousNote c={c} />
          </div>
        </div>
      </footer>
    </div>
  );
}
