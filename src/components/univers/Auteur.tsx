import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "&", "l", "d"]);

/** Monogramme : les initiales du nom, sans les petits mots. */
const monogram = (name: string) => {
  const letters = name
    .split(/[\s'’-]+/)
    .filter((w) => w && !SKIP.has(w.toLowerCase()))
    .map((w) => /[\p{L}\d]/u.exec(w)?.[0] ?? "")
    .filter(Boolean);
  return (letters.slice(0, 2).join("") || name.trim().slice(0, 1)).toUpperCase();
};

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n: number) => ROMAN.reduce((out, [v, s]) => { while (n >= v) { out += s; n -= v; } return out; }, "");
const two = (n: number) => String(n).padStart(2, "0");
const vars = (v: Record<string, string | number>) => v as CSSProperties;
/** Espace insécable avant la ponctuation haute : un « ? » ne part jamais seul à la ligne. */
const nb = (t: string) => t.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

/** Le dernier mot du titre passe en italique, comme dans un titre de magazine (le texte reste inchangé). */
function Ital({ text }: { text: string }) {
  const words = text.trim().split(" ");
  let i = words.length - 1;
  while (i > 0 && !/[\p{L}\d]/u.test(words[i])) i--;
  if (i <= 0) return <>{text}</>;
  return (
    <>
      {words.slice(0, i).join(" ")} <span className="ua-it">{words.slice(i).join("\u00a0")}</span>
    </>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

const Scissors = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
    <circle cx="6" cy="6.5" r="2.6" />
    <circle cx="6" cy="17.5" r="2.6" />
    <path d="M8.2 8 20 17.5M8.2 16 20 6.5" />
  </svg>
);

/** Bandeau de rubrique : surtitre en petites capitales à gauche, numéro de page à droite, puis le titre. */
function Rubric({ kicker, page }: { kicker: string; page: number }) {
  return (
    <p className="ua-rubric ua-caps">
      <span className="ua-kicker">{kicker}</span>
      <span className="ua-folio" aria-hidden>p. {two(page)}</span>
    </p>
  );
}

/** Auteur : la une d'un quotidien. Grille à filets noirs, titre immense, sommaire en chiffres romains, bande d'accent. */
export function Auteur({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = (c.contact.email ?? "").trim();
  const city = c.contact.city;
  const open = hoursSummary(c).filter((h) => h.hours !== "Fermé");
  const hours = open[0];
  const address = fullAddress(c);
  const plan = ctx.blocks.find((b) => b.type === "plans")?.items?.find((p) => p.value);
  const priced = c.services.find((s) => s.price);
  const teaser = plan ? { name: plan.title, price: plan.value } : priced ? { name: priced.name, price: priced.price } : null;
  const len = c.title.length;
  const titleSize = len <= 34 ? ["11.5cqw", "17cqw"] : len <= 48 ? ["9.4cqw", "14.5cqw"] : len <= 64 ? ["7.8cqw", "12.5cqw"] : ["6.4cqw", "11cqw"];
  const giant = `${Math.min(30, 245 / (c.businessName.length + 1)).toFixed(2)}cqw`;
  const lastPage = ctx.blocks.length + 3;
  // Photos d'accompagnement : on évite celles que les gros plans montrent déjà.
  const featured = new Set(ctx.blocks.filter((b) => b.type === "feature").map((b) => b.photo ?? 1));
  const spare = (wanted: number[]) => wanted.find((i) => i < ctx.photos.length && !featured.has(i)) ?? wanted[0];
  const editoPhoto = spare([2, 3, 4, 5, 1]);
  const teamPhoto = spare([4, 5, 3, 2, 1]);

  const head = (b: SiteBlock, k: number, title: string | undefined, lede?: string) => (
    <header className="ua-head" {...rv("up")}>
      <Rubric kicker={b.kicker ?? c.businessName} page={k + 3} />
      {title && <h2 className="ua-h2"><Ital text={title} /></h2>}
      {lede && <p className="ua-lede">{lede}</p>}
    </header>
  );

  const block = (b: SiteBlock, k: number): ReactNode => {
    const items = b.items ?? [];
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className="ua-sheet ua-sec scroll-mt-4">
            <div className="ua-offer">
              <div className="ua-offer-side" {...rv("up")}>
                <Rubric kicker={b.kicker ?? c.businessName} page={k + 3} />
                <h2 className="ua-h2"><Ital text={b.title ?? ctx.offerTitle} /></h2>
                {b.text && <p className="ua-lede">{b.text}</p>}
                <a href="#reserver" className="ua-btn">{ctx.cta}</a>
              </div>
              <div>
                {ctx.groups.map((g, gi) => (
                  <div key={g.name || gi} className="ua-group" {...rv("up", 60)}>
                    {g.name && (
                      <h3 className="ua-group-name ua-caps">
                        <span>{g.name}</span>
                        <span aria-hidden>{two(g.items.length)}</span>
                      </h3>
                    )}
                    <ol className="ua-toc">
                      {g.items.map((s, i) => (
                        <li key={s.id}>
                          <span className="ua-toc-n" aria-hidden>{roman(i + 1)}</span>
                          <span className="ua-toc-name" data-wide={s.description ? undefined : ""}>{s.name}</span>
                          {s.price && <span className="ua-toc-price">{s.price}</span>}
                          {s.description && <span className="ua-toc-desc">{s.description}</span>}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      case "feature": {
        const rank = ctx.blocks.slice(0, k).filter((x) => x.type === "feature").length;
        const list = points(b.items);
        return (
          <section key={k} className="ua-band" data-tone={rank % 2 ? "ink" : undefined} data-flip={rank % 2 ? "" : undefined}>
            <div className="ua-sheet ua-band-in">
              <div className="ua-ph ua-band-photo">
                <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 45vw, 100vw" />
              </div>
              <div className="ua-band-text">
                <Rubric kicker={b.kicker ?? c.businessName} page={k + 3} />
                {b.title && <h2 className="ua-h2" {...rv("up")}><Ital text={b.title} /></h2>}
                {b.text && <p className="ua-band-body" {...rv("up", 80)}>{b.text}</p>}
                {list.length > 0 && (
                  <ul className="ua-band-points" {...rv("up", 140)}>
                    {list.map((p, i) => (
                      <li key={p}>
                        <span aria-hidden>{roman(i + 1).toLowerCase()}.</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div>
                  <a href="#reserver" className="ua-link">{ctx.cta}<Arrow /></a>
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "plans":
        return (
          <section key={k} className="ua-sheet ua-sec">
            {head(b, k, b.title, b.text)}
            <div className="ua-cols" style={vars({ "--c": Math.min(4, items.length || 1), "--cm": items.length === 3 ? 3 : Math.min(2, items.length || 1) })}>
              {items.map((p, i) => (
                <article key={p.title} className="ua-plan" {...rv("up", i * 70)}>
                  <span className="ua-plan-n ua-caps" aria-hidden>N° {roman(i + 1)}</span>
                  <div className="ua-plan-top">
                    <h3>{p.title}</h3>
                    {p.value && <p className="ua-plan-price">{p.value}</p>}
                  </div>
                  {p.text && <p className="ua-plan-text">{p.text}</p>}
                  {p.points && p.points.length > 0 && (
                    <ul>
                      {p.points.map((x) => <li key={x}>{x}</li>)}
                    </ul>
                  )}
                  <a href="#reserver" className="ua-link">{ctx.cta}<Arrow /></a>
                </article>
              ))}
            </div>
          </section>
        );
      case "steps":
        return (
          <section key={k} className="ua-sheet ua-sec">
            {head(b, k, b.title, b.text)}
            <ol className="ua-steps" style={vars({ "--c": Math.min(4, items.length || 1), "--cm": items.length === 3 ? 3 : Math.min(2, items.length || 1) })}>
              {items.map((s, i) => (
                <li key={s.title} {...rv("up", i * 80)}>
                  <span className="ua-step-n" aria-hidden>{i + 1}</span>
                  <h3>{s.title}</h3>
                  {s.text && <p>{s.text}</p>}
                </li>
              ))}
            </ol>
          </section>
        );
      case "planning":
        return (
          <section key={k} className="ua-sheet ua-sec">
            {head(b, k, b.title)}
            <div className="ua-week" style={vars({ "--c": Math.min(7, items.length || 1), "--cm": items.length > 4 ? Math.ceil(items.length / 2) : items.length || 1 })}>
              {items.map((d) => (
                <div key={d.title} className="ua-day">
                  <h3>{d.title}</h3>
                  <ul>
                    {(d.points ?? []).map((x) => {
                      const [first, ...rest] = x.split(" · ");
                      return rest.length ? (
                        <li key={x}>
                          <span className="ua-day-time">{first}</span>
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
            {b.text && <p className="ua-note ua-week-note">{b.text}</p>}
          </section>
        );
      case "facts":
        return (
          <section key={k} className="ua-facts">
            <div className="ua-sheet ua-facts-in">
              {b.title ? head(b, k, b.title, b.text) : <h2 className="sr-only">En chiffres</h2>}
              <dl className="ua-cols" style={vars({ "--c": Math.min(4, items.length || 1), "--cm": Math.min(3, items.length || 1) })}>
                {items.map((f, i) => (
                  <div key={f.title} className="ua-fact" {...rv("up", i * 80)}>
                    <dt className="ua-caps">{f.title}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      case "faq": {
        const half = Math.ceil(items.length / 2);
        const cols = items.length > 1 ? [items.slice(0, half), items.slice(half)] : [items];
        return (
          <section key={k} className="ua-sheet ua-sec">
            {head(b, k, b.title, b.text)}
            <div className="ua-faq" data-two={cols.length > 1 ? "" : undefined}>
              {cols.map((col, ci) => (
                <div key={ci}>
                  {col.map((q) => (
                    <details key={q.title}>
                      <summary>
                        <span>{nb(q.title)}</span>
                        <span className="ua-faq-mark" aria-hidden />
                      </summary>
                      <p>{q.text}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </section>
        );
      }
      case "team":
        return (
          <section key={k} className="ua-sheet ua-sec">
            <div className="ua-box">
              <p className="ua-box-tab ua-caps ua-kicker">{b.kicker ?? c.businessName}</p>
              <div className="ua-rubric" {...rv("up")}>
                {b.title && <h2 className="ua-h2"><Ital text={b.title} /></h2>}
                <span className="ua-folio ua-caps" aria-hidden>p. {two(k + 3)}</span>
              </div>
              {b.text && <p className="ua-lede">{b.text}</p>}
              <div className="ua-team" data-solo={ctx.photos.length ? undefined : ""}>
                {ctx.photos.length > 0 && (
                  <div className="ua-ph ua-team-photo">
                    <Pic ctx={ctx} i={b.photo ?? teamPhoto} sizes="(min-width: 768px) 30vw, 100vw" />
                  </div>
                )}
                <div>
                  {items.map((m, i) => (
                    <article key={m.title} className="ua-member" {...rv("up", i * 70)}>
                      <div>
                        <h3>{m.title}</h3>
                        {m.value && <p className="ua-member-role ua-caps">{m.value}</p>}
                      </div>
                      {m.text && <p className="ua-member-text">{m.text}</p>}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      case "zone": {
        const places = points(b.items);
        return (
          <section key={k} className="ua-sheet ua-sec">
            <div className="ua-zone">
              <div {...rv("up")}>
                <Rubric kicker={b.kicker ?? city ?? c.businessName} page={k + 3} />
                {b.title && <h2 className="ua-h2"><Ital text={b.title} /></h2>}
                {b.text && <p className="ua-lede">{b.text}</p>}
              </div>
              {places.length > 0 && (
                <div {...rv("up", 80)}>
                  <ul className="ua-places">
                    {places.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                  <p className="ua-places-count ua-caps" aria-hidden>{two(places.length)} — {city}</p>
                </div>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const n = Math.min(6, Math.max(3, ctx.photos.length - 1));
        return (
          <section key={k} className="ua-sheet ua-sec">
            {head(b, k, b.title, b.text)}
            <div className="ua-plate" data-n={n}>
              {Array.from({ length: n }, (_, i) => (
                <figure key={i}>
                  <div className="ua-ph">
                    <Pic ctx={ctx} i={i + 1} sizes={i === 0 ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 40vw, 60vw"} />
                  </div>
                  <figcaption className="ua-cap">
                    <b aria-hidden>Fig. {roman(i + 1)}</b>
                    {items[i]?.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="ua-sheet ua-sec scroll-mt-4">
            <div className="ua-book">
              <div className="ua-book-side" {...rv("up")}>
                <Rubric kicker={b.kicker ?? c.businessName} page={k + 3} />
                <h2 className="ua-h2"><Ital text={b.title ?? ctx.cta} /></h2>
                {b.text && <p className="ua-lede">{b.text}</p>}
                {phone && (
                  <a href={telHref(phone)} className="ua-book-phone">
                    <span className="ua-caps ua-kicker">Par téléphone</span>
                    <span>{phone}</span>
                  </a>
                )}
                {hours && <p className="ua-book-hours">{hours.days} · {hours.hours}</p>}
              </div>
              <div className="ua-book-form" {...rv("up", 100)}>
                <div className="ua-coupon">
                  <p className="ua-coupon-tab ua-caps" aria-hidden><Scissors /><span>{ctx.cta}</span></p>
                  <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-auteur">
      <header className="ua-sheet flex min-h-[min(var(--vh,100svh),58rem)] flex-col">
        <nav className="ua-nav" aria-label="Navigation principale">
          <div className="ua-brand">
            <span className="ua-mono" aria-hidden>{monogram(c.businessName)}</span>
            <span className="ua-name">{c.businessName}<span className="ua-dot" aria-hidden>.</span></span>
          </div>
          <div className="ua-links">
            <a href="#offre">{ctx.offerTitle}</a>
            <a href="#infos">Infos pratiques</a>
            {phone && <a href={telHref(phone)} className="ua-num">{phone}</a>}
          </div>
          <a href="#reserver" className="ua-btn">{ctx.cta}</a>
        </nav>
        <div className="ua-strip">
          <a href="#offre">{ctx.offerTitle}</a>
          <a href="#infos">Infos pratiques</a>
          {phone && <a href={telHref(phone)} className="ua-num">{phone}</a>}
        </div>
        <p className="ua-dateline ua-caps">
          <span className="ua-num" aria-hidden>Vol. {roman(Math.max(1, ctx.groups.length))} — N° {two(Math.max(1, c.services.length))}</span>
          <span>{city}</span>
          <span>{c.activity}</span>
          {hours && <span className="ua-num">{hours.days} · {hours.hours}</span>}
        </p>
        <div className="ua-hero">
          <div className="ua-hero-main">
            <h1 className="ua-h1" data-model-title style={vars({ "--t": titleSize[0], "--tm": titleSize[1] })}><Ital text={c.title} /></h1>
            <div className="ua-hero-foot">
              {ctx.tagline && <p className="ua-tagline">{ctx.tagline}</p>}
              <div className="ua-hero-cta">
                <a href="#reserver" className="ua-btn">{ctx.cta}</a>
                <a href="#offre" className="ua-btn ua-btn-line">{ctx.ctaMore}</a>
              </div>
            </div>
          </div>
          <div className="ua-hero-side">
            <div className="ua-ph ua-hero-photo">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 30vw, 100vw" />
            </div>
            {teaser && (
              <p className="ua-cap">
                <b>À la une</b>
                {teaser.name} · {teaser.price}
              </p>
            )}
          </div>
        </div>
      </header>

      <section className="ua-sheet ua-sec">
        <div className="ua-edito">
          <div className="ua-edito-head" {...rv("up")}>
            <Rubric kicker={c.activity} page={2} />
            <h2 className="ua-h2"><Ital text={c.businessName} /></h2>
          </div>
          <div className="ua-edito-text" {...rv("up", 80)}>
            <Paragraphs text={nb(c.intro)} />
            <div className="ua-sign ua-caps">{c.businessName}{city && ` — ${city}`}</div>
          </div>
          {ctx.photos.length > 1 && (
            <figure className="ua-edito-fig">
              <div className="ua-ph">
                <Pic ctx={ctx} i={editoPhoto} sizes="(min-width: 768px) 25vw, 100vw" />
              </div>
            </figure>
          )}
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="ua-sheet ua-sec ua-infos scroll-mt-4">
        <header className="ua-head" {...rv("up")}>
          <Rubric kicker={c.businessName} page={lastPage} />
          <h2 className="ua-h2">Infos <span className="ua-it">pratiques</span></h2>
        </header>
        <div className="ua-cols" style={vars({ "--c": 3, "--cm": 3 })}>
          <div className="ua-info">
            <h3 className="ua-caps">Horaires</h3>
            <HoursList c={c} rowClass="ua-hrow" />
            {!c.hoursConfirmed && !c.fictitious && <p className="ua-note mt-3">Horaires indicatifs, à confirmer par téléphone.</p>}
          </div>
          <div className="ua-info">
            <h3 className="ua-caps">Accès</h3>
            <address>
              {c.contact.address}
              {c.contact.address && <br />}
              {c.contact.postalCode} {city}
            </address>
            <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="ua-link mt-4">Voir l&apos;itinéraire<Arrow /></a>
          </div>
          <div className="ua-info">
            <h3 className="ua-caps">Contact</h3>
            {phone && <p><a href={telHref(phone)} className="ua-info-big">{phone}</a></p>}
            {email && <p><a href={`mailto:${email}`} className="ua-info-mail">{email}</a></p>}
            <a href="#reserver" className="ua-btn mt-5">{ctx.cta}</a>
          </div>
        </div>
      </section>

      <footer className="ua-sheet ua-foot">
        <p className="ua-giant" style={vars({ "--g": giant })}>
          {c.businessName}<span className="ua-dot" aria-hidden>.</span>
        </p>
        <div className="ua-foot-row">
          {address && <span>{address}</span>}
          {phone && <a href={telHref(phone)} className="ua-num">{phone}</a>}
          {hours && <span className="ua-num">{hours.days} · {hours.hours}</span>}
          <a href="#reserver" className="ua-btn">{ctx.cta}</a>
        </div>
        <div className="ua-colophon">
          <p className="ua-caps">{c.businessName} · {c.activity}{city && ` · ${city}`}</p>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </div>
  );
}
