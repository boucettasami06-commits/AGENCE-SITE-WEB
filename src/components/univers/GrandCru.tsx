import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconArrow, IconPhone, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

const wrap = "mx-auto w-full max-w-[85rem] px-5 @3xl:px-10";

/** Mots ignorés pour le monogramme. */
const SKIP = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "l", "d"]);
/** Petits mots qui ne terminent jamais la première moitié d'un titre. */
const SOFT = new Set([...SKIP, "un", "une", "à", "en", "sur", "pour", "par", "avec", "sous", "dans", "vos", "nos", "votre", "notre", "&"]);

/** Initiales du monogramme : « Chez Marguerite & Fils » → MF. */
function initials(name: string, max = 2): string {
  const words = name
    .split(/[\s\-–—·]+/)
    .map((w) => w.replace(/^[ldLD]['’]/, "").replace(/^[^\p{L}\p{N}]+/u, ""))
    .filter(Boolean);
  const kept = words.filter((w) => !SKIP.has(w.toLowerCase()));
  return (kept.length ? kept : words)
    .slice(0, max)
    .map((w) => Array.from(w)[0].toUpperCase())
    .join("");
}

/** Coupe un titre en deux temps : le premier en romain, le second en italique doré. */
function split(text: string): [string, string] {
  const t = text.trim();
  const cut = Math.max(t.lastIndexOf(", "), t.lastIndexOf(" : "), t.lastIndexOf(" – "), t.lastIndexOf(" — "));
  if (cut >= 4 && t.length - cut > 4) {
    const at = t[cut] === "," ? cut + 1 : cut + 2;
    return [t.slice(0, at).trim(), t.slice(at).trim()];
  }
  const w = t.split(/\s+/);
  if (w.length < 2) return [t, ""];
  const soft = (x: string) => SOFT.has(x.toLowerCase());
  let k = Math.max(1, Math.floor(w.length / 2));
  while (k > 1 && soft(w[k - 1])) k--;
  if (soft(w[k - 1]) && k + 1 < w.length) k++;
  return [w.slice(0, k).join(" "), w.slice(k).join(" ")];
}

/** Un prix ne se coupe pas entre le nombre et son unité. */
const tidy = (price: string) => price.replace(/(\d) (?=\d{3}\b)/g, "$1\u202f").replace(/ (?=[€%])/g, "\u00a0");

const no = (n: number) => `N° ${String(n).padStart(2, "0")}`;

/** Médaillon au monogramme : le sceau de la maison. */
const Seal = ({ text, className = "" }: { text: string; className?: string }) => (
  <span className={`gc-seal ${className}`} aria-hidden>
    <span>{text}</span>
  </span>
);

/** Filet au losange. */
const Filet = ({ className = "" }: { className?: string }) => <span className={`gc-filet ${className}`} aria-hidden />;

function Title({ text, stack = false }: { text: string; stack?: boolean }) {
  const [a, b] = split(text);
  return (
    <>
      {a}
      {b && (
        <>
          {" "}
          <span className={`gc-it ${stack ? "block" : ""}`}>{b}</span>
        </>
      )}
    </>
  );
}

function Head({ n, kicker, title, center = false }: { n?: number; kicker?: string; title?: string; center?: boolean }) {
  // Sans titre, la ligne du numéro tient lieu de titre de section.
  const Line = title ? "p" : "h2";
  return (
    <div className={center ? "text-center" : ""}>
      {(n || kicker) && (
        <Line {...rv("up")} className="gc-caps gc-hl">
          {n ? no(n) : null}
          {n && kicker ? <span className="gc-dot" aria-hidden /> : null}
          {kicker}
        </Line>
      )}
      {title && (
        <h2 {...rv("up", 70)} className="gc-h2 mt-5">
          <Title text={title} />
        </h2>
      )}
    </div>
  );
}

/** Largeurs (sur douze colonnes) des tirages de la galerie, selon leur nombre. */
const SPANS: Record<number, number[]> = { 1: [12], 2: [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7], 5: [7, 5, 4, 4, 4], 6: [7, 5, 3, 3, 3, 3] };

/**
 * Grand cru : vert bouteille, ivoire et or. Une photo encadrée, un titre à cheval sur le cadre, une mention verticale,
 * des étiquettes à double filet pour les prestations, des numéros façon cuvée, et un « caveau » sombre pour réserver.
 */
/** Métiers du vin : le pointeur de la souris devient une grappe de raisin (ordinateur seulement). */
const VIGNE = new Set(["domaine-viticole", "bar-a-vin"]);

export function GrandCru({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const city = c.contact.city.trim();
  const mono = initials(c.businessName);
  const open = hoursSummary(c).filter((h) => h.hours !== "Fermé");
  const address = fullAddress(c);
  const place = [c.activity, city].filter(Boolean).join(" · ");

  // Taille du titre d'ouverture : la plus longue des deux lignes doit tenir dans le cadre.
  const [ta, tb] = split(c.title);
  const longest = Math.max(ta.length, tb.length, 1);
  const titleVars = {
    "--d": Math.min(10.5, Math.max(4.4, 150 / longest)).toFixed(2),
    "--m": c.title.length <= 24 ? 13 : c.title.length <= 44 ? 11 : 9.6,
  } as CSSProperties;

  // Sections réellement affichées (une section sans contenu ne laisse pas de bloc vide).
  const shown = ctx.blocks.filter((b) => {
    switch (b.type) {
      case "plans":
      case "steps":
      case "planning":
      case "facts":
      case "faq":
      case "team":
        return (b.items?.length ?? 0) > 0;
      case "zone":
        return Boolean(b.text) || points(b.items).length > 0;
      case "gallery":
        return ctx.photos.length > 0;
      default:
        return true;
    }
  });
  if (!shown.some((b) => b.type === "booking")) shown.push({ type: "booking", mode: "contact" });

  // Alternance vert profond / ivoire : les étiquettes et le caveau imposent le vert, les chiffres l'ivoire, le reste alterne.
  const tones: ("i" | "d")[] = [];
  for (const b of shown) {
    const prev = tones.at(-1) ?? "i";
    tones.push(b.type === "offer" || b.type === "booking" ? "d" : b.type === "facts" ? "i" : prev === "i" ? "d" : "i");
  }

  const block = (b: SiteBlock, k: number): ReactNode => {
    const n = k + 2;
    const tone = `gc-${tones[k]}`;
    const flip = tones[k] === "i" ? "gc-d" : "gc-i";
    switch (b.type) {
      case "offer": {
        const g = ctx.groups.length;
        return (
          <section key={k} id="offre" className="gc-sec gc-d scroll-mt-6">
            <div className={wrap}>
              <Head n={n} kicker={b.kicker} title={b.title ?? ctx.offerTitle} center />
              {g > 0 && (
                <div className={`gc-labels mt-14 @3xl:mt-20 ${g === 1 ? "gc-labels-1" : g === 2 || g === 4 ? "gc-labels-2" : ""}`}>
                  {ctx.groups.map((grp, gi) => (
                    <article key={grp.name || gi} {...rv("up", gi * 90)} className="gc-label gc-i">
                      <div className="gc-label-in">
                        <Seal text={mono} className="gc-seal-lg" />
                        <p className="gc-caps gc-quiet mt-6">
                          {no(gi + 1)}
                          {g > 1 && ` / ${String(g).padStart(2, "0")}`}
                        </p>
                        {grp.name && <h3 className="gc-label-name mt-2">{grp.name}</h3>}
                        <Filet className="mt-6" />
                        <ul className="gc-list">
                          {grp.items.map((s) => (
                            <li key={s.id}>
                              <div className="flex items-baseline gap-3">
                                <span className="gc-item">{s.name}</span>
                                <span className="gc-leader" aria-hidden />
                                {s.price && <span className="gc-price">{tidy(s.price)}</span>}
                              </div>
                              {s.description && <p className="gc-desc">{s.description}</p>}
                            </li>
                          ))}
                        </ul>
                        <p className="gc-caps gc-quiet gc-label-foot">{city || c.businessName}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {b.text && <p className="gc-note mx-auto mt-12 max-w-2xl text-center">{b.text}</p>}
              <div className="mt-10 text-center">
                <a href="#reserver" className="gc-btn gc-btn-gold">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
            </div>
          </section>
        );
      }
      case "feature": {
        const pts = points(b.items);
        const right = k % 2 === 1;
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={`${wrap} grid items-center gap-14 @3xl:grid-cols-12 @3xl:gap-10`}>
              <figure {...rv("up")} className={`gc-plate @3xl:col-span-6 ${right ? "@3xl:order-2 @3xl:col-start-7" : ""}`}>
                <div className="gc-pp">
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/5] w-full @3xl:aspect-[5/6]" />
                </div>
                <figcaption className={`gc-tag gc-tag-corner ${flip} ${right ? "gc-tag-left" : ""}`}>
                  <span className="gc-tag-in">
                    <span className="gc-tag-no">{no(n)}</span>
                    <span className="gc-caps gc-quiet">{b.kicker ?? c.businessName}</span>
                  </span>
                </figcaption>
              </figure>
              <div className={`@3xl:col-span-5 ${right ? "@3xl:order-1 @3xl:col-start-1" : "@3xl:col-start-8"}`}>
                <Filet className="gc-filet-left" />
                {b.title && (
                  <h2 {...rv("up", 70)} className="gc-h2 mt-7">
                    <Title text={b.title} />
                  </h2>
                )}
                {b.text && (
                  <p {...rv("up", 120)} className="gc-body mt-7">
                    {b.text}
                  </p>
                )}
                {pts.length > 0 && (
                  <ul {...rv("up", 180)} className="gc-points mt-8">
                    {pts.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
                <a href="#reserver" className="gc-link mt-8">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
            </div>
          </section>
        );
      }
      case "plans":
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={wrap}>
              <Head n={n} kicker={b.kicker} title={b.title} center />
              <ol className="gc-rows mt-14 @3xl:mt-20">
                {(b.items ?? []).map((p, i) => (
                  <li key={p.title} {...rv("up", i * 80)} className="gc-row">
                    <span className="gc-row-no" aria-hidden>
                      {no(i + 1)}
                    </span>
                    <div className="gc-row-main">
                      <h3 className="gc-row-name">{p.title}</h3>
                      {p.text && <p className="gc-body mt-3">{p.text}</p>}
                    </div>
                    {p.points && p.points.length > 0 ? (
                      <ul className="gc-points gc-row-points">
                        {p.points.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="gc-row-points" aria-hidden />
                    )}
                    <div className="gc-row-end">
                      {p.value && (
                        <p className={`gc-tag ${flip}`}>
                          <span className="gc-tag-in gc-row-price">{tidy(p.value)}</span>
                        </p>
                      )}
                      <a href="#reserver" className="gc-link" aria-label={`${ctx.cta} : ${p.title}`}>
                        {ctx.cta}
                        <IconArrow />
                      </a>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      case "steps": {
        const items = b.items ?? [];
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={wrap}>
              <Head n={n} kicker={b.kicker} title={b.title} center />
              <ol className="gc-steps mt-14 @3xl:mt-20" style={{ "--n": Math.min(4, items.length) } as CSSProperties}>
                {items.map((s, i) => (
                  <li key={s.title} {...rv("up", i * 90)} className="gc-step">
                    <span className="gc-step-no" aria-hidden>
                      {i + 1}
                    </span>
                    <h3 className="gc-step-name">{s.title}</h3>
                    {s.text && <p className="gc-body mt-3">{s.text}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      }
      case "planning":
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={`${wrap} max-w-[68rem]`}>
              <Head n={n} kicker={b.kicker} title={b.title} center />
              <div className="gc-week mt-14 @3xl:mt-16">
                {(b.items ?? []).map((d, i) => (
                  <div key={d.title} {...rv("up", i * 50)} className="gc-day">
                    <h3 className="gc-day-name">{d.title}</h3>
                    <ul className="gc-day-list">
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        const label = rest.join(" · ");
                        return (
                          <li key={x}>
                            {label && <span className="gc-time">{time}</span>}
                            <span>{label || time}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              {b.text && <p className="gc-note mx-auto mt-8 max-w-2xl text-center">{b.text}</p>}
            </div>
          </section>
        );
      case "facts":
        return (
          <section key={k} className={`gc-sec gc-sec-s ${tone}`}>
            <div className={wrap}>
              {b.title ? <Head n={n} kicker={b.kicker} title={b.title} center /> : <h2 className="sr-only">{b.kicker ?? "En quelques chiffres"}</h2>}
              <dl className={`gc-facts ${b.title ? "mt-14" : ""}`} style={{ "--n": Math.min(4, b.items?.length ?? 1) } as CSSProperties}>
                {(b.items ?? []).map((f, i) => (
                  <div key={f.title} {...rv("up", i * 80)} className="gc-fact">
                    <dd className="gc-fact-v">{f.value}</dd>
                    <Filet className="my-4" />
                    <dt className="gc-caps gc-quiet">{f.title}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      case "faq":
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={`${wrap} grid gap-12 @3xl:grid-cols-12 @3xl:gap-10`}>
              <div className="@3xl:col-span-4">
                <Head n={n} kicker={b.kicker} title={b.title} />
                {b.text && <p className="gc-body mt-6">{b.text}</p>}
              </div>
              <div className="gc-faqs @3xl:col-span-7 @3xl:col-start-6">
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)} className="gc-faq">
                    <summary>
                      <span className="gc-faq-no" aria-hidden>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="gc-faq-q">{q.title}</span>
                      <span className="gc-faq-mark" aria-hidden />
                    </summary>
                    {q.text && <p className="gc-body gc-faq-a">{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team": {
        const items = b.items ?? [];
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={wrap}>
              <Head n={n} kicker={b.kicker} title={b.title} center />
              <ul className="gc-team mt-14 @3xl:mt-20" style={{ "--n": Math.min(4, items.length) } as CSSProperties}>
                {items.map((m, i) => (
                  <li key={m.title} {...rv("up", i * 80)} className="gc-member">
                    <Seal text={initials(m.title)} className="gc-seal-xl" />
                    <div className="min-w-0">
                      <h3 className="gc-member-name">{m.title}</h3>
                      {m.value && <p className="gc-caps gc-hl mt-2">{m.value}</p>}
                      {m.text && <p className="gc-body mt-4">{m.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      }
      case "zone": {
        const pts = points(b.items);
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={`${wrap} text-center`}>
              <Head n={n} kicker={b.kicker} title={b.title} center />
              {b.text && (
                <p {...rv("up", 120)} className="gc-body mx-auto mt-7 max-w-2xl">
                  {b.text}
                </p>
              )}
              {pts.length > 0 && (
                <ul {...rv("up", 160)} className="gc-places mt-12 @3xl:mt-16">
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
        const count = Math.min(6, Math.max(1, ctx.photos.length - 1));
        const spans = SPANS[count];
        return (
          <section key={k} className={`gc-sec ${tone}`}>
            <div className={wrap}>
              <Head n={n} kicker={b.kicker} title={b.title} center />
            </div>
            <ul className="gc-gallery mt-12 @3xl:mt-20">
              {spans.map((s, i) => {
                const caption = b.items?.[i]?.title;
                return (
                  <li key={i} className={`gc-print gc-print-${s}`} style={{ "--span": s } as CSSProperties}>
                    <figure>
                      <div className="gc-pp">
                        <Pic ctx={ctx} i={i + 1} sizes={s >= 7 ? "(min-width: 768px) 60vw, 80vw" : "(min-width: 768px) 34vw, 80vw"} className="gc-print-img" />
                      </div>
                      <figcaption>
                        <span className="gc-print-no" aria-hidden>
                          {no(i + 1)}
                        </span>
                        {caption && <span className="gc-caps gc-quiet">{caption}</span>}
                      </figcaption>
                    </figure>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className="gc-sec gc-d gc-cave scroll-mt-0">
            <div className={wrap}>
              <div className="grid gap-14 @3xl:grid-cols-12 @3xl:gap-10">
                <div className="@3xl:col-span-6">
                  <p {...rv("up")} className="gc-caps gc-hl">
                    {no(n)}
                    <span className="gc-dot" aria-hidden />
                    {b.kicker ?? c.businessName}
                  </p>
                  <h2 {...rv("up", 70)} className="gc-h2 gc-h2-xl mt-6">
                    <Title text={b.title ?? ctx.cta} stack />
                  </h2>
                  <Filet className="gc-filet-left mt-10 @3xl:mt-14" />
                  {b.text && (
                    <p {...rv("up", 120)} className="gc-body mt-7 max-w-md">
                      {b.text}
                    </p>
                  )}
                  {phone && (
                    <a {...rv("up", 180)} href={telHref(phone)} className="gc-phone mt-9">
                      <span className="gc-callbtn" aria-hidden>
                        <IconPhone />
                      </span>
                      {phone}
                    </a>
                  )}
                  {open.length > 0 && (
                    <ul className="gc-open-list mt-9">
                      {open.map((h) => (
                        <li key={h.days}>
                          <span className="gc-caps gc-hl">{h.days}</span>
                          <span>{h.hours}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div {...rv("up", 100)} className="gc-form gc-dlabel self-start @3xl:col-span-6 @3xl:col-start-7 @5xl:col-span-5 @5xl:col-start-8">
                  <div className="gc-dlabel-in">
                    <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className={`u-grandcru gc-d${VIGNE.has(ctx.trade?.id ?? "") ? " gc-vigne" : ""}`}>
      <header className="gc-open flex min-h-[min(var(--vh,100svh),66rem)] flex-col">
        <nav aria-label="Navigation principale">
          <div className={`${wrap} flex items-center justify-between gap-4 py-4 @3xl:py-7`}>
            <div className="flex min-w-0 items-center gap-3.5 @3xl:gap-4">
              <Seal text={mono} />
              <p className="min-w-0">
                <span className="gc-brand">{c.businessName}</span>
                {(city || c.activity) && <span className="gc-caps gc-hl gc-brand-sub">{city || c.activity}</span>}
              </p>
            </div>
            <div className="gc-navlinks">
              <a href="#offre">{ctx.offerTitle}</a>
              <a href="#infos">Infos pratiques</a>
              {phone && (
                <a href={telHref(phone)} className="tabular-nums">
                  {phone}
                </a>
              )}
              <a href="#reserver" className="gc-btn gc-btn-line gc-btn-sm">
                {ctx.cta}
              </a>
            </div>
            {phone && (
              <a href={telHref(phone)} className="gc-callbtn gc-nav-call" aria-label={`Appeler le ${phone}`}>
                <IconPhone />
              </a>
            )}
          </div>
          <div className="gc-strip">
            <a href="#offre">{ctx.offerTitle}</a>
            <a href="#infos" className="gc-strip-wide">
              Infos pratiques
            </a>
            <a href="#reserver" className="gc-hl">
              {ctx.cta}
            </a>
          </div>
        </nav>

        <div className={`${wrap} gc-stage`} style={titleVars}>
          <div className="gc-frame-wrap">
            <figure className="gc-frame">
              <Pic ctx={ctx} i={0} eager sizes="(min-width: 1440px) 1360px, 100vw" className="gc-frame-img" />
            </figure>
            {place && <p className="gc-vert gc-caps gc-hl">{place}</p>}
            <h1 className="gc-h1" data-model-title>
              <Title text={c.title} stack />
            </h1>
          </div>
          <div className="gc-under">
            {ctx.tagline && <p className="gc-body max-w-[32.5rem]">{ctx.tagline}</p>}
            <div className="flex flex-wrap gap-3.5">
              <a href="#reserver" className="gc-btn gc-btn-gold">
                {ctx.cta}
              </a>
              <a href="#offre" className="gc-btn gc-btn-line">
                {ctx.ctaMore}
              </a>
            </div>
          </div>
        </div>
      </header>

      <section className="gc-sec gc-i">
        <div className={`${wrap} grid items-center gap-14 @3xl:grid-cols-12 @3xl:gap-10`}>
          <div className="@3xl:col-span-7">
            <h2 {...rv("up")} className="gc-caps gc-hl">
              {no(1)}
              <span className="gc-dot" aria-hidden />
              {c.businessName}
            </h2>
            <div {...rv("up", 80)} className="gc-intro mt-7">
              <Paragraphs text={c.intro} />
            </div>
            {(open[0] || address || phone) && (
              <dl className="gc-keys mt-12 @3xl:mt-16">
                {open[0] && (
                  <div>
                    <dd>
                      {open[0].days} · {open[0].hours}
                    </dd>
                    <dt className="gc-caps gc-quiet">Horaires</dt>
                  </div>
                )}
                {address && (
                  <div>
                    <dd>{address}</dd>
                    <dt className="gc-caps gc-quiet">Adresse</dt>
                  </div>
                )}
                {phone && (
                  <div>
                    <dd>
                      <a href={telHref(phone)} className="tabular-nums">
                        {phone}
                      </a>
                    </dd>
                    <dt className="gc-caps gc-quiet">Téléphone</dt>
                  </div>
                )}
              </dl>
            )}
          </div>
          <figure {...rv("up", 120)} className="gc-pp @3xl:col-span-4 @3xl:col-start-9">
            <Pic ctx={ctx} i={3} sizes="(min-width: 768px) 34vw, 100vw" className="aspect-[4/5] w-full @3xl:aspect-[3/4]" />
          </figure>
        </div>
      </section>

      {shown.map(block)}

      <section id="infos" className="gc-sec gc-d gc-infos scroll-mt-6">
        <div className={wrap}>
          <div {...rv("up")} className="gc-label gc-i gc-back">
            <div className="gc-label-in">
              <Seal text={mono} className="gc-seal-lg" />
              <p className="gc-caps gc-quiet mt-6">{no(shown.length + 2)}</p>
              <h2 className="gc-label-name mt-2">Infos pratiques</h2>
              <Filet className="mt-6" />
              <div className="gc-back-grid">
                <div>
                  <h3 className="gc-caps gc-hl">Horaires</h3>
                  <HoursList c={c} className="gc-hours mt-4" rowClass="gc-hours-row" />
                  {!c.hoursConfirmed && !c.fictitious && <p className="gc-small mt-3">Horaires indicatifs, à confirmer par téléphone.</p>}
                </div>
                <div>
                  <h3 className="gc-caps gc-hl">Accès</h3>
                  <address className="gc-address mt-5 not-italic">
                    {c.contact.address}
                    {c.contact.address && <br />}
                    {c.contact.postalCode} {c.contact.city}
                  </address>
                  <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="gc-link mt-4">
                    Voir l&apos;itinéraire
                    <IconArrow />
                  </a>
                </div>
                <div>
                  <h3 className="gc-caps gc-hl">Contact</h3>
                  <ul className="gc-contact mt-4">
                    {phone && (
                      <li>
                        <a href={telHref(phone)} className="gc-contact-tel tabular-nums">
                          {phone}
                        </a>
                      </li>
                    )}
                    {c.contact.email && (
                      <li>
                        <a href={`mailto:${c.contact.email}`} className="break-all">
                          {c.contact.email}
                        </a>
                      </li>
                    )}
                  </ul>
                  <a href="#reserver" className="gc-btn gc-btn-ink mt-6">
                    {ctx.cta}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="gc-foot">
        <div className={`${wrap} flex flex-col items-center gap-5 pt-12 pb-28 text-center @3xl:flex-row @3xl:justify-between @3xl:pb-12 @3xl:text-left`}>
          <div className="flex flex-col items-center gap-4 @3xl:flex-row">
            <Seal text={mono} />
            <p>
              <span className="gc-brand">{c.businessName}</span>
              {place && <span className="gc-caps gc-brand-sub gc-quiet">{place}</span>}
            </p>
          </div>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
