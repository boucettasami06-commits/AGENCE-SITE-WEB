import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";
import { Booking } from "./Booking";
import { fullAddress, hoursSummary, IconArrow, IconCheck, IconClock, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "./shared";

const wrap = "mx-auto w-full max-w-[76rem] px-6 @3xl:px-12";

function Head({ kicker, title, center = false, light = false }: { kicker?: string; title?: string; center?: boolean; light?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      {kicker && (
        <p {...rv("up")} className={`text-[12px] font-semibold tracking-[0.22em] uppercase ${light ? "text-white/60" : "text-(--accent)"}`}>
          {kicker}
        </p>
      )}
      {title && (
        <h2 {...rv("up", 70)} className="mt-3 font-display text-[clamp(2.1rem,4.6cqw,3.6rem)] leading-[1.04] tracking-tight">
          {title}
        </h2>
      )}
    </div>
  );
}

/** Signature : sobre, haut de gamme, rapide. De grandes photos, une typographie soignée, l'action principale visible dès l'ouverture. */
export function Signature({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const hours = hoursSummary(c).filter((h) => h.hours !== "Fermé")[0];
  const phone = c.contact.phone.trim();

  const block = (b: SiteBlock, k: number): ReactNode => {
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className="scroll-mt-16 py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} center />
              <div className="mt-12 grid gap-x-16 gap-y-12 @3xl:mt-16 @3xl:grid-cols-2">
                {ctx.groups.map((g, gi) => (
                  <div key={g.name || gi} {...rv("up", gi * 60)}>
                    {g.name && <h3 className="border-b border-(--ink)/15 pb-3 font-display text-[1.6rem] leading-tight">{g.name}</h3>}
                    <ul>
                      {g.items.map((s) => (
                        <li key={s.id} className="border-b border-(--ink)/10 py-4">
                          <div className="flex items-baseline gap-3">
                            <span className="text-[17px] font-medium">{s.name}</span>
                            <span className="mb-1 flex-1 border-b border-dotted border-(--ink)/25" />
                            {s.price && <span className="font-display text-[17px] max-w-[38cqw] text-right text-(--accent) tabular-nums">{s.price}</span>}
                          </div>
                          {s.description && <p className="mt-1 text-[15px] text-(--ink)/60">{s.description}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {b.text && <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-(--ink)/55">{b.text}</p>}
              <div className="mt-10 text-center">
                <a href="#reserver" className="md-btn md-btn-accent">{ctx.cta}<IconArrow /></a>
              </div>
            </div>
          </section>
        );
      case "feature":
        return (
          <section key={k} className="bg-white/55 py-20 @3xl:py-28">
            <div className={`${wrap} grid items-center gap-10 @3xl:grid-cols-2 @3xl:gap-16`}>
              <div {...rv("clip")} className={`overflow-hidden rounded-[6px] ${k % 2 ? "@3xl:order-2" : ""}`}>
                <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 90vw, 180vw" className="st-px aspect-[4/5] w-full @3xl:aspect-[5/6]" />
              </div>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="mt-6 text-[17px] leading-[1.75] text-(--ink)/75">{b.text}</p>}
                {points(b.items).length > 0 && (
                  <ul {...rv("up", 180)} className="mt-7 space-y-3">
                    {points(b.items).map((p) => (
                      <li key={p} className="flex items-start gap-3 text-[16px]">
                        <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-(--accent) text-(--on-accent)"><IconCheck className="h-3 w-3" /></span>
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <a {...rv("up", 240)} href="#reserver" className="md-link mt-9">{ctx.cta}<IconArrow /></a>
              </div>
            </div>
          </section>
        );
      case "plans":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              <div className="mt-12 grid gap-5 @3xl:mt-16 @3xl:grid-cols-(--cols)" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((p, i) => {
                  const main = (b.items?.length ?? 0) === 3 && i === 1;
                  return (
                    <article key={p.title} {...rv("up", i * 80)} className={`flex flex-col rounded-[8px] border p-7 @3xl:p-8 ${main ? "border-(--ink) bg-(--ink) text-white" : "border-(--ink)/15 bg-white/60"}`}>
                      <h3 className="text-[13px] font-semibold tracking-[0.18em] uppercase opacity-70">{p.title}</h3>
                      <p className="mt-4 font-display text-[2.6rem] leading-none tracking-tight">{p.value}</p>
                      {p.text && <p className="mt-4 text-[15px] leading-relaxed opacity-75">{p.text}</p>}
                      {p.points && p.points.length > 0 && (
                        <ul className={`mt-6 space-y-2.5 border-t pt-6 text-[15px] ${main ? "border-white/15" : "border-(--ink)/10"}`}>
                          {p.points.map((x) => (
                            <li key={x} className="flex items-start gap-2.5"><IconCheck className={`mt-1 h-3.5 w-3.5 shrink-0 ${main ? "text-white/70" : "text-(--accent)"}`} />{x}</li>
                          ))}
                        </ul>
                      )}
                      <a href="#reserver" className={`md-link mt-auto pt-7 ${main ? "text-white" : ""}`}>{ctx.cta}<IconArrow /></a>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        );
      case "steps":
        return (
          <section key={k} className="border-y border-(--ink)/10 py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              <ol className="mt-12 grid gap-10 @3xl:mt-16 @3xl:grid-cols-(--cols) @3xl:gap-8" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((s, i) => (
                  <li key={s.title} {...rv("up", i * 90)} className="border-t border-(--ink) pt-5">
                    <span className="font-display text-[15px] text-(--accent) tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-3 font-display text-[1.5rem] leading-tight">{s.title}</h3>
                    {s.text && <p className="mt-3 text-[15px] leading-relaxed text-(--ink)/65">{s.text}</p>}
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
              <Head kicker={b.kicker} title={b.title} center />
              <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[8px] border border-(--ink)/15 bg-(--ink)/15 @xl:grid-cols-2 @3xl:grid-cols-4 @5xl:grid-cols-(--cols)" style={{ "--cols": `repeat(${b.items?.length ?? 7}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((d, i) => (
                  <div key={d.title} {...rv("up", i * 40)} className="bg-(--paper) p-5">
                    <h3 className="text-[12px] font-semibold tracking-[0.18em] text-(--accent) uppercase">{d.title}</h3>
                    <ul className="mt-4 space-y-3 text-[14px]">
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        return (
                          <li key={x}>
                            <span className="block font-display text-[15px] tabular-nums">{time}</span>
                            <span className="text-(--ink)/65">{rest.join(" · ")}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              {b.text && <p className="mt-6 text-center text-sm text-(--ink)/55">{b.text}</p>}
            </div>
          </section>
        );
      case "facts":
        return (
          <section key={k} className="border-y border-(--ink)/10 bg-white/55">
            <dl className={`${wrap} grid divide-y divide-(--ink)/10 @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0`}>
              {(b.items ?? []).map((f, i) => (
                <div key={f.title} {...rv("up", i * 80)} className="py-9 text-center @3xl:py-14">
                  <dd className="font-display text-[clamp(2.4rem,5cqw,3.6rem)] leading-none tracking-tight">{f.value}</dd>
                  <dt className="mt-3 text-[13px] tracking-[0.14em] text-(--ink)/60 uppercase">{f.title}</dt>
                </div>
              ))}
            </dl>
          </section>
        );
      case "faq":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={`${wrap} grid gap-10 @3xl:grid-cols-[1fr_1.6fr] @3xl:gap-16`}>
              <Head kicker={b.kicker} title={b.title} />
              <div className="border-t border-(--ink)/15">
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)} className="md-faq border-b border-(--ink)/15">
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-[17px] font-medium">
                      {q.title}
                      <span className="md-faq-mark" aria-hidden />
                    </summary>
                    <p className="pb-6 text-[16px] leading-relaxed text-(--ink)/70">{q.text}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team":
        return (
          <section key={k} className="bg-white/55 py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              <div className="mt-12 grid gap-5 @xl:grid-cols-2 @3xl:grid-cols-(--cols)" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((m, i) => (
                  <article key={m.title} {...rv("up", i * 70)} className="rounded-[8px] border border-(--ink)/12 bg-(--paper) p-7 text-center">
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-(--accent)/12 font-display text-xl text-(--accent)">
                      {m.title.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                    <h3 className="mt-5 font-display text-[1.35rem] leading-tight">{m.title}</h3>
                    {m.value && <p className="mt-1 text-[13px] tracking-[0.12em] text-(--accent) uppercase">{m.value}</p>}
                    {m.text && <p className="mt-3 text-[15px] leading-relaxed text-(--ink)/65">{m.text}</p>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      case "zone":
        return (
          <section key={k} className="border-y border-(--ink)/10 py-16 @3xl:py-24">
            <div className={`${wrap} grid items-center gap-8 @3xl:grid-cols-2 @3xl:gap-16`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p className="mt-5 text-[16px] leading-relaxed text-(--ink)/70">{b.text}</p>}
              </div>
              <ul className="flex flex-wrap gap-2.5">
                {points(b.items).map((p, i) => (
                  <li key={p} {...rv("up", i * 40)} className="flex items-center gap-2 rounded-full border border-(--ink)/15 bg-white/60 px-4 py-2 text-[15px]"><IconPin className="h-3.5 w-3.5 text-(--accent)" />{p}</li>
                ))}
              </ul>
            </div>
          </section>
        );
      case "gallery": {
        const shots = ctx.photos.slice(1, 6);
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              <div className="mt-12 grid grid-cols-2 gap-3 @3xl:grid-cols-4 @3xl:gap-4">
                {shots.map((_, i) => (
                  <figure key={i} {...rv("scale", i * 60)} className={`group relative overflow-hidden rounded-[6px] ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                    <Pic ctx={ctx} i={i + 1} sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} className={`w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04] ${i === 0 ? "aspect-square h-full" : "aspect-square"}`} />
                    {b.items?.[i]?.title && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-4 pt-10 text-[13px] font-medium text-white">{b.items[i].title}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="scroll-mt-10 bg-(--ink) py-20 text-white @3xl:py-28">
            <div className={`${wrap} grid gap-10 @3xl:grid-cols-[1fr_1.1fr] @3xl:gap-16`}>
              <div>
                <Head kicker={b.kicker ?? c.businessName} title={b.title ?? ctx.cta} light />
                {b.text && <p {...rv("up", 120)} className="mt-6 max-w-md text-[17px] leading-relaxed text-white/70">{b.text}</p>}
                {phone && (
                  <a {...rv("up", 180)} href={telHref(phone)} className="mt-9 inline-flex items-center gap-3 font-display text-[1.7rem] tracking-tight">
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25"><IconPhone /></span>
                    {phone}
                  </a>
                )}
                {hours && <p className="mt-5 flex items-center gap-2 text-sm text-white/55"><IconClock />{hours.days} · {hours.hours}</p>}
              </div>
              <div {...rv("up", 100)} className="rounded-[10px] bg-(--paper) p-6 text-(--ink) @3xl:p-9">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="bg-(--paper) text-(--ink)">
      <header data-sc="out" className="relative isolate flex min-h-[min(var(--vh,100svh),64rem)] flex-col overflow-hidden bg-(--ink) text-white">
        <Pic ctx={ctx} i={0} eager sizes="(max-width: 767px) 250vw, 110vw" className="st-kenburns absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.6)_0%,rgba(0,0,0,.14)_28%,rgba(0,0,0,.36)_55%,rgba(0,0,0,.86)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.46)_0%,rgba(0,0,0,.18)_42%,transparent_72%)]" />
        <nav className="flex items-center justify-between gap-4 px-6 py-5 @3xl:px-12 @3xl:py-7">
          <span className="font-display text-[1.35rem] leading-none tracking-tight @3xl:text-[1.6rem]">{c.businessName}</span>
          <div className="hidden items-center gap-9 text-[14px] font-medium @4xl:flex">
            <a href="#offre" className="md-nav">{ctx.offerTitle}</a>
            <a href="#infos" className="md-nav">Infos pratiques</a>
            {phone && <a href={telHref(phone)} className="md-nav tabular-nums">{phone}</a>}
          </div>
          <a href="#reserver" className="md-btn md-btn-light !px-5 !py-2.5 text-[13px]">{ctx.cta}</a>
        </nav>
        <div className="st-out mt-auto px-6 pb-9 @3xl:px-12 @3xl:pb-14">
          <p className="md-fade text-[12px] font-semibold tracking-[0.24em] text-white/75 uppercase">{c.activity}{c.contact.city && ` · ${c.contact.city}`}</p>
          <h1 className="mt-4 max-w-[15ch] font-display text-[clamp(2.7rem,7.4cqw,6.4rem)] leading-[0.98] tracking-tight" data-model-title>{c.title}</h1>
          {ctx.tagline && <p className="md-fade mt-5 max-w-xl text-[clamp(1.05rem,1.7cqw,1.3rem)] leading-snug text-white/85" style={{ animationDelay: "250ms" }}>{ctx.tagline}</p>}
          <div className="md-fade mt-8 flex flex-wrap gap-3" style={{ animationDelay: "400ms" }}>
            <a href="#reserver" className="md-btn md-btn-accent">{ctx.cta}<IconArrow /></a>
            <a href="#offre" className="md-btn md-btn-ghost">{ctx.ctaMore}</a>
          </div>
        </div>
        <dl className="grid border-t border-white/15 bg-black/25 text-[14px] backdrop-blur-sm @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-white/15">
          {hours && (
            <div className="flex items-center gap-3 px-6 py-3.5 @3xl:px-12 @3xl:py-5"><IconClock className="h-4 w-4 shrink-0 text-white/60" /><dt className="sr-only">Horaires</dt><dd>{hours.days} · {hours.hours}</dd></div>
          )}
          {fullAddress(c) && (
            <div className="hidden items-center gap-3 px-6 py-3.5 @3xl:flex @3xl:px-10 @3xl:py-5"><IconPin className="h-4 w-4 shrink-0 text-white/60" /><dt className="sr-only">Adresse</dt><dd className="truncate">{fullAddress(c)}</dd></div>
          )}
          {phone && (
            <div className="hidden items-center gap-3 px-6 py-3.5 @3xl:flex @3xl:px-10 @3xl:py-5"><IconPhone className="h-4 w-4 shrink-0 text-white/60" /><dt className="sr-only">Téléphone</dt><dd><a href={telHref(phone)} className="tabular-nums">{phone}</a></dd></div>
          )}
        </dl>
      </header>

      <section className="py-20 @3xl:py-28">
        <div className={`${wrap} grid gap-10 @3xl:grid-cols-[1.15fr_0.85fr] @3xl:gap-20`}>
          <div>
            <p {...rv("up")} className="text-[12px] font-semibold tracking-[0.22em] text-(--accent) uppercase">{c.businessName}</p>
            <div {...rv("up", 80)} className="mt-5 space-y-6 [&>p]:text-[17px] [&>p]:leading-[1.8] [&>p]:text-(--ink)/75 [&>p:first-child]:font-display [&>p:first-child]:text-[clamp(1.5rem,2.7cqw,2.1rem)] [&>p:first-child]:leading-[1.3] [&>p:first-child]:text-(--ink)">
              <Paragraphs text={c.intro} />
            </div>
          </div>
          <div {...rv("clip", 120)} className="overflow-hidden rounded-[6px] @3xl:mt-10">
            <Pic ctx={ctx} i={2} sizes="(min-width: 768px) 75vw, 130vw" className="st-px aspect-[4/3] w-full @3xl:aspect-[4/5]" />
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="scroll-mt-10 py-20 @3xl:py-24">
        <div className={`${wrap} grid gap-12 @3xl:grid-cols-3`}>
          <div>
            <h2 className="font-display text-[1.7rem]">Horaires</h2>
            <HoursList c={c} className="mt-5 text-[15px]" rowClass="border-b border-(--ink)/10" />
            {!c.hoursConfirmed && !c.fictitious && <p className="mt-3 text-xs text-(--ink)/50">Horaires indicatifs, à confirmer par téléphone.</p>}
          </div>
          <div>
            <h2 className="font-display text-[1.7rem]">Accès</h2>
            <address className="mt-5 text-[16px] leading-relaxed not-italic text-(--ink)/75">{c.contact.address}<br />{c.contact.postalCode} {c.contact.city}</address>
            <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="md-link mt-5">Voir l&apos;itinéraire<IconArrow /></a>
          </div>
          <div>
            <h2 className="font-display text-[1.7rem]">Contact</h2>
            <ul className="mt-5 space-y-2 text-[16px] text-(--ink)/75">
              {phone && <li><a href={telHref(phone)} className="tabular-nums">{phone}</a></li>}
              {c.contact.email && <li><a href={`mailto:${c.contact.email}`} className="break-all">{c.contact.email}</a></li>}
            </ul>
            <a href="#reserver" className="md-btn md-btn-accent mt-6">{ctx.cta}<IconArrow /></a>
          </div>
        </div>
      </section>

      <footer className="border-t border-(--ink)/10 py-8">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 text-sm text-(--ink)/55`}>
          <span><span className="font-display text-base text-(--ink)">{c.businessName}</span> · {c.activity}{c.contact.city && ` · ${c.contact.city}`}</span>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </div>
  );
}
