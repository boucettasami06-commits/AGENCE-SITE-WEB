import type { CSSProperties, ReactNode } from "react";
import type { BlockType, SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

const wrap = "u-velours-wrap";
const num = (n: number) => String(n).padStart(2, "0");

const ROMAN: [number, string][] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];
function roman(n: number) {
  let out = "";
  for (const [v, s] of ROMAN)
    while (n >= v) {
      out += s;
      n -= v;
    }
  return out;
}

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

/** Petits mots de liaison : ils restent attachés au mot qui les suit dans la partie en italique. */
const LINK = new Set(["le", "la", "les", "de", "du", "des", "un", "une", "en", "et", "&", "à", "au", "aux", "sur", "par", "pour", "sans", "avec", "chez", "nos", "vos", "mon", "ma", "mes", "son", "sa", "ses"]);

/** Coupe un titre en deux : le début reste en romain, la fin passe en italique colorée. Rien n'est écrit en dur. */
function cut(text: string): [string, string] {
  const t = text.trim();
  const m = /^(.{3,}?)(,|\s[:—–])\s+(.{3,})$/.exec(t);
  if (m && m[3].length <= t.length * 0.64) return [m[1] + (m[2] === "," ? "," : m[2]), m[3]];
  const words = t.split(/\s+/);
  if (words.length < 2) {
    const a = /^(\p{L}{1,2}['’])(.{3,})$/u.exec(t);
    return a ? [a[1], a[2]] : [t, ""];
  }
  let k = words.length - 1;
  if (k > 1 && LINK.has(words[k - 1].toLowerCase())) k--;
  return [words.slice(0, k).join(" "), words.slice(k).join(" ")];
}

/** Titre en deux temps : « Début, <em>fin en italique</em> ». `stack` place la fin sur sa propre ligne, en retrait. */
function Title({ text, stack = false }: { text: string; stack?: boolean }) {
  const [a, b] = cut(text);
  if (!b) return <>{a}</>;
  return (
    <>
      {a}
      {/['’]$/.test(a) ? "" : " "}
      <em className={stack ? "u-velours-stack" : undefined}>{b}</em>
    </>
  );
}

/** Nom d'une personne : prénom, puis nom en italique sur la ligne suivante. */
function Name({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <>{text}</>;
  return (
    <>
      {words.slice(0, -1).join(" ")} <em className="u-velours-stack">{words.at(-1)}</em>
    </>
  );
}

/** Longueur de la plus longue ligne quand le nom est réparti au mieux sur deux lignes. */
function twoLines(words: string[]) {
  const total = words.join(" ").length;
  if (words.length < 2 || total <= 9) return total;
  let best = total;
  for (let i = 1; i < words.length; i++) best = Math.min(best, Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length));
  return best;
}

/** Libellé par défaut d'une section sans surtitre. */
const LABEL: Record<BlockType, string> = {
  offer: "Prestations",
  feature: "À la une",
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

/** Sur-titre de la réservation, selon l'action proposée. */
const ACTION: Record<string, string> = {
  table: "Réservation",
  rdv: "Rendez-vous",
  devis: "Devis",
  sejour: "Séjour",
  essai: "Essai",
  commande: "Commande",
  estimation: "Estimation",
  contact: "Contact",
};

function Logo({ name }: { name: string }) {
  return (
    <span className="u-velours-logo" aria-hidden>
      {monogram(name)}
    </span>
  );
}

const Arrow = () => <i className="u-velours-arrow" aria-hidden />;

const IconMail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="1.5" />
    <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
  </svg>
);

/** Sur-titre à filet à gauche, numéro en italique à droite, filet pleine largeur dessous. */
function Head({ n, label }: { n: number; label: string }) {
  return (
    <div className="u-velours-index" {...rv("up")}>
      <p className="u-velours-eyebrow">{label}</p>
      <span className="u-velours-num" aria-hidden>
        {num(n)}
      </span>
    </div>
  );
}

/** Prix d'une formule : le montant en grand, « dès » et « / mois » en petit. */
function Price({ value }: { value: string }) {
  const m = /^(dès|à partir de|de)\s+(.+)$/i.exec(value.trim());
  const rest = m ? m[2] : value.trim();
  const at = rest.search(/\s+(\/|par)\s+/);
  const main = at > 0 ? rest.slice(0, at) : rest;
  const tail = at > 0 ? rest.slice(at).trim() : "";
  return (
    <p className="u-velours-price" data-long={main.length > 9 ? "" : undefined}>
      {m && <small>{m[1].toLowerCase()}</small>}
      <b>{main}</b>
      {tail && <small>{tail}</small>}
    </p>
  );
}

/** Fonds possibles par type de section, par ordre de préférence : deux sections voisines n'ont jamais le même. */
const THEMES: Record<BlockType, string[]> = {
  offer: ["cream", "paper"],
  feature: ["dark", "dark2"],
  plans: ["cream", "paper"],
  steps: ["dark2", "walnut", "dark"],
  planning: ["paper", "cream"],
  facts: ["accent"],
  faq: ["paper", "cream"],
  team: ["walnut", "dark2"],
  zone: ["dark2", "walnut"],
  gallery: ["dark2", "dark"],
  booking: ["dark", "dark2"],
};

/** Colonnes séparées par des filets : nombre de colonnes selon la largeur (étroit, moyen, large). */
const cols = (s: number, m: number, l: number) => ({ "--s": s, "--m": m, "--l": l }) as CSSProperties;

/**
 * Univers « Velours » : brun chaud, crème et laiton. Grandes capitales fines à l'ouverture, titres dont la fin
 * passe en italique colorée, sections numérotées au-dessus d'un filet, aplat de la couleur du site pour les temps forts.
 */
export function Velours({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email.trim();
  const city = c.contact.city.trim();
  const address = fullAddress(c);
  const summary = hoursSummary(c);
  const open = summary.filter((h) => h.hours !== "Fermé");
  const named = ctx.groups.filter((g) => g.name);
  const nPhotos = ctx.photos.length;
  const gallery = ctx.blocks.find((b) => b.type === "gallery");
  const infosNo = ctx.blocks.length + 2;
  const anchor = (b: SiteBlock, k: number) => (b.type === "offer" ? "offre" : b.type === "booking" ? "reserver" : `section-${k + 1}`);

  /** Légende d'une photo : celle que la galerie du site lui donne, quand elle existe. */
  const legend = (i: number) => {
    if (!nPhotos) return "";
    const k = ((i % nPhotos) + nPhotos) % nPhotos;
    return k > 0 ? (gallery?.items?.[k - 1]?.title ?? "") : "";
  };
  const figure = (i: number, className: string, ratio: string, sizes: string, delay = 0) => (
    <figure className={className} {...rv("up", delay)}>
      <div className={`u-velours-photo ${ratio}`}>
        <Pic ctx={ctx} i={i} sizes={sizes} className="absolute inset-0 h-full w-full" />
      </div>
      {legend(i) && <figcaption className="u-velours-cap">{legend(i)}</figcaption>}
    </figure>
  );

  const nameWords = c.businessName.trim().split(/\s+/).filter(Boolean);
  const megaVars = {
    "--nw": Math.max(5, ...nameWords.map((w) => w.length)),
    "--n2": Math.max(5, twoLines(nameWords)),
    "--na": Math.max(6, c.activity.trim().length),
  } as CSSProperties;

  const paras = c.intro.split(/\n{2,}/).filter(Boolean);
  const lead = paras.length > 1 ? paras[0] : "";
  const body = (lead ? paras.slice(1) : paras).join("\n\n");

  const linked = ctx.blocks.map((b, k) => ({ b, k })).filter(({ b }) => b.title && !["offer", "booking", "facts"].includes(b.type));
  const barMiddle = named.length > 1 ? named.slice(0, 4).map((g) => g.name).join(" · ") : c.activity;

  /* Liens du menu : l'offre et les infos toujours, puis les sections qui tiennent dans la largeur restante. */
  const cost = (t: string) => t.length * 9.9 + 22;
  let room = 1088 - c.businessName.length * 19.2 - ctx.cta.length * 10.4 - (phone ? 60 : 0) - cost(ctx.offerTitle) - cost("Infos pratiques");
  const navExtra = linked
    .filter(({ b }) => ["plans", "planning", "gallery", "team", "faq"].includes(b.type))
    .filter(({ b }) => (room -= cost(b.title ?? "")) >= 0)
    .slice(0, 3);

  /* Fond de chaque section : le premier de sa liste qui diffère du fond précédent.
     Sans section « chiffres », l'aplat de couleur revient au déroulé, au secteur ou à l'équipe. */
  const types = ctx.blocks.map((b) => b.type);
  const flat = types.includes("facts") ? -1 : (["steps", "zone", "team"] as BlockType[]).map((t) => types.indexOf(t)).find((i) => i >= 0) ?? -1;
  const themes: string[] = [];
  ctx.blocks.forEach((b, k) => {
    const prev = k ? themes[k - 1] : "paper";
    themes.push(k === flat ? "accent" : THEMES[b.type].find((t) => t !== prev) ?? THEMES[b.type][0]);
  });

  let features = 0;

  const block = (b: SiteBlock, k: number): ReactNode => {
    const n = k + 2;
    const id = anchor(b, k);
    const label = b.kicker || LABEL[b.type];
    const items = (b.items ?? []).filter((i) => i.title || i.value);
    const sec = `u-velours-sec u-velours-${themes[k]} scroll-mt-0`;
    const motif = (themes[k] === "walnut" || themes[k] === "accent") && <span className="u-velours-motif" aria-hidden />;
    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className={sec}>
            <div className={wrap}>
              <Head n={n} label={label} />
              <div className="u-velours-top">
                <h2 className="u-velours-h-xl" {...rv("up", 60)}>
                  <Title text={b.title ?? ctx.offerTitle} />
                </h2>
                {named.length > 1 && (
                  <nav aria-label={b.title ?? ctx.offerTitle} className="u-velours-toc" {...rv("up", 120)}>
                    {ctx.groups.map(
                      (g, gi) =>
                        g.name && (
                          <a key={g.name} href={`#offre-${gi + 1}`}>
                            <span aria-hidden>{num(gi + 1)}</span>
                            {g.name}
                          </a>
                        ),
                    )}
                  </nav>
                )}
              </div>
              <div className="u-velours-menu">
                {ctx.groups.map((g, gi) => (
                  <div key={g.name || gi} id={`offre-${gi + 1}`} className={`u-velours-menu-group scroll-mt-6 ${g.name ? "" : "is-plain"}`}>
                    {g.name && (
                      <div className="u-velours-menu-head">
                        <span aria-hidden>{num(gi + 1)}</span>
                        <h3>{g.name}</h3>
                      </div>
                    )}
                    <ul className="u-velours-dishes">
                      {g.items.map((s) => (
                        <li key={s.id} className="u-velours-dish" data-long={s.price.length > 12 ? "" : undefined}>
                          <span className="u-velours-dish-name">{s.name}</span>
                          {s.price && <span className="u-velours-dish-price">{s.price}</span>}
                          {s.description && <span className="u-velours-dish-desc">{s.description}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="u-velours-band" {...rv("up")}>
                <div className="min-w-0">
                  <p className="u-velours-eyebrow is-plain">{c.businessName}</p>
                  <p className="u-velours-band-title">{b.text || ctx.tagline || c.activity}</p>
                </div>
                <div className="u-velours-btn-row">
                  <a href="#reserver" className="u-velours-btn u-velours-btn-cream">
                    {ctx.cta}
                    <Arrow />
                  </a>
                  {phone && (
                    <a href={telHref(phone)} className="u-velours-btn tabular-nums">
                      {phone}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      case "feature": {
        const list = points(b.items);
        const main = b.photo ?? 1;
        const flip = features++ % 2 === 1;
        return (
          <section key={k} id={id} className={sec}>
            <div className={wrap}>
              <Head n={n} label={label} />
              <div className={`u-velours-feature ${flip ? "is-flip" : ""}`}>
                <div className="u-velours-feature-media">
                  {figure(main, "u-velours-f1", "aspect-[3/2]", "(min-width: 900px) 46vw, 100vw")}
                  {nPhotos > 2 && figure(main + 3, "u-velours-f2", "aspect-[4/5]", "(min-width: 900px) 24vw, 62vw", 120)}
                </div>
                <div className="u-velours-feature-copy">
                  <h2 className="u-velours-h-name" {...rv("up", 60)}>
                    <Title text={b.title ?? label} stack />
                  </h2>
                  {list.length > 0 && (
                    <ul className="u-velours-creds" {...rv("up", 100)}>
                      {list.map((p, i) => (
                        <li key={p}>
                          <span aria-hidden>{num(i + 1)}</span>
                          <p>{p}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  {b.text && (
                    <p className="u-velours-lead mt-9" {...rv("up", 120)}>
                      {b.text}
                    </p>
                  )}
                  <div className="u-velours-btn-row">
                    <a href="#reserver" className="u-velours-btn u-velours-btn-brass">
                      {ctx.cta}
                      <Arrow />
                    </a>
                    <a href="#offre" className="u-velours-link">
                      {ctx.ctaMore}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "plans": {
        if (!items.length) return null;
        const l = items.length <= 4 ? items.length : 3;
        return (
          <section key={k} id={id} className={sec}>
            <div className={wrap}>
              <Head n={n} label={label} />
              <div className="u-velours-top">
                <h2 className="u-velours-h-l" {...rv("up", 60)}>
                  <Title text={b.title ?? LABEL.plans} />
                </h2>
                {b.text && (
                  <p className="u-velours-lead" {...rv("up", 120)}>
                    {b.text}
                  </p>
                )}
              </div>
              <ul className="u-velours-fgrid u-velours-plans" style={cols(1, Math.min(2, items.length), l)}>
                {items.map((p, i) => (
                  <li key={p.title} className="u-velours-plan">
                    <span className="u-velours-kn" aria-hidden>
                      {num(i + 1)}
                    </span>
                    <h3>{p.title}</h3>
                    {p.value && <Price value={p.value} />}
                    {p.text && <p className="u-velours-plan-text">{p.text}</p>}
                    {p.points && p.points.length > 0 && (
                      <ul>
                        {p.points.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="u-velours-btn-row">
                <a href="#reserver" className="u-velours-btn u-velours-btn-acc">
                  {ctx.cta}
                  <Arrow />
                </a>
                {phone && (
                  <a href={telHref(phone)} className="u-velours-btn u-velours-btn-ink tabular-nums">
                    {phone}
                  </a>
                )}
              </div>
            </div>
          </section>
        );
      }
      case "steps": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={sec}>
            {motif}
            <div className={`${wrap} relative`}>
              <Head n={n} label={label} />
              <div className="u-velours-steps">
                <div className="u-velours-steps-aside">
                  <h2 className="u-velours-h-l" {...rv("up", 60)}>
                    <Title text={b.title ?? LABEL.steps} />
                  </h2>
                  {b.text && (
                    <p className="u-velours-lead mt-7" {...rv("up", 100)}>
                      {b.text}
                    </p>
                  )}
                  {nPhotos > 1 && figure(k + 2, "u-velours-steps-photo", "aspect-[4/5]", "(min-width: 900px) 28vw, 70vw", 120)}
                </div>
                <ol className="u-velours-timeline">
                  {items.map((s, i) => (
                    <li key={s.title} {...rv("up", i * 60)}>
                      <span aria-hidden>{roman(i + 1)}</span>
                      <div>
                        <h3>{s.title}</h3>
                        {s.text && <p>{s.text}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        );
      }
      case "planning": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={sec}>
            <div className={wrap}>
              <Head n={n} label={label} />
              <div className="u-velours-top">
                <h2 className="u-velours-h-l" {...rv("up", 60)}>
                  <Title text={b.title ?? LABEL.planning} />
                </h2>
                {b.text && (
                  <p className="u-velours-lead" {...rv("up", 120)}>
                    {b.text}
                  </p>
                )}
              </div>
              <div className="u-velours-agenda">
                {items.map((d) => (
                  <div key={d.title} className="u-velours-day" {...rv("up")}>
                    <h3>{d.title}</h3>
                    <ul>
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        const what = rest.join(" · ");
                        return (
                          <li key={x}>
                            {what && <b>{time}</b>}
                            <span>{what || time}</span>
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
        const list = items.filter((f) => f.value);
        if (!list.length) return null;
        const say = b.title || ctx.tagline || c.title;
        return (
          <section key={k} id={id} className="u-velours-sec u-velours-accent u-velours-philo scroll-mt-0">
            <span className="u-velours-motif" aria-hidden />
            <div className={`${wrap} relative`}>
              <p className="u-velours-eyebrow is-plain">
                {num(n)} — {label}
              </p>
              <svg viewBox="0 0 56 16" fill="none" stroke="currentColor" strokeWidth="1" className="u-velours-orn" aria-hidden>
                <path d="M0 8h18M38 8h18M28 1.5 33.5 8 28 14.5 22.5 8Z" />
              </svg>
              {b.title ? (
                <h2 className="u-velours-quote" {...rv("up")}>
                  {say}
                </h2>
              ) : (
                <>
                  <h2 className="sr-only">{label}</h2>
                  <p className="u-velours-quote" {...rv("up")}>
                    {say}
                  </p>
                </>
              )}
              {b.text && <p className="u-velours-philo-text">{b.text}</p>}
              <dl className="u-velours-fgrid u-velours-values" style={cols(Math.min(2, list.length), Math.min(3, list.length), Math.min(5, list.length))}>
                {list.map((f) => (
                  <div key={f.title}>
                    <dt>{f.title}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      }
      case "faq": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={sec}>
            {motif}
            <div className={`${wrap} relative`}>
              <Head n={n} label={label} />
              <div className="u-velours-split">
                <div>
                  <h2 className="u-velours-h-l" {...rv("up", 60)}>
                    <Title text={b.title ?? "Questions fréquentes"} />
                  </h2>
                  {b.text && <p className="u-velours-lead mt-7">{b.text}</p>}
                  <a href="#reserver" className="u-velours-link mt-6">
                    {ctx.cta}
                  </a>
                </div>
                <div {...rv("up", 100)}>
                  {items.map((q, i) => (
                    <details key={q.title} name={`u-velours-faq-${k}`} open={i === 0} className="u-velours-q">
                      <summary>
                        <span aria-hidden>{num(i + 1)}</span>
                        <span>{q.title}</span>
                        <i aria-hidden />
                      </summary>
                      {q.text && <p>{q.text}</p>}
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "team": {
        if (!items.length) return null;
        return (
          <section key={k} id={id} className={sec}>
            {motif}
            <div className={`${wrap} relative`}>
              <Head n={n} label={label} />
              <div className="u-velours-top">
                <h2 className="u-velours-h-l" {...rv("up", 60)}>
                  <Title text={b.title ?? LABEL.team} />
                </h2>
                {b.text && (
                  <p className="u-velours-lead" {...rv("up", 120)}>
                    {b.text}
                  </p>
                )}
              </div>
              <ul className="u-velours-fgrid u-velours-team" style={cols(1, Math.min(2, items.length), Math.min(3, items.length))}>
                {items.map((m, i) => (
                  <li key={m.title}>
                    <span className="u-velours-kn" aria-hidden>
                      {num(i + 1)}
                    </span>
                    <h3 className="u-velours-h-name is-sm">
                      <Name text={m.title} />
                    </h3>
                    {m.value && <p className="u-velours-role">{m.value}</p>}
                    {m.text && <p className="u-velours-team-text">{m.text}</p>}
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
          <section key={k} id={id} className={sec}>
            <div className={wrap}>
              <Head n={n} label={label} />
              <div className="u-velours-split">
                <div>
                  <h2 className="u-velours-h-l" {...rv("up", 60)}>
                    <Title text={b.title ?? LABEL.zone} />
                  </h2>
                  {b.text && (
                    <p className="u-velours-lead mt-7" {...rv("up", 100)}>
                      {b.text}
                    </p>
                  )}
                  <div className="u-velours-btn-row">
                    {phone ? (
                      <a href={telHref(phone)} className="u-velours-btn u-velours-btn-brass tabular-nums">
                        {phone}
                        <Arrow />
                      </a>
                    ) : (
                      <a href="#reserver" className="u-velours-btn u-velours-btn-brass">
                        {ctx.cta}
                        <Arrow />
                      </a>
                    )}
                  </div>
                </div>
                {places.length > 0 && (
                  <ul className="u-velours-fgrid u-velours-regions" style={cols(Math.min(2, places.length), Math.min(3, places.length), Math.min(3, places.length))}>
                    {places.map((p, i) => (
                      <li key={p}>
                        <span className="u-velours-kn" aria-hidden>
                          {num(i + 1)}
                        </span>
                        <p>{p}</p>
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
        const count = nPhotos > 1 ? Math.min(7, nPhotos - 1) : 0;
        if (!count) return null;
        return (
          <section key={k} id={id} className={sec}>
            <div className={wrap}>
              <Head n={n} label={label} />
              <div className="u-velours-top">
                <h2 className="u-velours-h-l" {...rv("up", 60)}>
                  <Title text={b.title ?? LABEL.gallery} />
                </h2>
                {b.text && (
                  <p className="u-velours-lead" {...rv("up", 120)}>
                    {b.text}
                  </p>
                )}
              </div>
              <div className="u-velours-rail-box">
                <div className="u-velours-rail" data-n={count}>
                  {Array.from({ length: count }, (_, i) => (
                    <figure key={i}>
                      <div className="u-velours-photo">
                        <Pic ctx={ctx} i={i + 1} sizes={i === 0 ? "(min-width: 768px) 42vw, 70vw" : "(min-width: 768px) 34vw, 70vw"} className="absolute inset-0 h-full w-full" />
                      </div>
                      <figcaption className="u-velours-cap">
                        <i aria-hidden>{num(i + 1)}</i>
                        {b.items?.[i]?.title}
                      </figcaption>
                    </figure>
                  ))}
                </div>
                <div className="u-velours-progress" aria-hidden>
                  <i />
                </div>
              </div>
            </div>
          </section>
        );
      }
      case "booking":
        return (
          <section key={k} id="reserver" className={sec}>
            <div className={`${wrap} u-velours-booking`}>
              <div>
                <p className="u-velours-eyebrow" {...rv("up")}>
                  {num(n)} — {b.kicker || ACTION[b.mode ?? "contact"] || LABEL.booking}
                </p>
                <h2 className="u-velours-h-xl mt-6" {...rv("up", 60)}>
                  <Title text={b.title ?? ctx.cta} />
                </h2>
                {b.text && (
                  <p className="u-velours-booking-text" {...rv("up", 120)}>
                    {b.text}
                  </p>
                )}
                {(phone || email || address) && (
                  <ul className="u-velours-channels">
                    {phone && (
                      <li>
                        <a href={telHref(phone)} className="u-velours-channel">
                          <IconPhone className="" />
                          <span>
                            <small>Téléphone</small>
                            <strong className="tabular-nums">{phone}</strong>
                          </span>
                          <Arrow />
                        </a>
                      </li>
                    )}
                    {email && (
                      <li>
                        <a href={`mailto:${email}`} className="u-velours-channel">
                          <IconMail />
                          <span>
                            <small>E-mail</small>
                            <strong data-long={email.length > 22 ? "" : undefined}>{email}</strong>
                          </span>
                          <Arrow />
                        </a>
                      </li>
                    )}
                    {address && (
                      <li>
                        <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-velours-channel">
                          <IconPin className="" />
                          <span>
                            <small>Adresse</small>
                            <strong data-long="">{address}</strong>
                          </span>
                          <Arrow />
                        </a>
                      </li>
                    )}
                  </ul>
                )}
              </div>
              <aside className="u-velours-form" {...rv("up", 100)}>
                <span className="u-velours-motif" aria-hidden />
                <div className="relative">
                  <p className="u-velours-eyebrow mb-7">{c.businessName}</p>
                  <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
                </div>
              </aside>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-velours">
      <header className="u-velours-hero">
        <div className="u-velours-hero-media">
          <Pic ctx={ctx} i={0} eager sizes="100vw" className="absolute inset-0 h-full w-full" />
        </div>
        <nav className={`${wrap} u-velours-nav`} aria-label="Navigation principale">
          <div className="u-velours-brand">
            <Logo name={c.businessName} />
            <span className="u-velours-brand-word">
              <b>{c.businessName}</b>
              <small>{[c.activity, city].filter(Boolean).join(" · ")}</small>
            </span>
          </div>
          <div className="u-velours-navlinks">
            <a href="#offre" className="u-velours-navlink">
              {ctx.offerTitle}
            </a>
            {navExtra.map(({ b, k }) => (
              <a key={k} href={`#${anchor(b, k)}`} className="u-velours-navlink is-extra">
                {b.title}
              </a>
            ))}
            <a href="#infos" className="u-velours-navlink">
              Infos pratiques
            </a>
          </div>
          <div className="u-velours-nav-actions">
            {phone && (
              <a href={telHref(phone)} className="u-velours-tel" aria-label={`Appeler le ${phone}`}>
                <IconPhone className="h-4 w-4" />
              </a>
            )}
            <a href="#reserver" className="u-velours-btn u-velours-btn-brass u-velours-btn-sm u-velours-navcta">
              {ctx.cta}
            </a>
          </div>
        </nav>

        <div className={`${wrap} u-velours-hero-content`} style={megaVars}>
          <p className="u-velours-eyebrow">{city ? [city, c.contact.postalCode].filter(Boolean).join(" — ") : c.activity}</p>
          <p className="u-velours-mega">{c.businessName}</p>
          <p className="u-velours-mega-sub">{c.activity}</p>
          <h1 className="u-velours-hero-title" data-model-title>
            {c.title}
          </h1>
          {ctx.tagline && <p className="u-velours-hero-sub">{ctx.tagline}</p>}
          <div className="u-velours-btn-row">
            <a href="#offre" className="u-velours-btn u-velours-btn-brass">
              {ctx.ctaMore}
              <Arrow />
            </a>
            <a href="#reserver" className="u-velours-btn">
              {ctx.cta}
            </a>
          </div>
        </div>

        {open[0] && (
          <p className="u-velours-hero-vertical" aria-hidden>
            {open[0].days} · {open[0].hours}
          </p>
        )}

        <div className="u-velours-hero-bar">
          <div className={wrap}>
            <a href="#maison" className="u-velours-scroll">
              <i aria-hidden />
              Défiler
            </a>
            <span className="u-velours-hero-mid">{barMiddle}</span>
            {address && (
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-velours-hero-address">
                {c.contact.address || city}
              </a>
            )}
          </div>
        </div>
      </header>

      <section id="maison" className="u-velours-sec u-velours-paper scroll-mt-0">
        <div className={wrap}>
          <Head n={1} label={[c.activity, city].filter(Boolean).join(" · ")} />
          <div className={`u-velours-intro ${lead ? "" : "is-solo"}`}>
            <h2 className="u-velours-h-xl u-velours-intro-title" {...rv("up", 60)}>
              <Title text={c.businessName} />
            </h2>
            {lead && (
              <p className="u-velours-lead u-velours-intro-lead" {...rv("up", 120)}>
                {lead}
              </p>
            )}
            {nPhotos > 0 && (
              <figure className="u-velours-intro-media" {...rv("up")}>
                <div className="u-velours-photo aspect-[3/4]">
                  <Pic ctx={ctx} i={2} sizes="(min-width: 900px) 30vw, 78vw" className="absolute inset-0 h-full w-full" />
                </div>
              </figure>
            )}
            <div className="u-velours-intro-text" {...rv("up", 100)}>
              <div className="u-velours-prose">
                <Paragraphs text={body} />
              </div>
              <a href="#offre" className="u-velours-link mt-8">
                {ctx.ctaMore}
              </a>
            </div>
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="u-velours-lieu u-velours-dark scroll-mt-0">
        <div className="u-velours-lieu-media">
          <Pic ctx={ctx} i={Math.max(0, nPhotos - 1)} alt="" sizes="100vw" className="absolute inset-0 h-full w-full" />
        </div>
        <div className={`${wrap} u-velours-lieu-grid`}>
          <div>
            <p className="u-velours-eyebrow" {...rv("up")}>
              {num(infosNo)} — {city || "Accès"}
            </p>
            <h2 className="u-velours-h-xl mt-6" {...rv("up", 60)}>
              <Title text="Infos pratiques" />
            </h2>
            {address && (
              <address className="u-velours-address">
                {c.contact.address}
                {c.contact.address && <br />}
                {c.contact.postalCode} {city}
              </address>
            )}
            <div className="u-velours-btn-row">
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-velours-btn u-velours-btn-brass">
                Voir l&apos;itinéraire
                <Arrow />
              </a>
              {phone && (
                <a href={telHref(phone)} className="u-velours-btn tabular-nums">
                  {phone}
                </a>
              )}
            </div>
            {email && (
              <a href={`mailto:${email}`} className="u-velours-link u-velours-mail mt-5">
                {email}
              </a>
            )}
          </div>
          <aside className="u-velours-hours-card" {...rv("up", 100)}>
            <span className="u-velours-motif" aria-hidden />
            <div className="relative">
              <h3 className="u-velours-eyebrow">Horaires</h3>
              <HoursList c={c} className="u-velours-hours" />
              {!c.hoursConfirmed && !c.fictitious && <p className="u-velours-note">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
          </aside>
        </div>
      </section>

      <footer className="u-velours-footer u-velours-dark">
        <span className="u-velours-motif" aria-hidden />
        <div className={`${wrap} relative`}>
          <div className="u-velours-footer-grid">
            <div>
              <div className="u-velours-brand">
                <Logo name={c.businessName} />
                <span className="u-velours-brand-word">
                  <b>{c.businessName}</b>
                  <small>{[c.activity, city].filter(Boolean).join(" · ")}</small>
                </span>
              </div>
              {ctx.tagline && <p className="u-velours-footer-say">{ctx.tagline}</p>}
            </div>
            <div>
              <h3>Nous trouver</h3>
              {address && (
                <address>
                  {c.contact.address}
                  {c.contact.address && <br />}
                  {c.contact.postalCode} {city}
                </address>
              )}
              <ul className="mt-3">
                {phone && (
                  <li>
                    <a href={telHref(phone)} className="tabular-nums">
                      {phone}
                    </a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="break-all">
                      {email}
                    </a>
                  </li>
                )}
                <li>
                  <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer">
                    Voir l&apos;itinéraire
                  </a>
                </li>
              </ul>
            </div>
            {summary.length > 0 && (
              <div>
                <h3>Horaires</h3>
                <dl className="u-velours-footer-hours">
                  {summary.map((h) => (
                    <div key={h.days}>
                      <dt>{h.days}</dt>
                      <dd data-closed={h.hours === "Fermé" ? "" : undefined}>{h.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            <nav aria-label="Plan de la page">
              <h3>Explorer</h3>
              <ul>
                <li>
                  <a href="#offre">{ctx.offerTitle}</a>
                </li>
                {linked.slice(0, 5).map(({ b, k }) => (
                  <li key={k}>
                    <a href={`#${anchor(b, k)}`}>{b.title}</a>
                  </li>
                ))}
                <li>
                  <a href="#reserver">{ctx.cta}</a>
                </li>
                <li>
                  <a href="#infos">Infos pratiques</a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="u-velours-footer-bottom">
            <p>
              {c.businessName} — {c.activity}
              {city && ` · ${city}`}
            </p>
            <FictitiousNote c={c} dark />
          </div>
        </div>
        <p className="u-velours-footer-word" style={{ "--n": Math.max(6, c.businessName.trim().length) } as CSSProperties} aria-hidden>
          {c.businessName}
        </p>
      </footer>
    </div>
  );
}
