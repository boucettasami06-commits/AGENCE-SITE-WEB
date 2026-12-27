import type { CSSProperties, ReactNode } from "react";
import type { ServiceItem, SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconArrow, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

const STOP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "l", "d"]);
const LINK = new Set(["à", "a", "au", "aux", "de", "du", "des", "d", "en", "et", "la", "le", "les", "ou", "par", "sur", "un", "une"]);

/** Initiales d'un nom (deux au plus), sans les petits mots de liaison. */
function initials(name: string) {
  const words = name.split(/[\s'’\-–.]+/).filter((w) => /\p{L}/u.test(w));
  const kept = words.filter((w) => !STOP.has(w.toLowerCase()));
  return (kept.length ? kept : words)
    .slice(0, 2)
    .map((w) => [...w].find((ch) => /\p{L}/u.test(ch))?.toUpperCase() ?? "")
    .join("");
}

/** Les mots composés (« au-dessus », « rendez-vous ») ne se coupent pas au trait d'union en fin de ligne. */
function glue(text: string): ReactNode {
  if (!text.includes("-")) return text;
  return text.split(/(\s+)/).map((w, i) =>
    w.includes("-") && w.length <= 18 ? (
      <span key={i} className="whitespace-nowrap">
        {w}
      </span>
    ) : (
      w
    ),
  );
}

/** Un titre dont la fin passe en italique : après la dernière virgule, sinon le ou les deux derniers mots. */
function Tail({ text }: { text: string }) {
  const t = text.trim();
  const words = t.split(/\s+/);
  let at = -1;
  for (const sep of [", ", " : ", " – ", " — "]) {
    const i = t.lastIndexOf(sep);
    if (i > 0) at = Math.max(at, i + sep.length);
  }
  if (at < 0 || t.length - at < 3 || t.length - at > t.length * 0.72) {
    if (words.length < 2) return <>{glue(t)}</>;
    const before = words[words.length - 2].toLowerCase().replace(/^.*['’]/, "");
    const two = words.length > 3 || (words.length === 3 && LINK.has(before));
    at = t.length - words.slice(two ? -2 : -1).join(" ").length;
  }
  return (
    <>
      {glue(t.slice(0, at))}
      <i className="iv-i">{glue(t.slice(at))}</i>
    </>
  );
}

/** Monogramme : les initiales sous une petite arche. */
const Mono = ({ ini, className = "" }: { ini: string; className?: string }) => (
  <span className={`iv-mono ${className}`} aria-hidden>
    <span>{ini}</span>
  </span>
);

function Head({ kicker, title, center = false, className = "" }: { kicker?: string; title?: string; center?: boolean; className?: string }) {
  if (!kicker && !title) return null;
  return (
    <div className={`iv-head ${center ? "iv-head-c" : ""} ${className}`}>
      {kicker && (
        <p {...rv("up")} className="iv-kicker">
          {kicker}
        </p>
      )}
      {title && (
        <h2 {...rv("up", 70)} className="iv-h2">
          <Tail text={title} />
        </h2>
      )}
    </div>
  );
}

/** Taille d'une valeur posée dans un médaillon, selon sa longueur. */
const fit = (v: string) => (v.length <= 3 ? "iv-fit-1" : v.length <= 5 ? "iv-fit-2" : v.length <= 10 ? "iv-fit-3" : "iv-fit-4");

/** Univers « Ivoire sensoriel » : ivoire, nude et rose poudré, photos en arche, médaillons ovales, boutons pilule. */
export function Ivoire({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email?.trim() ?? "";
  const city = c.contact.city;
  const ini = initials(c.businessName);
  const open = hoursSummary(c).filter((h) => h.hours !== "Fermé");
  const address = fullAddress(c);
  const len = c.title.length;
  const h1Size = len <= 16 ? "iv-h1-a" : len <= 30 ? "iv-h1-b" : len <= 46 ? "iv-h1-c" : "iv-h1-d";

  // Les rubriques deviennent des arches ; une rubrique unique et longue est répartie sur plusieurs arches.
  const lone = ctx.groups.length === 1 ? ctx.groups[0] : null;
  const arches: { name: string; items: ServiceItem[] }[] = [];
  if (lone && lone.items.length > 4) {
    const n = lone.items.length > 8 ? 3 : 2;
    const size = Math.ceil(lone.items.length / n);
    for (let i = 0; i < lone.items.length; i += size) arches.push({ name: "", items: lone.items.slice(i, i + size) });
  } else arches.push(...ctx.groups);

  // Les sections alternent fond teinté (sable, puis poudré) et ivoire, quel que soit leur ordre.
  let turn = 0;
  const tones = ctx.blocks.map((b) => {
    if (b.type === "booking") return "";
    const t = turn++;
    return t % 2 ? "iv-ivoire" : t % 4 ? "iv-poudre" : "iv-sable";
  });

  const block = (b: SiteBlock, k: number): ReactNode => {
    const tone = tones[k];
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className={`iv-s ${tone} scroll-mt-6`}>
            <div className="iv-wrap">
              <div className="iv-split">
                <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} />
                {b.text && (
                  <p {...rv("up", 120)} className="iv-split-note">
                    {b.text}
                  </p>
                )}
              </div>
              {lone?.name && arches.length > 1 && <p className="iv-rit-over">{lone.name}</p>}
              <div className="iv-rits">
                {arches.map((g, gi) => (
                  <article key={g.name || gi} {...rv("up", (gi % 4) * 90)} className="iv-rit">
                    <div className="iv-arch iv-rit-ph" aria-hidden>
                      <Pic ctx={ctx} i={gi + 1} alt="" sizes="(min-width: 768px) 12vw, 40vw" className="h-full w-full" />
                    </div>
                    {g.name && <h3 className="iv-rit-t">{g.name}</h3>}
                    <ul className="iv-rit-l">
                      {g.items.map((s) => (
                        <li key={s.id}>
                          <p className="iv-rit-n">{s.name}</p>
                          {s.description && <p className="iv-rit-d">{s.description}</p>}
                          {s.price && <p className="iv-rit-p">{s.price}</p>}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="iv-center">
                <a href="#reserver" className="iv-pill iv-pill-dark">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
            </div>
          </section>
        );
      case "feature": {
        const pts = points(b.items);
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className={`iv-wrap iv-feat ${k % 2 ? "iv-feat-rev" : ""}`}>
              <div {...rv("up")} className="iv-feat-ph">
                <span className="iv-feat-halo" aria-hidden />
                <div className="iv-arch iv-feat-arch">
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 40vw, 90vw" className="h-full w-full" />
                  <span className="iv-arch-filet" aria-hidden />
                </div>
              </div>
              <div className="iv-feat-tx">
                <Head kicker={b.kicker} title={b.title} />
                {b.text && (
                  <p {...rv("up", 120)} className="iv-text iv-feat-text">
                    {b.text}
                  </p>
                )}
                {pts.length > 0 && (
                  <ul {...rv("up", 180)} className="iv-pts">
                    {pts.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
                <a {...rv("up", 240)} href="#reserver" className="iv-more iv-feat-cta">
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
        const n = items.length;
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className="iv-wrap">
              <Head kicker={b.kicker} title={b.title} center />
              <div className="iv-plans" style={{ "--cols": Math.min(4, n || 1), "--cols-m": n === 4 ? 2 : Math.min(3, n || 1) } as CSSProperties}>
                {items.map((p, i) => (
                  <article key={p.title} {...rv("up", (i % 4) * 80)} className={`iv-plan ${n === 3 && i === 1 ? "iv-plan-main" : ""}`}>
                    {p.value && (
                      <p className={`iv-oval iv-plan-oval ${fit(p.value)}`}>
                        <span>{p.value}</span>
                      </p>
                    )}
                    <div className="iv-plan-tx">
                      <h3 className="iv-h3">{p.title}</h3>
                      {p.text && <p className="iv-small">{p.text}</p>}
                    </div>
                    {p.points && p.points.length > 0 && (
                      <ul className="iv-pts iv-pts-c iv-plan-pts">
                        {p.points.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    )}
                    <a href="#reserver" className="iv-more iv-plan-cta">
                      {ctx.cta}
                      <IconArrow />
                    </a>
                  </article>
                ))}
              </div>
              {b.text && <p className="iv-note">{b.text}</p>}
            </div>
          </section>
        );
      }
      case "steps": {
        const items = b.items ?? [];
        const n = items.length;
        const cols = n <= 4 ? n || 1 : n <= 6 ? 3 : 4;
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className="iv-wrap">
              <Head kicker={b.kicker} title={b.title} center />
              {b.text && <p className="iv-note iv-note-top">{b.text}</p>}
              <ol className="iv-steps" style={{ "--cols": cols } as CSSProperties}>
                {items.map((s, i) => (
                  <li key={s.title} {...rv("up", (i % cols) * 90)} className={`iv-step ${i < n - 1 ? "iv-step-v" : ""} ${i < n - 1 && i % cols !== cols - 1 ? "iv-step-h" : ""}`}>
                    <span className="iv-step-n" aria-hidden>
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="iv-h3">{s.title}</h3>
                      {s.text && <p className="iv-small">{s.text}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      }
      case "planning": {
        const items = b.items ?? [];
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className="iv-wrap">
              <div className="iv-split">
                <Head kicker={b.kicker} title={b.title} />
                {b.text && (
                  <p {...rv("up", 120)} className="iv-split-note">
                    {b.text}
                  </p>
                )}
              </div>
              <div className="iv-days" style={{ "--per": items.length <= 4 ? items.length || 1 : items.length <= 6 ? 3 : 4 } as CSSProperties}>
                {items.map((d, i) => (
                  <div key={d.title} {...rv("up", (i % 7) * 50)} className="iv-day">
                    <h3 className="iv-day-t">{d.title}</h3>
                    <ul>
                      {(d.points ?? []).map((x) => {
                        const [first, ...rest] = x.split(" · ");
                        return (
                          <li key={x} className={rest.length ? "" : "iv-day-plain"}>
                            {rest.length > 0 && <span className="iv-day-h">{first}</span>}
                            <span>{rest.length > 0 ? rest.join(" · ") : first}</span>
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
      }
      case "facts": {
        const items = b.items ?? [];
        if (!items.length && !b.title) return null;
        return (
          <section key={k} className={`iv-s iv-s-tight ${tone}`}>
            <div className="iv-wrap">
              {b.title ? <Head kicker={b.kicker} title={b.title} center /> : <h2 className="sr-only">En quelques chiffres</h2>}
              <dl className={`iv-facts ${items.length > 3 ? "iv-facts-many" : ""}`}>
                {items.map((f, i) => (
                  <div key={f.title} {...rv("up", (i % 4) * 80)} className="iv-fact">
                    <dt>{f.title}</dt>
                    {f.value && (
                      <dd className={`iv-oval iv-fact-oval ${fit(f.value)}`}>
                        <span>{f.value}</span>
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      }
      case "faq":
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className="iv-wrap iv-faq">
              <div className="iv-faq-side">
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p className="iv-text iv-faq-text">{b.text}</p>}
                <div {...rv("scale", 120)} className="iv-oval iv-faq-ph" aria-hidden>
                  <Pic ctx={ctx} i={4} alt="" sizes="(min-width: 768px) 18vw, 50vw" className="h-full w-full" />
                </div>
              </div>
              <div className="iv-faq-list">
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", (i % 6) * 50)} className="iv-q">
                    <summary>
                      <span className="iv-q-n" aria-hidden>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="iv-q-t">{q.title}</span>
                      <span className="iv-q-mark" aria-hidden />
                    </summary>
                    {q.text && <p className="iv-q-a">{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team": {
        const items = b.items ?? [];
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className="iv-wrap">
              <Head kicker={b.kicker} title={b.title} center />
              {b.text && <p className="iv-note iv-note-top">{b.text}</p>}
              <ul className="iv-team">
                {items.map((m, i) => (
                  <li key={m.title} {...rv("up", (i % 4) * 80)} className="iv-mate">
                    <span className="iv-oval iv-mate-oval" aria-hidden>
                      <span>{initials(m.title)}</span>
                    </span>
                    <div>
                      <h3 className="iv-h3">{m.title}</h3>
                      {m.value && <p className="iv-kicker iv-mate-role">{m.value}</p>}
                      {m.text && <p className="iv-small">{m.text}</p>}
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
          <section key={k} className={`iv-s ${tone}`}>
            <div className={`iv-wrap iv-zone ${places.length ? "" : "iv-zone-solo"}`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && (
                  <p {...rv("up", 120)} className="iv-text iv-zone-text">
                    {b.text}
                  </p>
                )}
                <a {...rv("up", 180)} href="#reserver" className="iv-more iv-feat-cta">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
              {places.length > 0 && (
                <div {...rv("up", 100)} className="iv-niche iv-zone-niche">
                  <IconPin className="iv-niche-ico" />
                  <ul className="iv-zone-l">
                    {places.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const shots = ctx.photos.slice(1, 6);
        if (!shots.length) return null;
        return (
          <section key={k} className={`iv-s ${tone}`}>
            <div className="iv-wrap">
              <Head kicker={b.kicker} title={b.title} center />
              {b.text && <p className="iv-note iv-note-top">{b.text}</p>}
              <div className={`iv-gal ${shots.length % 2 ? "iv-gal-odd" : ""}`}>
                {shots.map((_, i) => (
                  <figure key={i} {...rv("up", i * 70)} className="iv-gal-f">
                    <div className="iv-arch iv-gal-ph">
                      <Pic ctx={ctx} i={i + 1} sizes="(min-width: 768px) 20vw, 60vw" className="h-full w-full" />
                    </div>
                    {b.items?.[i]?.title && <figcaption>{b.items[i].title}</figcaption>}
                  </figure>
                ))}
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="iv-s iv-book scroll-mt-0">
            <div className="iv-wrap">
              <div className="iv-book-head">
                <span className="iv-orn" aria-hidden />
                <p {...rv("up")} className="iv-kicker">
                  {b.kicker ?? c.businessName}
                </p>
                <h2 {...rv("up", 70)} className="iv-h2 iv-h2-xl">
                  <Tail text={b.title ?? ctx.cta} />
                </h2>
                {b.text && (
                  <p {...rv("up", 120)} className="iv-book-text">
                    {b.text}
                  </p>
                )}
              </div>
              <div {...rv("up", 140)} className="iv-book-form">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
              </div>
              {(phone || open.length > 0) && (
                <div className="iv-book-foot">
                  {phone && (
                    <a href={telHref(phone)} className="iv-pill iv-pill-pale">
                      <IconPhone />
                      <span className="tabular-nums">{phone}</span>
                    </a>
                  )}
                  {open[0] && (
                    <p>
                      {open[0].days} · {open[0].hours}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-ivoire">
      <header className="iv-top flex min-h-[min(var(--vh,100svh),60rem)] flex-col">
        <div className="iv-wrap iv-nav">
          {phone ? (
            <a href={telHref(phone)} className="iv-ico iv-nav-ico" aria-label={`Appeler le ${phone}`}>
              <IconPhone />
            </a>
          ) : (
            <span className="iv-nav-ico" aria-hidden />
          )}
          <p className="iv-brand">
            <Mono ini={ini} />
            <span className="iv-brand-n">
              {c.businessName}
              <span className="iv-dot" aria-hidden>
                .
              </span>
            </span>
          </p>
          <a href="#infos" className="iv-ico iv-nav-ico" aria-label="Infos pratiques">
            <IconPin />
          </a>
          <div className="iv-nav-row">
            <nav className="iv-nav-l" aria-label="Navigation">
              <a href="#offre" className="iv-link">
                {ctx.offerTitle}
              </a>
              <a href="#infos" className="iv-link iv-nav-wide">
                Infos pratiques
              </a>
            </nav>
            <div className="iv-nav-r">
              {phone && (
                <a href={telHref(phone)} className="iv-link iv-nav-wide tabular-nums">
                  {phone}
                </a>
              )}
              <a href="#reserver" className="iv-pill iv-pill-line iv-pill-s">
                {ctx.cta}
              </a>
            </div>
          </div>
        </div>

        <div className="iv-wrap iv-hero">
          <div className="iv-hero-t">
            <p className="iv-kicker iv-fade">
              {c.activity}
              {city && ` · ${city}`}
            </p>
            <h1 className={`iv-h1 ${h1Size}`} data-model-title>
              <Tail text={c.title} />
            </h1>
          </div>
          <div className="iv-hero-a iv-fade" style={{ animationDelay: "150ms" }}>
            <div className="iv-arch iv-hero-arch">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 34vw, 90vw" className="iv-hero-img h-full w-full" />
              <span className="iv-arch-filet" aria-hidden />
            </div>
            <span className="iv-oval iv-seal" aria-hidden>
              <span>{ini}</span>
            </span>
          </div>
          <div className="iv-hero-x iv-fade" style={{ animationDelay: "300ms" }}>
            {ctx.tagline && <p className="iv-lead">{ctx.tagline}</p>}
            <div className="iv-hero-cta">
              <a href="#reserver" className="iv-pill iv-pill-dark">
                {ctx.cta}
                <IconArrow />
              </a>
              <a href="#offre" className="iv-more">
                {ctx.ctaMore}
              </a>
            </div>
            {(open.length > 0 || address) && (
              <dl className="iv-hero-meta">
                {open.length > 0 && (
                  <div>
                    <dt className="sr-only">Horaires</dt>
                    {open.slice(0, 2).map((h) => (
                      <dd key={h.days}>
                        {h.days} · {h.hours}
                      </dd>
                    ))}
                  </div>
                )}
                {address && (
                  <div>
                    <dt className="sr-only">Adresse</dt>
                    <dd>{address}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </div>
      </header>

      <section className="iv-s iv-ivoire iv-intro-s">
        <div className="iv-wrap iv-intro">
          <div {...rv("up")} className="iv-intro-ph">
            <div className="iv-intro-img">
              <Pic ctx={ctx} i={2} sizes="(min-width: 768px) 40vw, 90vw" className="h-full w-full" />
            </div>
            <div className="iv-oval iv-intro-oval" aria-hidden>
              <Pic ctx={ctx} i={3} alt="" sizes="(min-width: 768px) 14vw, 36vw" className="h-full w-full" />
            </div>
          </div>
          <div className="iv-intro-tx">
            <h2 {...rv("up")} className="iv-kicker">
              {c.businessName}
            </h2>
            <div {...rv("up", 80)} className="iv-intro-p">
              <Paragraphs text={c.intro} />
            </div>
            <p {...rv("up", 140)} className="iv-sign" aria-hidden>
              <Mono ini={ini} />
            </p>
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="iv-s iv-ivoire scroll-mt-0">
        <div className="iv-wrap">
          <Head kicker={c.businessName} title="Infos pratiques" center />
          <div className="iv-infos">
            <div {...rv("up")} className="iv-info">
              <h3 className="iv-h3">Horaires</h3>
              <HoursList c={c} className="iv-hours" rowClass="iv-hrow" />
              {!c.hoursConfirmed && !c.fictitious && <p className="iv-fine">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div {...rv("up", 80)} className="iv-niche iv-info-niche">
              <IconPin className="iv-niche-ico" />
              <h3 className="iv-h3">Accès</h3>
              <address>
                {c.contact.address}
                {c.contact.address && <br />}
                {c.contact.postalCode} {city}
              </address>
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="iv-pill iv-pill-line iv-pill-s">
                Voir l&apos;itinéraire
              </a>
            </div>
            <div {...rv("up", 160)} className="iv-info iv-info-contact">
              <h3 className="iv-h3">Contact</h3>
              {(phone || email) && (
                <ul>
                  {phone && (
                    <li>
                      <a href={telHref(phone)} className="iv-tel tabular-nums">
                        {phone}
                      </a>
                    </li>
                  )}
                  {email && (
                    <li>
                      <a href={`mailto:${email}`} className="iv-mail">
                        {email}
                      </a>
                    </li>
                  )}
                </ul>
              )}
              <a href="#reserver" className="iv-pill iv-pill-dark">
                {ctx.cta}
                <IconArrow />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="iv-foot">
        <div className="iv-wrap">
          <Mono ini={ini} />
          <p className="iv-foot-n">
            {c.businessName}
            <span className="iv-dot" aria-hidden>
              .
            </span>
          </p>
          <p className="iv-kicker iv-foot-k">
            {c.activity}
            {city && ` · ${city}`}
          </p>
          <FictitiousNote c={c} />
        </div>
      </footer>
    </div>
  );
}
