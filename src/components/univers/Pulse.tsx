import type { CSSProperties, ReactNode } from "react";
import type { BlockType, SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconArrow, IconCheck, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Marquee, Paragraphs, rv } from "../templates/parts";

const wrap = "mx-auto w-full max-w-[86rem] px-4 @3xl:px-6";
const pad = "py-12 @3xl:py-[4.5rem]";
const num = (n: number) => String(n).padStart(2, "0");

/** Mots ignorés pour le monogramme du logo. */
const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "&", "l", "d"]);
function monogram(name: string) {
  const words = name
    .split(/[\s\-–—/]+/)
    .map((w) => w.replace(/^[ldLD]['’]/, "").replace(/[^\p{L}\p{N}&]/gu, ""))
    .filter((w) => w && !SKIP.has(w.toLowerCase()));
  return (
    words
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || name.trim().slice(0, 1).toUpperCase()
  );
}
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("") || name.trim().slice(0, 1).toUpperCase();

/** Libellé par défaut d'une section sans surtitre. */
const LABEL: Record<BlockType, string> = {
  offer: "Tarifs",
  feature: "Gros plan",
  plans: "Formules",
  steps: "Déroulé",
  planning: "Planning",
  facts: "En chiffres",
  faq: "Questions",
  team: "Équipe",
  zone: "Secteur",
  gallery: "Galerie",
  booking: "Contact",
};

function Logo({ name, onBg = false }: { name: string; onBg?: boolean }) {
  return (
    <span className={`u-pulse-logo ${onBg ? "u-pulse-logo-bg" : ""}`} aria-hidden>
      {monogram(name)}
      <i />
    </span>
  );
}

function Head({ n, label, title, className = "" }: { n: number; label: string; title?: string; className?: string }) {
  return (
    <div className={className}>
      <p {...rv("up")} className="u-pulse-label">
        <b>[{num(n)}]</b>
        <span>{label}</span>
      </p>
      {title && (
        <h2 {...rv("up", 60)} className="u-pulse-h2 mt-4">
          {title}
        </h2>
      )}
    </div>
  );
}

/** Prix d'une formule : le montant en grand, « dès » et « / mois » en petit. */
function Price({ value }: { value: string }) {
  const m = /^(dès|à partir de|de)\s+(.+)$/i.exec(value.trim());
  const rest = m ? m[2] : value.trim();
  const cut = rest.search(/\s+(\/|par)\s+/);
  const main = cut > 0 ? rest.slice(0, cut) : rest;
  const tail = cut > 0 ? rest.slice(cut).trim() : "";
  return (
    <p className="u-pulse-price">
      {m && <small>{m[1].toLowerCase()}</small>}
      <b data-long={main.length > 8 ? "" : undefined}>{main}</b>
      {tail && <small>{tail}</small>}
    </p>
  );
}

/** Univers « Pulse » : la netteté d'un produit numérique. Cases inégales, chiffres en avant, libellés en police de code. */
export function Pulse({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email.trim();
  const city = c.contact.city.trim();
  const address = fullAddress(c);
  const summary = hoursSummary(c);
  const openHours = summary.filter((h) => h.hours !== "Fermé");
  const anchor = (b: SiteBlock, k: number) => (b.type === "offer" ? "offre" : b.type === "booking" ? "reserver" : `bloc-${k + 1}`);
  const infosNo = ctx.blocks.length + 2;

  // Cases « chiffres » de l'ouverture : comptées dans le contenu, chacune mène à sa section.
  const stats: { value: string; label: string; href: string; rank: number }[] = [];
  if (c.services.length > 1) stats.push({ value: num(c.services.length), label: ctx.offerTitle, href: "#offre", rank: 0 });
  const counted = ["zone", "planning", "team", "steps", "plans", "faq"];
  ctx.blocks.forEach((b, k) => {
    const n = b.items?.filter((i) => i.title).length ?? 0;
    if (b.title && n > 1 && counted.includes(b.type)) stats.push({ value: num(n), label: b.title, href: `#${anchor(b, k)}`, rank: 1 + counted.indexOf(b.type) });
  });
  const cells = stats.sort((a, b) => a.rank - b.rank).slice(0, 2);

  const ticker = (ctx.groups.filter((g) => g.name).length > 3 ? ctx.groups.map((g) => g.name) : c.services.map((s) => s.name)).slice(0, 12);

  const block = (b: SiteBlock, k: number): ReactNode => {
    const n = k + 2;
    const id = anchor(b, k);
    const label = b.kicker || LABEL[b.type];
    const items = (b.items ?? []).filter((i) => i.title || i.value);
    switch (b.type) {
      case "offer": {
        const named = ctx.groups.filter((g) => g.name);
        const side = named.length > 1;
        let row = 0;
        return (
          <section key={k} id="offre" className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                <Head n={n} label={label} title={b.title ?? ctx.offerTitle} className="max-w-3xl" />
                <a {...rv("up", 100)} href="#reserver" className="u-pulse-btn u-pulse-btn-ink">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
              <div className={`mt-9 grid items-start gap-3 @3xl:mt-12 ${side ? "@5xl:grid-cols-[14.5rem_minmax(0,1fr)] @5xl:gap-6" : ""}`}>
                {side && (
                  <nav aria-label={b.title ?? ctx.offerTitle} className="u-pulse-index">
                    {ctx.groups.map(
                      (g, gi) =>
                        g.name && (
                          <a key={g.name} href={`#offre-${gi + 1}`}>
                            <span>{g.name}</span>
                            <span aria-hidden>{num(g.items.length)}</span>
                          </a>
                        ),
                    )}
                  </nav>
                )}
                <div {...rv("up", 80)} className="u-pulse-cell u-pulse-table">
                  <div className="u-pulse-thead" aria-hidden>
                    <span>N°</span>
                    <span>Intitulé</span>
                    <span>Détail</span>
                    <span>Tarif</span>
                  </div>
                  {ctx.groups.map((g, gi) => (
                    <div key={g.name || gi} id={`offre-${gi + 1}`} className="u-pulse-tgroup scroll-mt-4">
                      {g.name && (
                        <h3 className="u-pulse-group">
                          <span>{g.name}</span>
                          <span aria-hidden>{num(g.items.length)}</span>
                        </h3>
                      )}
                      <ul>
                        {g.items.map((s) => (
                          <li key={s.id} className="u-pulse-row">
                            <span className="u-pulse-row-no" aria-hidden>
                              {num(++row)}
                            </span>
                            <span className="u-pulse-row-name">{s.name}</span>
                            <span className="u-pulse-row-desc">{s.description}</span>
                            <span className="u-pulse-row-price">{s.price}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              {b.text && (
                <p className={`mt-5 flex max-w-3xl gap-3 text-[14px] leading-relaxed text-(--u-mute) ${side ? "@5xl:ml-[16rem]" : ""}`}>
                  <span className="u-pulse-mono shrink-0 text-(--u-acc-ink)" aria-hidden>
                    {"//"}
                  </span>
                  {b.text}
                </p>
              )}
            </div>
          </section>
        );
      }
      case "feature": {
        const list = points(b.items);
        const flip = k % 2 === 1;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={`${wrap} grid gap-3 @4xl:grid-cols-12`}>
              <figure {...rv("up")} className={`u-pulse-cell u-pulse-zoom min-h-[62cqw] @4xl:col-span-7 @4xl:min-h-[34rem] ${flip ? "@4xl:order-2" : ""}`}>
                <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 900px) 60vw, 100vw" className="absolute inset-0 h-full w-full" />
              </figure>
              <div {...rv("up", 90)} className="u-pulse-cell u-pulse-dots flex flex-col p-6 @3xl:p-9 @4xl:col-span-5">
                <Head n={n} label={label} title={b.title} />
                {b.text && <p className="mt-6 text-[17px] leading-[1.7] text-(--u-text)">{b.text}</p>}
                {list.length > 0 && (
                  <ul className="u-pulse-points mt-7">
                    {list.map((p, i) => (
                      <li key={p}>
                        <span className="u-pulse-check" aria-hidden>
                          <IconCheck />
                        </span>
                        <span>{p}</span>
                        <span aria-hidden>{num(i + 1)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto border-t border-(--u-line) pt-3">
                  <a href="#reserver" className="u-pulse-link">
                    <span>{ctx.cta}</span>
                    <IconArrow />
                  </a>
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        if (!items.length) return null;
        const main = items.length >= 3 ? Math.floor(items.length / 2) : items.length - 1;
        const cols = items.length > 4 ? "repeat(4, minmax(0, 1fr))" : items.map((_, i) => (i === main && items.length > 1 ? "minmax(0, 1.16fr)" : "minmax(0, 1fr)")).join(" ");
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <Head n={n} label={label} title={b.title ?? LABEL.plans} className="max-w-3xl" />
              <div className="u-pulse-plans mt-9 @5xl:mt-16" style={{ "--cols": cols } as CSSProperties}>
                {items.map((p, i) => (
                  <article key={p.title} {...rv("up", i * 70)} className={`u-pulse-plan ${i === main && items.length > 1 ? "is-main" : ""}`}>
                    <div className="u-pulse-plan-top">
                      <h3>{p.title}</h3>
                      <span aria-hidden>
                        {num(i + 1)}/{num(items.length)}
                      </span>
                    </div>
                    {p.value && <Price value={p.value} />}
                    {p.text && <p className="u-pulse-plan-text">{p.text}</p>}
                    {p.points && p.points.length > 0 && (
                      <ul>
                        {p.points.map((x) => (
                          <li key={x}>
                            <i aria-hidden>+</i>
                            {x}
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="u-pulse-plan-gap" aria-hidden />
                    <a href="#reserver" className={`u-pulse-btn ${i === main ? "u-pulse-btn-accent" : "u-pulse-btn-line"}`}>
                      {ctx.cta}
                      <IconArrow />
                    </a>
                  </article>
                ))}
              </div>
              {b.text && <p className="mt-6 max-w-3xl text-[14px] leading-relaxed text-(--u-mute)">{b.text}</p>}
            </div>
          </section>
        );
      }
      case "steps": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                <Head n={n} label={label} title={b.title ?? LABEL.steps} className="max-w-3xl" />
                <p className="u-pulse-mono text-[13px] text-(--u-mute)" aria-hidden>
                  {num(1)} → {num(items.length)}
                </p>
              </div>
              {b.text && <p className="mt-5 max-w-2xl text-[17px] leading-[1.7] text-(--u-text)">{b.text}</p>}
              <ol className="u-pulse-frise mt-9 @3xl:mt-12">
                {items.map((s, i) => (
                  <li key={s.title} {...rv("up", i * 80)}>
                    <div className="u-pulse-step">
                      <p className="u-pulse-mono flex items-baseline justify-between text-[12px] tracking-[0.06em] text-(--u-mute)" aria-hidden>
                        <span>
                          <span className="text-(--u-acc-ink)">{num(i + 1)}</span>/{num(items.length)}
                        </span>
                        <span>{i === items.length - 1 ? "■" : "→"}</span>
                      </p>
                      <div className="u-pulse-bar" aria-hidden>
                        {items.map((_, j) => (
                          <i key={j} data-on={j <= i ? "" : undefined} />
                        ))}
                      </div>
                      <h3 className="u-pulse-h3 mt-6 text-[1.4rem]">{s.title}</h3>
                      {s.text && <p className="mt-3 text-[15.5px] leading-[1.6] text-(--u-mute)">{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      }
      case "planning": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <Head n={n} label={label} title={b.title ?? LABEL.planning} className="max-w-3xl" />
              <div {...rv("up", 80)} className="u-pulse-cell u-pulse-week mt-9 @3xl:mt-12" style={{ "--n": items.length } as CSSProperties}>
                {items.map((d) => (
                  <div key={d.title} className="u-pulse-day">
                    <h3>
                      <span>{d.title}</span>
                      <span aria-hidden>{num(d.points?.length ?? 0)}</span>
                    </h3>
                    <ul>
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        const what = rest.join(" · ");
                        return (
                          <li key={x} className="u-pulse-slot">
                            {what && <b>{time}</b>}
                            <span>{what || time}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              {b.text && (
                <p className="mt-5 flex max-w-3xl gap-3 text-[14px] leading-relaxed text-(--u-mute)">
                  <span className="u-pulse-mono shrink-0 text-(--u-acc-ink)" aria-hidden>
                    {"//"}
                  </span>
                  {b.text}
                </p>
              )}
            </div>
          </section>
        );
      }
      case "facts": {
        const list = items.filter((f) => f.value);
        if (!list.length) return null;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              {b.title ? (
                <Head n={n} label={label} title={b.title} className="mb-9 max-w-3xl @3xl:mb-12" />
              ) : (
                <>
                  <h2 className="sr-only">{LABEL.facts}</h2>
                  <p className="u-pulse-label mb-5" aria-hidden>
                    <b>[{num(n)}]</b>
                    <span>{label}</span>
                  </p>
                </>
              )}
              <dl className="u-pulse-facts" style={{ "--cols": list.length > 1 ? `1.7fr repeat(${list.length - 1}, minmax(0, 1fr))` : "1fr" } as CSSProperties}>
                {list.map((f, i) => (
                  <div key={f.title} {...rv("up", i * 70)} className={`u-pulse-cell u-pulse-fact ${i === 0 ? "is-first u-pulse-accent" : ""}`}>
                    <dt>{f.title}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              {b.text && <p className="mt-5 max-w-3xl text-[14px] leading-relaxed text-(--u-mute)">{b.text}</p>}
            </div>
          </section>
        );
      }
      case "faq": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={`${wrap} grid gap-9 @4xl:grid-cols-12 @4xl:gap-6`}>
              <div className="@4xl:col-span-4">
                <Head n={n} label={label} title={b.title ?? "Questions fréquentes"} />
                {b.text && <p className="mt-5 text-[17px] leading-[1.7] text-(--u-text)">{b.text}</p>}
                <p className="u-pulse-mono mt-6 hidden text-[13px] text-(--u-mute) @4xl:block" aria-hidden>
                  {num(items.length)} {items.length > 1 ? "réponses" : "réponse"}
                </p>
              </div>
              <div {...rv("up", 80)} className="u-pulse-cell @4xl:col-span-8">
                {items.map((q, i) => (
                  <details key={q.title} name={`u-pulse-faq-${k}`} open={i === 0} className="u-pulse-q">
                    <summary>
                      <span className="u-pulse-q-no" aria-hidden>
                        {num(i + 1)}
                      </span>
                      <span className="u-pulse-q-title">{q.title}</span>
                      <span className="u-pulse-key" aria-hidden />
                    </summary>
                    {q.text && <p>{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "team": {
        if (!items.length) return null;
        const [lead, ...others] = items;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <Head n={n} label={label} title={b.title ?? LABEL.team} className="max-w-3xl" />
              {b.text && <p className="mt-5 max-w-2xl text-[17px] leading-[1.7] text-(--u-text)">{b.text}</p>}
              <div className="mt-9 grid gap-3 @3xl:mt-12 @4xl:grid-cols-12">
                <article {...rv("up")} className={`u-pulse-cell u-pulse-dark flex flex-col gap-10 p-6 @3xl:p-8 ${others.length ? "@4xl:col-span-5" : "@4xl:col-span-12"}`}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="u-pulse-avatar u-pulse-avatar-xl" aria-hidden>
                      {initials(lead.title)}
                    </span>
                    <span className="u-pulse-mono text-[12px] text-white/50" aria-hidden>
                      {num(1)}/{num(items.length)}
                    </span>
                  </div>
                  <div className="mt-auto">
                    {lead.value && <p className="u-pulse-role">{lead.value}</p>}
                    <h3 className="u-pulse-h3 mt-2 text-[clamp(1.7rem,3cqw,2.4rem)]">{lead.title}</h3>
                    {lead.text && <p className="mt-4 max-w-xl text-[16px] leading-[1.65] text-white/72">{lead.text}</p>}
                  </div>
                </article>
                {others.length > 0 && (
                  <div className="grid gap-3 @4xl:col-span-7">
                    {others.map((m, i) => (
                      <article key={m.title} {...rv("up", 80 + i * 70)} className="u-pulse-cell u-pulse-member grid content-start gap-x-5 gap-y-3 p-5 @xl:grid-cols-[auto_minmax(0,1fr)] @3xl:p-6">
                        <span className="u-pulse-avatar" aria-hidden>
                          {initials(m.title)}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <h3 className="u-pulse-h3 text-[1.3rem]">{m.title}</h3>
                            {m.value && <p className="u-pulse-role">{m.value}</p>}
                          </div>
                          {m.text && <p className="mt-2.5 text-[15.5px] leading-[1.6] text-(--u-mute)">{m.text}</p>}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      }
      case "zone": {
        const places = points(b.items).filter((p) => p.toLowerCase() !== city.toLowerCase());
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={`${wrap} grid gap-3 @4xl:grid-cols-12`}>
              <div {...rv("up")} className={`u-pulse-cell flex flex-col p-6 @3xl:p-9 ${places.length ? "@4xl:col-span-5" : "@4xl:col-span-12"}`}>
                <Head n={n} label={label} title={b.title ?? LABEL.zone} />
                {b.text && <p className="mt-6 text-[17px] leading-[1.7] text-(--u-text)">{b.text}</p>}
                <div className="mt-auto pt-8">
                  {phone ? (
                    <a href={telHref(phone)} className="u-pulse-link tabular-nums">
                      <IconPhone />
                      <span>{phone}</span>
                    </a>
                  ) : (
                    <a href="#reserver" className="u-pulse-link">
                      <span>{ctx.cta}</span>
                      <IconArrow />
                    </a>
                  )}
                </div>
              </div>
              {places.length > 0 && (
                <div {...rv("up", 90)} className="u-pulse-cell u-pulse-sunk u-pulse-radar flex flex-col justify-between gap-10 p-6 @3xl:p-9 @4xl:col-span-7">
                  <p className="u-pulse-mono flex justify-between text-[12px] tracking-[0.06em] text-(--u-mute) uppercase" aria-hidden>
                    <span>{c.contact.postalCode}</span>
                    <span>{num(places.length + (city ? 1 : 0))}</span>
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {city && (
                      <li className="u-pulse-tag is-home">
                        <IconPin />
                        {city}
                      </li>
                    )}
                    {places.map((p) => (
                      <li key={p} className="u-pulse-tag">
                        <i aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const count = Math.min(5, Math.max(0, ctx.photos.length - 1));
        if (!count) return null;
        return (
          <section key={k} id={id} className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                <Head n={n} label={label} title={b.title ?? "En images"} className="max-w-3xl" />
                <p className="u-pulse-mono text-[13px] text-(--u-mute)" aria-hidden>
                  {num(1)} → {num(count)}
                </p>
              </div>
              {b.text && <p className="mt-5 max-w-2xl text-[17px] leading-[1.7] text-(--u-text)">{b.text}</p>}
              <div className="u-pulse-mosaic mt-9 @3xl:mt-12" data-n={count}>
                {Array.from({ length: count }, (_, i) => (
                  <figure key={i} {...rv("up", i * 60)} className="u-pulse-zoom">
                    <Pic ctx={ctx} i={i + 1} sizes={i === 0 ? "(min-width: 768px) 45vw, 100vw" : "(min-width: 768px) 34vw, 50vw"} className="absolute inset-0 h-full w-full" />
                    {b.items?.[i]?.title && (
                      <figcaption className="u-pulse-chip">
                        <span className="text-(--u-acc-ink)" aria-hidden>
                          {num(i + 1)}
                        </span>
                        {b.items[i].title}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className={`scroll-mt-4 ${pad}`}>
            <div className={wrap}>
              <div className="u-pulse-book u-pulse-dark grid gap-9 p-5 @3xl:p-9 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] @4xl:gap-12 @5xl:p-12">
                <div className="flex flex-col">
                  <Head n={n} label={b.kicker || c.businessName} title={b.title ?? ctx.cta} />
                  {b.text && (
                    <p {...rv("up", 120)} className="mt-6 max-w-md text-[17px] leading-[1.7] text-white/72">
                      {b.text}
                    </p>
                  )}
                  <dl className="mt-9 @4xl:mt-auto @4xl:pt-12">
                    {phone && (
                      <div className="border-t border-(--u-line-d) py-4">
                        <dt className="u-pulse-mono text-[12px] tracking-[0.06em] text-white/55 uppercase">Téléphone</dt>
                        <dd className="mt-1">
                          <a href={telHref(phone)} className="u-pulse-big inline-flex min-h-11 items-center text-[clamp(1.7rem,3.2cqw,2.5rem)] tracking-[-0.04em]">
                            {phone}
                          </a>
                        </dd>
                      </div>
                    )}
                    {openHours[0] && (
                      <div className="border-t border-(--u-line-d) py-4">
                        <dt className="u-pulse-mono text-[12px] tracking-[0.06em] text-white/55 uppercase">Horaires</dt>
                        <dd className="u-pulse-mono mt-1.5 text-[14px] text-white/90">
                          <span className="text-(--u-acc-lite)">{openHours[0].days}</span> {openHours[0].hours}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
                <div {...rv("up", 100)} className="u-pulse-form p-5 @3xl:p-8">
                  <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-pulse">
      <header className={`${wrap} flex min-h-[min(var(--vh,100svh),60rem)] flex-col gap-3 pt-3 @3xl:pt-4`}>
        <nav className="u-pulse-nav" aria-label="Navigation principale">
          <Logo name={c.businessName} />
          <span className="u-pulse-brand min-w-0 flex-1 @4xl:flex-none">{c.businessName}</span>
          <div className="mx-auto hidden items-center gap-1 @4xl:flex">
            <a href="#offre" className="u-pulse-navlink">
              <i aria-hidden>/</i>
              {ctx.offerTitle}
            </a>
            <a href="#infos" className="u-pulse-navlink">
              <i aria-hidden>/</i>
              Infos pratiques
            </a>
          </div>
          {phone && (
            <a href={telHref(phone)} className="u-pulse-navlink u-pulse-navtel tabular-nums">
              <IconPhone className="h-3.5 w-3.5" />
              {phone}
            </a>
          )}
          <a href="#reserver" className="u-pulse-btn u-pulse-btn-accent u-pulse-navcta relative">
            <span>{ctx.cta}</span>
            <IconArrow />
          </a>
        </nav>

        <div className="u-pulse-bento flex-1" data-n={cells.length}>
          <div className="u-pulse-cell u-pulse-dots u-pulse-a-title flex flex-col justify-between gap-10 p-6 @3xl:p-9 @5xl:gap-14 @5xl:p-11">
            <p className="u-pulse-label">
              <b>[{num(0)}]</b>
              <span>{c.activity}</span>
              {city && (
                <>
                  <span aria-hidden className="opacity-50">
                    /
                  </span>
                  <span>{city}</span>
                </>
              )}
            </p>
            <div>
              <h1 className="u-pulse-h1 max-w-[17ch]" data-model-title>
                {c.title}
              </h1>
              {ctx.tagline && <p className="mt-5 max-w-xl text-[clamp(1.05rem,1.5cqw,1.2rem)] leading-normal text-(--u-mute) @3xl:mt-6">{ctx.tagline}</p>}
              <div className="mt-7 flex flex-wrap gap-2.5 @3xl:mt-9">
                <a href="#reserver" className="u-pulse-btn u-pulse-btn-accent">
                  {ctx.cta}
                  <IconArrow />
                </a>
                <a href="#offre" className="u-pulse-btn u-pulse-btn-line">
                  {ctx.ctaMore}
                </a>
              </div>
            </div>
          </div>

          <figure className="u-pulse-cell u-pulse-zoom u-pulse-a-photo">
            <Pic ctx={ctx} i={0} eager sizes="(min-width: 1024px) 45vw, 100vw" className="absolute inset-0 h-full w-full" />
            {city && (
              <figcaption className="u-pulse-chip absolute bottom-3 left-3">
                <IconPin />
                {[c.contact.postalCode, city].filter(Boolean).join(" ")}
              </figcaption>
            )}
          </figure>

          <div className="u-pulse-cell u-pulse-dark u-pulse-a-hours flex flex-col gap-5 p-5 @3xl:p-6">
            <div className="flex items-center justify-between gap-4">
              <p className="u-pulse-label">
                <span>Horaires</span>
              </p>
              <a href="#infos" className="u-pulse-link -my-3">
                <span>/infos</span>
                <IconArrow />
              </a>
            </div>
            {c.hours.length === 7 && (
              <div className="u-pulse-weekbar" aria-hidden>
                {c.hours.map((h) => (
                  <span key={h.day} data-on={h.closed || !h.slots.length ? undefined : ""}>
                    {h.day.slice(0, 1).toUpperCase()}
                  </span>
                ))}
              </div>
            )}
            {summary.length > 0 && (
              <dl className="mt-auto">
                {summary.slice(0, summary.length > 5 ? 4 : 5).map((h) => (
                  <div key={h.days} className="u-pulse-hrow">
                    <dt>{h.days}</dt>
                    <dd className={h.hours === "Fermé" ? "opacity-55" : ""}>{h.hours}</dd>
                  </div>
                ))}
                {summary.length > 5 && (
                  <div className="u-pulse-hrow" aria-hidden>
                    <dt>+ {num(summary.length - 4)}</dt>
                    <dd className="opacity-55">/infos</dd>
                  </div>
                )}
              </dl>
            )}
            {address && (
              <p className={`flex items-start gap-2 border-t border-(--u-line-d) pt-3.5 text-[14px] leading-snug text-white/70 ${summary.length ? "" : "mt-auto"}`}>
                <IconPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--u-acc-lite)" />
                {address}
              </p>
            )}
          </div>

          <a href={phone ? telHref(phone) : "#reserver"} className="u-pulse-cell u-pulse-accent u-pulse-call u-pulse-a-call p-5 @3xl:p-6">
            <span className="flex items-center justify-between gap-3">
              <span className="u-pulse-mono text-[12px] tracking-[0.06em] uppercase opacity-85">{phone ? "Appeler" : "/contact"}</span>
              <span className="u-pulse-corner grid h-8 w-8 place-items-center rounded-[9px] bg-(--on-accent)/15" aria-hidden>
                {phone ? <IconPhone /> : <IconArrow className="h-4 w-4 -rotate-45" />}
              </span>
            </span>
            <span className={`u-pulse-big ${phone ? "text-[clamp(1.65rem,2.5cqw,2.2rem)] whitespace-nowrap" : "u-pulse-big-text text-[clamp(1.4rem,2.1cqw,1.8rem)]"}`}>{phone || ctx.cta}</span>
          </a>

          {cells.map((s, i) => (
            <a key={s.href} href={s.href} className={`u-pulse-cell u-pulse-stat p-5 ${i ? "u-pulse-a-num2" : "u-pulse-a-num1"}`}>
              <span className="flex items-start justify-between gap-2">
                <span className="u-pulse-big text-[clamp(2.6rem,4.2cqw,3.6rem)]">{s.value}</span>
                <IconArrow className="u-pulse-corner mt-1 h-4 w-4 -rotate-45 text-(--u-acc-ink)" />
              </span>
              <span className="u-pulse-mono line-clamp-2 text-[12px] leading-[1.45] tracking-[0.04em] text-(--u-mute) uppercase">{s.label}</span>
            </a>
          ))}
        </div>

        {ticker.length > 2 && <Marquee items={ticker} separator={<span className="u-pulse-ticksep" aria-hidden />} className="u-pulse-ticker" itemClass="u-pulse-tick" duration={56} />}
      </header>

      <section className={pad}>
        <div className={wrap}>
          <h2 {...rv("up")} className="u-pulse-label">
            <b>[{num(1)}]</b>
            <span>{c.businessName}</span>
          </h2>
          <div {...rv("up", 70)} className="u-pulse-lead mt-6 @3xl:mt-8">
            <Paragraphs text={c.intro} />
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className={`scroll-mt-4 ${pad}`}>
        <div className={wrap}>
          <Head n={infosNo} label="/infos" title="Infos pratiques" />
          <div className="mt-9 grid gap-3 @3xl:mt-12 @4xl:grid-cols-12">
            <div {...rv("up")} className="u-pulse-cell p-6 @3xl:p-8 @4xl:col-span-5 @4xl:row-span-2">
              <h3 className="u-pulse-label">
                <span>Horaires</span>
              </h3>
              <HoursList c={c} className="u-pulse-hours mt-4" />
              {!c.hoursConfirmed && !c.fictitious && <p className="mt-4 border-t border-(--u-line) pt-4 text-[13px] text-(--u-mute)">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div {...rv("up", 70)} className="u-pulse-cell u-pulse-sunk u-pulse-radar flex flex-col justify-between gap-10 p-6 @3xl:p-8 @4xl:col-span-7">
              <h3 className="u-pulse-label">
                <span>Accès</span>
              </h3>
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                <address className="u-pulse-h3 text-[clamp(1.5rem,2.6cqw,2.2rem)] not-italic">
                  {c.contact.address}
                  {c.contact.address && <br />}
                  {c.contact.postalCode} {city}
                </address>
                <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-pulse-btn u-pulse-btn-line bg-(--u-panel)">
                  Voir l&apos;itinéraire
                  <IconArrow />
                </a>
              </div>
            </div>
            <div {...rv("up", 140)} className="u-pulse-cell u-pulse-dark flex flex-col justify-between gap-10 p-6 @3xl:p-8 @4xl:col-span-7">
              <h3 className="u-pulse-label">
                <span>Contact</span>
              </h3>
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                {phone || email ? (
                  <ul className="min-w-0">
                    {phone && (
                      <li>
                        <a href={telHref(phone)} className="u-pulse-big inline-flex min-h-11 items-center text-[clamp(1.7rem,3cqw,2.5rem)] whitespace-nowrap">
                          {phone}
                        </a>
                      </li>
                    )}
                    {email && (
                      <li>
                        <a href={`mailto:${email}`} className="u-pulse-mono inline-flex min-h-11 items-center text-[13px] break-all text-white/75 hover:text-white">
                          {email}
                        </a>
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="u-pulse-h3 min-w-0 text-[clamp(1.5rem,2.6cqw,2.2rem)]">{c.businessName}</p>
                )}
                <a href="#reserver" className="u-pulse-btn u-pulse-btn-accent">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className={`${wrap} pb-28 @3xl:pb-8`}>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-(--u-line) pt-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo name={c.businessName} onBg />
            <p className="min-w-0">
              <span className="u-pulse-brand block">{c.businessName}</span>
              <span className="u-pulse-mono block text-[12px] tracking-[0.04em] text-(--u-mute) uppercase">
                {c.activity}
                {city && ` / ${city}`}
              </span>
            </p>
          </div>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </div>
  );
}
