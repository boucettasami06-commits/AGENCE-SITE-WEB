import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Marquee, Paragraphs, rv } from "../templates/parts";
import { Booking } from "../models/Booking";
import { hoursSummary, IconArrow, IconCheck, IconClock, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";

const wrap = "mx-auto w-full max-w-[80rem] px-5 @3xl:px-10";

/** Aplats de l'affiche : chaque section prend une couleur de fond différente de la précédente. */
type Tone = "cream" | "ink" | "accent" | "sun" | "deep";
const TONES: Record<SiteBlock["type"], [Tone, Tone]> = {
  offer: ["sun", "cream"],
  feature: ["cream", "deep"],
  plans: ["ink", "deep"],
  steps: ["accent", "cream"],
  planning: ["deep", "ink"],
  facts: ["accent", "sun"],
  faq: ["cream", "sun"],
  team: ["sun", "cream"],
  zone: ["deep", "ink"],
  gallery: ["ink", "deep"],
  booking: ["accent", "sun"],
};
const EDGES = ["wave", "zig", "slant", "wave", "zig", "slant-r"] as const;

const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "l", "d"]);
/** Initiales du commerce pour le logo, sans les petits mots (« Chez Marguerite & Fils » → MF). */
const monogram = (name: string) => {
  const words = name
    .replace(/[’']/g, " ")
    .split(/[\s\-–—·]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((w) => w && !SKIP.has(w.toLowerCase()));
  return (words.slice(0, 2).map((w) => w[0]).join("") || name.trim().slice(0, 1)).toUpperCase();
};
/** Ponctuation française : pas de retour à la ligne avant « : ; ? ! ». */
const fr = (t: string) => t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
const initials = (name: string) => name.split(/[\s\-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

function Head({ kicker, title, className = "" }: { kicker?: string; title?: string; className?: string }) {
  if (!kicker && !title) return null;
  return (
    <div className={className}>
      {kicker && <p {...rv("up")} className="af-kicker">{kicker}</p>}
      {title && <h2 {...rv("up", 60)} className="af-h2">{fr(title)}</h2>}
    </div>
  );
}

const Star = () => <span className="af-sep" aria-hidden />;

/** Affiche : un site comme une affiche sérigraphiée. Aplats vifs, titres géants, formes découpées, étiquettes et pastilles inclinées. */
export function Affiche({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email?.trim() ?? "";
  const city = c.contact.city?.trim() ?? "";
  const hours = hoursSummary(c).filter((h) => h.hours !== "Fermé")[0];
  const mono = monogram(c.businessName);
  const hasPlace = Boolean(c.contact.address?.trim() || city);

  // Pastille de l'ouverture : la première prestation dont le prix est un chiffre court.
  const priced = c.services.filter((s) => /\d/.test(s.price) && s.price.trim().length <= 9);
  const pick = priced.find((s) => s.name.length <= 22) ?? priced[0];
  const len = c.title.length;
  const h1Size = len <= 24 ? "clamp(3.6rem, 11.2cqw, 10.5rem)" : len <= 36 ? "clamp(3.25rem, 9.4cqw, 8.6rem)" : len <= 50 ? "clamp(2.95rem, 7.8cqw, 7.2rem)" : "clamp(2.5rem, 6.4cqw, 5.8rem)";
  const band = [c.activity, city, ...ctx.groups.map((g) => g.name), c.businessName].filter(Boolean);

  const tones: Tone[] = [];
  let last: Tone = "cream";
  for (const b of ctx.blocks) {
    last = TONES[b.type].find((t) => t !== last) ?? "cream";
    tones.push(last);
  }
  const infoTone: Tone = last === "ink" ? "cream" : "ink";
  const sec = (k: number, extra = "") => `af-sec af-t-${tones[k]} af-edge-${EDGES[k % EDGES.length]} ${extra}`;

  const block = (b: SiteBlock, k: number): ReactNode => {
    const items = b.items ?? [];
    switch (b.type) {
      case "offer": {
        const multi = ctx.groups.length > 1;
        // Deux colonnes équilibrées : on remplit la première jusqu'à la moitié des lignes.
        const weight = (g: (typeof ctx.groups)[number]) => g.items.length + (g.name ? 0.9 : 0);
        const half = ctx.groups.reduce((n, g) => n + weight(g), 0) / 2;
        const cols: (typeof ctx.groups)[] = [[], []];
        let filled = 0;
        for (const g of ctx.groups) {
          if (!cols[1].length && (filled === 0 || filled + weight(g) / 2 <= half)) {
            cols[0].push(g);
            filled += weight(g);
          } else cols[1].push(g);
        }
        if (!cols[1].length) cols.pop();
        return (
          <section key={k} id="offre" className={sec(k, "scroll-mt-8 py-20 @3xl:py-28")}>
            <div className={wrap}>
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} />
                <a {...rv("up", 120)} href="#reserver" className="af-btn af-btn-main">{ctx.cta}<IconArrow /></a>
              </div>
              <div className={`mt-12 @3xl:mt-16 ${multi ? "af-offer-cols" : ""}`}>
                {cols.map((col, ci) => (
                  <div key={ci} className="af-offer-col">
                    {col.map((g, gi) => (
                      <div key={g.name || gi} className="af-group">
                        {g.name && <h3 className="af-tag">{g.name}</h3>}
                        <ul className={multi ? "" : "af-offer-single"}>
                          {g.items.map((s) => (
                            <li key={s.id} {...rv("up")} className="af-ticket">
                              <div className="af-ticket-body">
                                <p className="af-ticket-name">{s.name}</p>
                                {s.description && <p className="af-ticket-desc">{s.description}</p>}
                              </div>
                              {s.price && (
                                <p className="af-ticket-price" data-long={s.price.trim().length > 6 || undefined}>
                                  <span>{s.price}</span>
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              {b.text && <p className="af-note mt-8 @3xl:mt-10">{b.text}</p>}
            </div>
          </section>
        );
      }
      case "feature": {
        const pts = points(b.items);
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={`${wrap} grid items-center gap-16 @4xl:grid-cols-2 @4xl:gap-20`}>
              <div {...rv("up")} className={`af-feature-art ${k % 2 ? "@4xl:order-2" : ""}`}>
                <span className="af-slab" aria-hidden />
                <div className="af-photo af-feature-photo">
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 900px) 42vw, 90vw" className="h-full w-full" />
                </div>
                <a href="#reserver" className="af-roundel">
                  <span>{ctx.cta}</span>
                  <IconArrow className="h-5 w-5" />
                </a>
              </div>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="af-lead mt-6">{b.text}</p>}
                {pts.length > 0 && (
                  <ul {...rv("up", 180)} className="mt-8 flex flex-wrap gap-x-3 gap-y-3.5">
                    {pts.map((p, i) => (
                      <li key={p} className={`af-pill af-pill-${i % 3}`}><IconCheck className="h-4 w-4 shrink-0" />{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        );
      }
      case "plans":
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              <ul className="af-plans mt-12 @3xl:mt-16" data-cols={Math.min(4, items.length || 1)} style={{ "--cols": Math.min(4, items.length || 1) } as CSSProperties}>
                {items.map((p, i) => (
                  <li key={p.title} {...rv("up", i * 80)} className={`af-coupon-wrap af-tilt-${i % 4}`}>
                    <div className="af-coupon-shade">
                      <article className={`af-coupon af-fill-${i % 4}`}>
                        <h3 className="af-coupon-title">{p.title}</h3>
                        {p.value && <p className="af-coupon-price">{p.value}</p>}
                        {p.text && <p className="af-coupon-text">{p.text}</p>}
                        {p.points && p.points.length > 0 && (
                          <ul className="af-coupon-points">
                            {p.points.map((x) => (
                              <li key={x}><IconCheck className="mt-[0.2rem] h-4 w-4 shrink-0" />{x}</li>
                            ))}
                          </ul>
                        )}
                        <a href="#reserver" className="af-coupon-cta"><span>{ctx.cta}</span><IconArrow /></a>
                      </article>
                    </div>
                  </li>
                ))}
              </ul>
              {b.text && <p className="af-note mt-10">{b.text}</p>}
            </div>
          </section>
        );
      case "steps":
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              {b.text && <p className="af-lead mt-6">{b.text}</p>}
              <ol className="af-steps mt-12 @3xl:mt-16" style={{ "--cols": Math.min(4, items.length || 1) } as CSSProperties}>
                {items.map((s, i) => (
                  <li key={s.title} {...rv("up", i * 90)} className="af-step">
                    <span className="af-step-num" aria-hidden>{i + 1}</span>
                    <div className="af-step-body">
                      <h3 className="af-h3">{s.title}</h3>
                      {s.text && <p className="af-step-text">{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      case "planning":
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              <ul className="af-week mt-14 @3xl:mt-20" style={{ "--cols": Math.min(7, items.length || 1) } as CSSProperties}>
                {items.map((d, i) => (
                  <li key={d.title} {...rv("up", i * 50)} className="af-day">
                    <h3 className="af-day-tab">{d.title}</h3>
                    <ul className="af-day-list">
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        return (
                          <li key={x}>
                            {rest.length > 0 ? (
                              <>
                                <span className="af-time">{time}</span>
                                <span>{rest.join(" · ")}</span>
                              </>
                            ) : (
                              <span>{x}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
              {b.text && <p className="af-note mt-10">{b.text}</p>}
            </div>
          </section>
        );
      case "facts":
        return (
          <section key={k} className={sec(k, "py-16 @3xl:py-24")}>
            <div className={wrap}>
              {b.title ? <Head kicker={b.kicker} title={b.title} className="mb-12" /> : <h2 className="sr-only">En chiffres</h2>}
              <dl className="af-facts">
                {items.map((f, i) => (
                  <div key={f.title} {...rv("scale", i * 90)} className={`af-fact af-fact-${i % 4}`}>
                    <span className="af-fact-shape" aria-hidden />
                    <dt className="af-fact-label">{f.title}</dt>
                    {f.value && <dd className="af-fact-value" data-long={f.value.length > 5 || undefined}>{f.value}</dd>}
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      case "faq":
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={`${wrap} grid gap-12 @4xl:grid-cols-[0.85fr_1.15fr] @4xl:gap-16`}>
              <div className="relative">
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p className="af-lead mt-6">{b.text}</p>}
                <span className="af-ask" aria-hidden><span>?</span></span>
              </div>
              <div className="space-y-5">
                {items.map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)} className="af-faq">
                    <summary>
                      <span>{fr(q.title)}</span>
                      <span className="af-faq-mark" aria-hidden />
                    </summary>
                    {q.text && <p>{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team":
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              {b.text && <p className="af-lead mt-6">{b.text}</p>}
              <ul className="af-team mt-14 @3xl:mt-16" data-cols={Math.min(4, items.length || 1)} style={{ "--cols": Math.min(4, items.length || 1) } as CSSProperties}>
                {items.map((m, i) => (
                  <li key={m.title} {...rv("up", i * 80)} className={`af-badge af-tilt-${i % 4}`}>
                    <div className={`af-badge-top af-fill-${[0, 3, 4][i % 3]}`}>
                      <span className="af-badge-mono" aria-hidden>{initials(m.title)}</span>
                      {m.value && <p className="af-badge-role">{m.value}</p>}
                    </div>
                    <div className="af-badge-body">
                      <h3 className="af-badge-name">{m.title}</h3>
                      {m.text && <p className="af-badge-text">{m.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      case "zone": {
        const places = points(b.items);
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={`${wrap} grid items-center gap-12 @4xl:grid-cols-[1fr_1.1fr] @4xl:gap-16`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="af-lead mt-6">{b.text}</p>}
              </div>
              {places.length > 0 && (
                <ul className="af-zone">
                  {places.map((p, i) => (
                    <li key={p} {...rv("up", i * 40)} className={`af-place af-place-${i % 4}`}><IconPin className="h-[1.1rem] w-[1.1rem] shrink-0" />{p}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const n = Math.max(1, Math.min(6, ctx.photos.length - 1));
        return (
          <section key={k} className={sec(k, "py-20 @3xl:py-28")}>
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} />
              {b.text && <p className="af-lead mt-6">{b.text}</p>}
              <div className="af-collage mt-14 @3xl:mt-20" data-n={n}>
                {Array.from({ length: n }, (_, i) => (
                  <figure key={i} {...rv("up", (i % 3) * 80)} className="af-shot">
                    <div className="af-shot-frame">
                      <Pic ctx={ctx} i={i + 1} sizes="(min-width: 900px) 40vw, 92vw" className="h-full w-full" />
                    </div>
                    {items[i]?.title && <figcaption className="af-cap">{items[i].title}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className={sec(k, "scroll-mt-8 py-20 @3xl:py-28")}>
            <div className={`${wrap} grid items-start gap-12 @4xl:grid-cols-[1fr_1.05fr] @4xl:gap-16`}>
              <div>
                <Head kicker={b.kicker ?? c.businessName} title={b.title ?? ctx.cta} />
                {b.text && <p {...rv("up", 120)} className="af-lead mt-6">{b.text}</p>}
                {phone && (
                  <a {...rv("up", 180)} href={telHref(phone)} className="af-call mt-9">
                    <span className="af-call-ico"><IconPhone className="h-5 w-5" /></span>
                    <span className="tabular-nums">{phone}</span>
                  </a>
                )}
                {hours && <p className="af-hint mt-6"><IconClock className="h-[1.1rem] w-[1.1rem] shrink-0" />{hours.days} · {hours.hours}</p>}
                <div className="af-book-art" aria-hidden>
                  <span className="af-book-star" />
                  <div className="af-photo af-book-photo">
                    <Pic ctx={ctx} i={3} alt="" sizes="20vw" className="h-full w-full" />
                  </div>
                </div>
              </div>
              <div {...rv("up", 100)} className="af-frame">
                <span className="af-frame-tab" aria-hidden>{mono}</span>
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-affiche">
      <header className="af-hero af-t-accent">
        <nav className={`${wrap} flex items-center justify-between gap-3 py-4 @3xl:py-6`}>
          <span className="flex min-w-0 items-center gap-2.5 @3xl:gap-3">
            <span className="af-logo" aria-hidden>{mono}</span>
            <span className="af-brand">{c.businessName}</span>
          </span>
          <div className="hidden items-center gap-8 @5xl:flex">
            <a href="#offre" className="af-nav">{ctx.offerTitle}</a>
            <a href="#infos" className="af-nav">Infos pratiques</a>
            {phone && <a href={telHref(phone)} className="af-nav tabular-nums">{phone}</a>}
          </div>
          <a href="#reserver" className="af-btn af-btn-main af-btn-nav">{ctx.cta}</a>
        </nav>

        <div className={`${wrap} af-hero-grid`}>
          <div className="af-hero-copy">
            <p className="af-kicker af-hero-kicker">{c.activity}{city && ` · ${city}`}</p>
            <h1 className="af-h1" style={{ fontSize: h1Size }} data-model-title>{fr(c.title)}</h1>
            {ctx.tagline && <p className="af-hero-tagline">{ctx.tagline}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#reserver" className="af-btn af-btn-main">{ctx.cta}<IconArrow /></a>
              <a href="#offre" className="af-more">{ctx.ctaMore}<IconArrow /></a>
            </div>
          </div>
          <div className="af-hero-art">
            <span className="af-hero-star" aria-hidden />
            <span className="af-hero-moon" aria-hidden />
            <div className="af-photo af-hero-photo">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 900px) 36vw, 88vw" className="h-full w-full" />
            </div>
            <a href="#offre" className="af-burst">
              <span className="af-burst-bg" aria-hidden />
              {pick ? (
                <span className="af-burst-in">
                  <span className="af-burst-name">{pick.name}</span>
                  <span className="af-burst-price">{pick.price}</span>
                </span>
              ) : (
                <span className="af-burst-in"><span className="af-burst-word">{ctx.ctaMore}</span></span>
              )}
            </a>
          </div>
        </div>
      </header>

      <div className="af-band-tilt" aria-hidden>
        <Marquee items={band} separator={<Star />} className="af-band" itemClass="af-band-item" duration={46} />
      </div>

      <section className="af-sec af-t-cream pb-20 pt-24 @3xl:pb-28 @3xl:pt-36">
        <div className={`${wrap} grid items-center gap-14 @4xl:grid-cols-[0.8fr_1.2fr] @4xl:gap-20`}>
          <div {...rv("up")} className="af-intro-art">
            <span className="af-intro-moon" aria-hidden />
            <div className="af-photo af-intro-photo">
              <Pic ctx={ctx} i={2} sizes="(min-width: 900px) 34vw, 80vw" className="h-full w-full" />
            </div>
            <h2 className="af-nameplate">{c.businessName}</h2>
          </div>
          <div {...rv("up", 100)} className="af-intro-text">
            <Paragraphs text={fr(c.intro)} />
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className={`af-sec af-t-${infoTone} af-edge-${EDGES[ctx.blocks.length % EDGES.length]} scroll-mt-8 py-20 @3xl:py-28`}>
        <div className={wrap}>
          <h2 {...rv("up")} className="af-h2">Infos pratiques</h2>
          <div className="af-infos mt-12 @4xl:mt-16">
            <div {...rv("up")} className="af-panel af-panel-0">
              <h3 className="af-panel-title">Horaires</h3>
              <HoursList c={c} className="mt-4 text-[16px]" rowClass="af-hours-row" />
              {!c.hoursConfirmed && !c.fictitious && <p className="mt-4 text-[14px] opacity-80">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div {...rv("up", 80)} className="af-panel af-panel-1">
              <h3 className="af-panel-title">Accès</h3>
              {hasPlace && (
                <address className="mt-4 text-[1.125rem] leading-snug font-medium not-italic">
                  {c.contact.address}
                  {c.contact.address && <br />}
                  {c.contact.postalCode} {city}
                </address>
              )}
              {hasPlace && (
                <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="af-btn mt-6">Voir l&apos;itinéraire<IconArrow /></a>
              )}
            </div>
            <div {...rv("up", 160)} className="af-panel af-panel-2">
              <h3 className="af-panel-title">Contact</h3>
              {(phone || email) && (
                <ul className="mt-4 space-y-1">
                  {phone && <li><a href={telHref(phone)} className="af-panel-phone tabular-nums">{phone}</a></li>}
                  {email && <li><a href={`mailto:${email}`} className="af-panel-mail">{email}</a></li>}
                </ul>
              )}
              <a href="#reserver" className="af-btn af-btn-ink mt-6">{ctx.cta}<IconArrow /></a>
            </div>
          </div>
        </div>
      </section>

      <footer className="af-footer af-t-ink">
        <div aria-hidden>
          <Marquee items={[c.businessName, c.activity, city]} separator={<Star />} className="af-band af-band-accent" itemClass="af-band-item" duration={52} reverse />
        </div>
        <div className={`${wrap} pt-14 pb-28 @3xl:pt-20 @3xl:pb-12`}>
          <p className="af-foot-name">{c.businessName}</p>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t-[3px] border-(--af-cream)/25 pt-6">
            <p className="text-[15px] font-medium">{c.activity}{city && ` · ${city}`}</p>
            <FictitiousNote c={c} dark />
          </div>
        </div>
      </footer>
    </div>
  );
}
