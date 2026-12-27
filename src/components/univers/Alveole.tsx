import type { CSSProperties, ReactNode } from "react";
import type { BlockType, SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconArrow, IconClock, IconPhone, IconPin, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

const wrap = "mx-auto w-full max-w-[90rem] px-4 @3xl:px-8 @6xl:px-[3.625rem]";
const pad = "py-[4.5rem] @4xl:py-28";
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
  faq: "Questions fréquentes",
  team: "L'équipe",
  zone: "Secteur",
  gallery: "Galerie",
  booking: "Contact",
};

/** Teinte d'une section : claire ou sombre, et sa nuance quand deux sections de même teinte se suivent. */
interface Tone {
  light: boolean;
  deep: boolean;
  joined: boolean;
}
/** Sections dont la teinte ne dépend pas de leur place : prestations, chiffres et galerie sur le noir, réservation sur le clair. */
const FIXED: Partial<Record<BlockType, boolean>> = { offer: false, facts: false, gallery: false, booking: true };
/** Angle d'où part le halo en nid d'abeille, selon le rang de la section (à droite seulement sur fond clair, loin des titres). */
const HALO = ["tr", "bl", "br", "tl"] as const;
const longest = (text: string) => Math.max(0, ...text.split(/[\s\-–—/]+/).map((w) => w.length));

const euros = (price: string) => {
  const m = /(\d[\d\s\u00a0\u202f]*(?:[.,]\d+)?)\s*€/.exec(price);
  return m ? Number(m[1].replace(/[\s\u00a0\u202f]/g, "").replace(",", ".")) : null;
};

/** Nombre de cartes par ligne pour qu'aucune rangée ne reste creuse (la dernière s'étire). */
function colsFor(n: number) {
  if (n <= 4) return n;
  if (n % 4 === 0) return 4;
  if (n % 3 === 0) return 3;
  return (n % 4) / 4 >= (n % 3) / 3 ? 4 : 3;
}

/** Hexagone régulier, pointes à gauche et à droite : le motif du logo, des pastilles et des puces. */
function Hexa({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 46 40" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" className={`u-alveole-hexa ${className}`} aria-hidden>
      <path d="M12 1h22l11 19-11 19H12L1 20Z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
const IconDown = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);
const IconMail = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="1" />
    <path d="m3.5 6.5 8.5 7 8.5-7" />
  </svg>
);

function Logo({ name, xl = false }: { name: string; xl?: boolean }) {
  return (
    <span className={`u-alveole-logo ${xl ? "is-xl" : ""}`} aria-hidden>
      <Hexa />
      <Hexa />
      <b>{monogram(name)}</b>
    </span>
  );
}

function Pastille({ children }: { children: ReactNode }) {
  return (
    <span className="u-alveole-pastille" aria-hidden>
      <Hexa />
      <b>{children}</b>
    </span>
  );
}

function Sec({ id, tone, halo, className = "", children }: { id?: string; tone: Tone; halo?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`u-alveole-sec scroll-mt-6 ${tone.light ? "u-alveole-light" : ""} ${tone.deep ? "is-deep" : ""} ${tone.joined ? "is-joined" : ""} ${className}`}>
      {halo && <i className="u-alveole-hexbg" data-at={halo} aria-hidden />}
      {children}
    </section>
  );
}

/** Tête de section : sur-titre en petites capitales précédé d'un filet d'accent, puis le titre à reflet métallique. */
function Head({ label, title, lead, split = false, center = false, className = "" }: { label: string; title: string; lead?: string; split?: boolean; center?: boolean; className?: string }) {
  return (
    <div className={`${center ? "flex flex-col items-center text-center" : ""} ${className}`}>
      <p {...rv("up")} className="u-alveole-eyebrow">
        <i aria-hidden />
        <span>{label}</span>
        {center && <i aria-hidden />}
      </p>
      <h2 {...rv("up", 60)} className={`u-alveole-h2 u-alveole-metal mt-5 ${split ? "is-split" : ""} ${title.length > 24 ? "is-long" : ""}`}>
        {title}
      </h2>
      {lead && (
        <p {...rv("up", 120)} className="u-alveole-lead mt-6 max-w-2xl">
          {lead}
        </p>
      )}
    </div>
  );
}

/** Prix d'une formule : le montant en grand, « dès » et « / mois » en petites capitales. */
function Price({ value }: { value: string }) {
  const m = /^(dès|à partir de|de)\s+(.+)$/i.exec(value.trim());
  const rest = m ? m[2] : value.trim();
  const cut = rest.search(/\s+(\/|par)\s+/);
  const main = cut > 0 ? rest.slice(0, cut) : rest;
  const tail = cut > 0 ? rest.slice(cut).trim() : "";
  return (
    <p className="u-alveole-price">
      {m && <small>{m[1].toLowerCase()}</small>}
      <b className="u-alveole-fig u-alveole-metal" data-long={main.length > 8 ? "" : undefined}>
        {main}
      </b>
      {tail && <small>{tail}</small>}
    </p>
  );
}

/**
 * Univers « Alvéole » : un lieu de caractère. Noir bleuté et sections très claires en alternance, nid d'abeille
 * en filigrane, capitales très larges à reflet métallique, boutons à pans coupés, accent posé avec parcimonie.
 */
export function Alveole({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const email = c.contact.email.trim();
  const city = c.contact.city.trim();
  const address = fullAddress(c);
  const summary = hoursSummary(c);
  const firstOpen = summary.find((h) => h.hours !== "Fermé");
  const gallery = Math.max(0, ctx.photos.length - 1);

  // Sections réellement affichées (une liste vide ne laisse pas de bloc creux) et leur teinte, claire et sombre en alternance.
  const filled = (b: SiteBlock) => (b.items ?? []).filter((i) => i.title || i.value);
  const blocks = ctx.blocks.filter((b) => {
    if (["plans", "steps", "planning", "faq", "team"].includes(b.type)) return filled(b).length > 0;
    if (b.type === "facts") return filled(b).some((f) => f.value);
    if (b.type === "gallery") return gallery > 0;
    return true;
  });
  const tones: Tone[] = [];
  let prev: Tone = { light: true, deep: false, joined: false };
  for (const b of blocks) {
    const light = FIXED[b.type] ?? !prev.light;
    const same = light === prev.light;
    prev = { light, deep: same ? !prev.deep : b.type === "gallery", joined: same };
    tones.push(prev);
  }
  const infosTone: Tone = { light: false, deep: prev.light || !prev.deep, joined: !prev.light };
  const anchor = (b: SiteBlock, k: number) => (b.type === "offer" ? "offre" : b.type === "booking" ? "reserver" : `bloc-${k + 1}`);

  // Légendes de la galerie : elles servent aussi d'étiquette aux photos reprises ailleurs dans la page.
  const captions = ctx.blocks.find((b) => b.type === "gallery")?.items ?? [];
  const caption = (photo: number) => (photo > 0 ? (captions[photo - 1]?.title ?? "") : "");
  // La présentation prend une photo que la mosaïque ne montre pas, quand il y en a assez.
  const introPhoto = gallery > 5 ? 6 : 1;

  // Liens de la navigation : la liste des prestations, puis les sections au titre court.
  const links = [{ href: "#offre", label: ctx.offerTitle }];
  blocks.forEach((b, k) => {
    if (b.title && b.title.length <= 22 && ["plans", "planning", "team", "gallery", "faq", "steps", "zone"].includes(b.type)) links.push({ href: `#${anchor(b, k)}`, label: b.title });
  });
  const navLinks = [...links.slice(0, 4), { href: "#infos", label: "Infos pratiques" }];

  // Chiffres clés de l'ouverture : tous tirés du contenu (prestations, premier prix, jours d'ouverture, équipe, ville).
  const stats: { value: string; label: string; text?: boolean }[] = [];
  if (c.services.length > 1) stats.push({ value: String(c.services.length), label: ctx.offerTitle });
  const prices = c.services.map((s) => euros(s.price)).filter((p): p is number => p !== null && p > 0);
  if (prices.length > 1) stats.push({ value: `${String(Math.min(...prices)).replace(".", ",")} €`, label: "Premier prix" });
  const open = c.hours.filter((h) => !h.closed && h.slots.length > 0);
  if (c.hours.length === 7 && open.length > 0) {
    const from = open.map((h) => h.slots[0].from).sort()[0];
    const to = open.map((h) => h.slots[h.slots.length - 1].to).sort().at(-1) ?? "";
    stats.push({ value: `${open.length}j/7`, label: `${from.replace(":", "h")} – ${to.replace(":", "h")}` });
  }
  const team = blocks.find((b) => b.type === "team");
  if (team?.title && filled(team).length > 1) stats.push({ value: String(filled(team).length), label: team.title });
  if (city) stats.push({ value: city, label: c.contact.address || c.contact.postalCode || c.activity, text: true });
  const figures = stats.length >= 3 ? stats.slice(0, 4) : [];

  // Titre : après « : » ou « — », la fin s'allume en blanc froid.
  const cut = /\s[:—–]\s/.exec(c.title);
  const titleA = cut ? `${c.title.slice(0, cut.index)}\u00a0${cut[0].trim()}` : c.title;
  const titleB = cut ? c.title.slice(cut.index + cut[0].length) : "";
  const titleLen = c.title.length > 46 || longest(c.title) > 12 ? "l" : c.title.length <= 26 && longest(c.title) <= 10 ? "s" : "m";

  const block = (b: SiteBlock, k: number): ReactNode => {
    const tone = tones[k];
    const id = anchor(b, k);
    const rawLabel = b.kicker || LABEL[b.type];
    // Jamais le même mot en surtitre et en titre : on retombe alors sur le nom de l'établissement.
    const label = rawLabel.trim().toLowerCase() === (b.title ?? LABEL[b.type]).trim().toLowerCase() ? c.businessName : rawLabel;
    const items = filled(b);
    const halo = tone.light ? (k % 2 ? "tr" : "br") : HALO[k % HALO.length];
    switch (b.type) {
      case "offer": {
        const dense = c.services.length > 12;
        return (
          <Sec key={k} id="offre" tone={tone} halo="tl">
            <div className={`${wrap} ${pad}`}>
              <div className="grid items-end gap-x-12 gap-y-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
                <Head label={label} title={b.title ?? ctx.offerTitle} />
                {b.text && (
                  <p {...rv("up", 120)} className="u-alveole-small @4xl:pb-2 @4xl:text-right">
                    {b.text}
                  </p>
                )}
              </div>
              <div className="mt-12 grid gap-12 @4xl:mt-16 @4xl:gap-14">
                {ctx.groups.map((g, gi) => {
                  const cols = colsFor(g.items.length);
                  const Name = g.name ? "h4" : "h3";
                  return (
                    <div key={g.name || gi}>
                      {g.name && (
                        <h3 className="u-alveole-group">
                          {g.name}
                          <span aria-hidden>{num(g.items.length)}</span>
                        </h3>
                      )}
                      <ul className="u-alveole-svcs" data-cols={cols}>
                        {g.items.map((s, i) => {
                          const stack = s.price.length > 7 || longest(s.name) > 10;
                          const word = !/\d/.test(s.price);
                          return (
                            <li key={s.id} {...rv("up", (i % cols) * 70)} className="u-alveole-card u-alveole-svc">
                              <Hexa className="u-alveole-svc-deco" />
                              <Hexa className="u-alveole-svc-deco" />
                              <div className={`u-alveole-svc-top ${stack ? "is-stack" : ""}`}>
                                <Name className="u-alveole-h3 u-alveole-svc-name">{s.name}</Name>
                                {s.price && <p className={`u-alveole-fig u-alveole-svc-price ${word ? "is-word" : ""}`}>{s.price}</p>}
                              </div>
                              {s.description && <p className="u-alveole-svc-desc">{s.description}</p>}
                              {!dense && (
                                <>
                                  <span className="u-alveole-svc-pad" aria-hidden />
                                  <div className="u-alveole-svc-foot">
                                    <i aria-hidden />
                                    <a href="#reserver" className="u-alveole-btn u-alveole-btn-ghost u-alveole-btn-sm" aria-label={`${ctx.cta} : ${s.name}`}>
                                      {ctx.cta}
                                    </a>
                                  </div>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </Sec>
        );
      }
      case "feature": {
        const list = points(b.items);
        const photo = b.photo ?? 1;
        const tag = caption(photo);
        return (
          <Sec key={k} id={id} tone={tone} halo={tone.light ? undefined : "tr"}>
            <div className={`${wrap} ${pad} grid items-start gap-x-16 gap-y-10 @4xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)] @6xl:gap-x-28`}>
              <figure {...rv("up")} className="u-alveole-frame is-corner">
                <Pic ctx={ctx} i={photo} sizes="(min-width: 900px) 46vw, 100vw" className="aspect-[4/3] @4xl:aspect-[4/5]" />
                {tag && <figcaption className="u-alveole-tag">{tag}</figcaption>}
              </figure>
              <div className="@4xl:pt-2">
                <Head split label={label} title={b.title ?? LABEL.feature} />
                {b.text && (
                  <p {...rv("up", 120)} className="u-alveole-lead mt-6">
                    {b.text}
                  </p>
                )}
                {list.length > 0 &&
                  (tone.light ? (
                    <ol {...rv("up", 160)} className="u-alveole-hexlist mt-10">
                      {list.map((p, i) => (
                        <li key={p}>
                          <Pastille>{num(i + 1)}</Pastille>
                          <h3 className="u-alveole-h3">{p}</h3>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul {...rv("up", 160)} className="u-alveole-cells is-pair mt-10" style={{ "--n": list.length } as CSSProperties}>
                      {list.map((p) => (
                        <li key={p} className="u-alveole-point">
                          <Hexa className="u-alveole-puce" />
                          <h3 className="u-alveole-h3">{p}</h3>
                        </li>
                      ))}
                    </ul>
                  ))}
                <a {...rv("up", 200)} href="#reserver" className="u-alveole-btn u-alveole-btn-gold mt-10">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
            </div>
          </Sec>
        );
      }
      case "plans": {
        const main = items.length >= 3 ? Math.floor(items.length / 2) : -1;
        return (
          <Sec key={k} id={id} tone={tone} halo={halo}>
            <div className={`${wrap} ${pad}`}>
              <Head label={label} title={b.title ?? LABEL.plans} />
              <div className="u-alveole-plans mt-12 @4xl:mt-16" data-even={items.length % 2 === 0 ? "" : undefined} style={{ "--n": Math.min(items.length, 4) } as CSSProperties}>
                {items.map((p, i) => (
                  <article key={p.title} {...rv("up", (i % 4) * 70)} className={`u-alveole-card u-alveole-plan ${i === main ? "is-main" : ""}`}>
                    <Hexa className="u-alveole-svc-deco" />
                    <p className="u-alveole-no" aria-hidden>
                      {num(i + 1)}
                    </p>
                    <h3 className="u-alveole-h3">{p.title}</h3>
                    {p.value && <Price value={p.value} />}
                    {p.text && <p className="u-alveole-plan-text">{p.text}</p>}
                    {p.points && p.points.length > 0 && (
                      <ul className="u-alveole-ticks">
                        {p.points.map((x) => (
                          <li key={x}>
                            <Hexa />
                            {x}
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="min-h-8 flex-1" aria-hidden />
                    <a href="#reserver" className={`u-alveole-btn is-block ${i === main ? "" : "u-alveole-btn-ghost"}`} aria-label={`${ctx.cta} : ${p.title}`}>
                      {ctx.cta}
                    </a>
                  </article>
                ))}
              </div>
              {b.text && <p className="u-alveole-small mt-8 max-w-3xl">{b.text}</p>}
            </div>
          </Sec>
        );
      }
      case "steps":
        return (
          <Sec key={k} id={id} tone={tone} halo={halo}>
            <div className={`${wrap} ${pad}`}>
              <Head label={label} title={b.title ?? LABEL.steps} lead={b.text} />
              <ol {...rv("up", 100)} className="u-alveole-cells mt-12 @4xl:mt-16" style={{ "--n": items.length > 5 ? Math.ceil(items.length / 2) : items.length } as CSSProperties}>
                {items.map((s, i) => (
                  <li key={s.title} className="u-alveole-step">
                    <p className="u-alveole-no" aria-hidden>
                      {num(i + 1)}
                    </p>
                    <h3 className="u-alveole-h3">{s.title}</h3>
                    {s.text && <p>{s.text}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </Sec>
        );
      case "planning":
        return (
          <Sec key={k} id={id} tone={tone} halo={halo}>
            <div className={`${wrap} ${pad}`}>
              <div className="grid items-end gap-x-12 gap-y-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
                <Head label={label} title={b.title ?? LABEL.planning} />
                {b.text && <p className="u-alveole-small @4xl:pb-2 @4xl:text-right">{b.text}</p>}
              </div>
              <div {...rv("up", 100)} className="u-alveole-week mt-12 @4xl:mt-16" style={{ "--n": Math.min(items.length, 7) } as CSSProperties}>
                {items.map((d) => (
                  <div key={d.title} className="u-alveole-day">
                    <h3 className="u-alveole-h3">
                      <span>{d.title}</span>
                      <span aria-hidden>{num(d.points?.length ?? 0)}</span>
                    </h3>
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
          </Sec>
        );
      case "facts": {
        const list = items.filter((f) => f.value);
        return (
          <Sec key={k} id={id} tone={tone} halo="c" className="u-alveole-band">
            <div className={`${wrap} py-14 @4xl:py-20`}>
              {b.title ? <Head label={label} title={b.title} className="mb-12" /> : <h2 className="sr-only">{LABEL.facts}</h2>}
              <dl className="u-alveole-facts" style={{ "--n": Math.min(list.length, 4) } as CSSProperties}>
                {list.map((f, i) => (
                  <div key={f.title || f.value} {...rv("up", (i % 4) * 80)} className="u-alveole-fact flex flex-col">
                    <dt className="order-3">{f.title}</dt>
                    <dd className="u-alveole-fig u-alveole-metal order-2" data-long={(f.value ?? "").length > 7 ? "" : undefined}>
                      {f.value}
                    </dd>
                    <span className="u-alveole-no order-1" aria-hidden>
                      {num(i + 1)}
                    </span>
                  </div>
                ))}
              </dl>
              {b.text && <p className="u-alveole-small mt-10 max-w-3xl">{b.text}</p>}
            </div>
          </Sec>
        );
      }
      case "faq":
        return (
          <Sec key={k} id={id} tone={tone} halo={halo}>
            <div className={`${wrap} ${pad} grid items-start gap-x-16 gap-y-10 @4xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] @6xl:gap-x-28`}>
              <div>
                <Head split label={label} title={b.title ?? LABEL.faq} lead={b.text} />
                <a {...rv("up", 160)} href="#reserver" className="u-alveole-btn u-alveole-btn-gold mt-9">
                  {ctx.cta}
                  <IconArrow />
                </a>
              </div>
              <div {...rv("up", 100)} className="u-alveole-faq">
                {items.map((q, i) => (
                  <details key={q.title} name={`u-alveole-faq-${k}`} open={i === 0}>
                    <summary>
                      <Pastille>{num(i + 1)}</Pastille>
                      <h3 className="u-alveole-h3">{q.title}</h3>
                      <span className="u-alveole-plus" aria-hidden />
                    </summary>
                    {q.text && <p>{q.text}</p>}
                  </details>
                ))}
              </div>
            </div>
          </Sec>
        );
      case "team":
        return (
          <Sec key={k} id={id} tone={tone} halo={halo}>
            <div className={`${wrap} ${pad}`}>
              <Head label={label} title={b.title ?? LABEL.team} lead={b.text} />
              <ul className="u-alveole-team mt-12 @4xl:mt-16" style={{ "--n": Math.min(items.length, 4) } as CSSProperties}>
                {items.map((m, i) => (
                  <li key={m.title} {...rv("up", (i % 4) * 70)} className="u-alveole-member">
                    <div className="u-alveole-portrait" aria-hidden>
                      <Pastille>{initials(m.title)}</Pastille>
                    </div>
                    <div>
                      <h3 className="u-alveole-h3">{m.title}</h3>
                      {m.value && <p className="u-alveole-role">{m.value}</p>}
                      {m.text && <p>{m.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Sec>
        );
      case "zone": {
        const places = points(b.items).filter((p) => p.toLowerCase() !== city.toLowerCase());
        return (
          <Sec key={k} id={id} tone={tone} halo={halo}>
            <div className={`${wrap} ${pad} grid items-center gap-x-16 gap-y-10 @4xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]`}>
              <div>
                <Head split label={label} title={b.title ?? LABEL.zone} lead={b.text} />
                {phone ? (
                  <a {...rv("up", 160)} href={telHref(phone)} className="u-alveole-btn u-alveole-btn-gold mt-9">
                    <IconPhone />
                    {phone}
                  </a>
                ) : (
                  <a {...rv("up", 160)} href="#reserver" className="u-alveole-btn u-alveole-btn-gold mt-9">
                    {ctx.cta}
                    <IconArrow />
                  </a>
                )}
              </div>
              {(places.length > 0 || city) && (
                <div {...rv("up", 100)} className="u-alveole-map items-center justify-center gap-7 px-5 py-12 @4xl:min-h-[26rem] @4xl:px-10">
                  <span className="u-alveole-marker" aria-hidden>
                    <Hexa />
                  </span>
                  <ul className="u-alveole-chips">
                    {city && <li className="u-alveole-chip is-home">{city}</li>}
                    {places.map((p) => (
                      <li key={p} className="u-alveole-chip">
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Sec>
        );
      }
      case "gallery": {
        const count = Math.min(5, gallery);
        return (
          <Sec key={k} id={id} tone={tone}>
            <div className={`${wrap} ${pad}`}>
              <Head label={label} title={b.title ?? LABEL.gallery} lead={b.text} />
              <div className="u-alveole-mosaic mt-12 @4xl:mt-14" data-n={count}>
                {Array.from({ length: count }, (_, i) => (
                  <figure key={i} {...rv("up", (i % 2) * 80)} className="u-alveole-shot">
                    <div>
                      <Pic ctx={ctx} i={i + 1} sizes={i === 1 || i === 4 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 50vw, 100vw"} />
                    </div>
                    <figcaption>
                      <b aria-hidden>{num(i + 1)}</b>
                      {b.items?.[i]?.title && <span>{b.items[i].title}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </Sec>
        );
      }
      case "booking":
        return (
          <Sec key={k} id="reserver" tone={tone} halo="r">
            <div className={`${wrap} ${pad} grid items-start gap-x-16 gap-y-10 @4xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] @6xl:gap-x-24`}>
              <div>
                <Head split label={b.kicker || c.businessName} title={b.title ?? ctx.cta} lead={b.text} />
                <div {...rv("up", 160)} className="mt-9 grid gap-4">
                  {phone && (
                    <a href={telHref(phone)} className="u-alveole-fig u-alveole-tel u-alveole-metal justify-self-start">
                      {phone}
                    </a>
                  )}
                  {firstOpen && (
                    <p className="u-alveole-meta">
                      <IconClock />
                      <span>
                        {firstOpen.days} · {firstOpen.hours}
                      </span>
                    </p>
                  )}
                  {address && (
                    <p className="u-alveole-meta">
                      <IconPin />
                      <span>{address}</span>
                    </p>
                  )}
                </div>
              </div>
              <div {...rv("up", 100)} className="u-alveole-form">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark={!tone.light} />
              </div>
            </div>
          </Sec>
        );
    }
  };

  return (
    <div className="u-alveole">
      <header className="u-alveole-sec is-deep">
        <div className="relative isolate flex min-h-[min(var(--vh,100svh),62rem)] flex-col">
          <div className="u-alveole-hero-bg">
            <Pic ctx={ctx} i={0} eager sizes="100vw" />
            <i className="u-alveole-hexbg" data-at="bl" aria-hidden />
          </div>

          <nav className="u-alveole-nav" aria-label="Navigation principale">
            <div className={`${wrap} flex min-h-[4.6rem] items-center justify-between gap-5`}>
              <a href="#" className="flex min-w-0 items-center gap-3" aria-label={c.businessName}>
                <Logo name={c.businessName} />
                <span className="u-alveole-brand max-w-[16rem]">{c.businessName}</span>
              </a>
              <div className="u-alveole-navlinks">
                {navLinks.map((l) => (
                  <a key={l.href} href={l.href} className="u-alveole-navlink">
                    {l.label}
                  </a>
                ))}
              </div>
              <div className="flex flex-none items-center gap-3">
                {phone && (
                  <a href={telHref(phone)} className="u-alveole-navlink u-alveole-navtel tabular-nums">
                    <IconPhone />
                    {phone}
                  </a>
                )}
                <a href="#reserver" className="u-alveole-btn u-alveole-btn-sm u-alveole-navcta">
                  {ctx.cta}
                </a>
                <details className="u-alveole-menu">
                  <summary aria-label="Menu">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                      <path d="M4 8.5h16" />
                      <path d="M4 15.5h16" />
                    </svg>
                  </summary>
                  <div className="u-alveole-menu-panel">
                    {navLinks.map((l) => (
                      <a key={l.href} href={l.href}>
                        {l.label}
                        <IconArrow />
                      </a>
                    ))}
                    {phone && (
                      <a href={telHref(phone)} className="tabular-nums">
                        {phone}
                        <IconPhone />
                      </a>
                    )}
                    <a href="#reserver" className="u-alveole-btn is-block">
                      {ctx.cta}
                    </a>
                  </div>
                </details>
              </div>
            </div>
          </nav>

          <div className={`${wrap} flex flex-1 flex-col justify-end pt-12 pb-14 @4xl:justify-center @4xl:pt-10 @4xl:pb-24`}>
            <p className="u-alveole-eyebrow is-hero">
              <i aria-hidden />
              <span>
                {c.activity}
                {city && ` · ${city}`}
              </span>
            </p>
            <h1 className="u-alveole-h1 u-alveole-metal mt-7" data-len={titleLen} data-model-title>
              {titleA}
              {titleB && <span className="u-alveole-ledtext"> {titleB}</span>}
            </h1>
            {ctx.tagline && <p className="mt-7 max-w-[38rem] text-base leading-relaxed text-(--u-mute) @3xl:text-lg">{ctx.tagline}</p>}
            <div className="u-alveole-btns mt-9 flex flex-col gap-4 @2xl:flex-row @2xl:flex-wrap @2xl:items-center">
              <a href="#reserver" className="u-alveole-btn">
                {ctx.cta}
                <IconArrow />
              </a>
              <a href="#offre" className="u-alveole-btn u-alveole-btn-ghost">
                {ctx.ctaMore}
                <IconDown className="is-down" />
              </a>
            </div>
            {(address || firstOpen) && (
              <div className="mt-11 flex flex-wrap gap-x-9 gap-y-3">
                {address && (
                  <p className="u-alveole-meta">
                    <IconPin />
                    <span>{address}</span>
                  </p>
                )}
                {firstOpen && (
                  <p className="u-alveole-meta">
                    <IconClock />
                    <span>
                      {firstOpen.days} · {firstOpen.hours}
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {figures.length > 0 && (
          <div className="u-alveole-stats">
            <Pic ctx={ctx} i={2} sizes="100vw" alt="" />
            <dl className={wrap} style={{ "--n": figures.length } as CSSProperties}>
              {figures.map((s, i) => (
                <div key={s.label + s.value} {...rv("up", i * 70)} className="u-alveole-stat">
                  <dt>{s.label}</dt>
                  <dd className={`u-alveole-fig u-alveole-metal ${s.text ? "is-text" : ""}`} style={s.text ? ({ "--len": Math.max(8, longest(s.value)) } as CSSProperties) : undefined}>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </header>

      <section className="u-alveole-sec u-alveole-light">
        <i className="u-alveole-hexbg" data-at="tr" aria-hidden />
        <div className={`${wrap} ${pad} grid items-start gap-x-16 gap-y-12 @4xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] @6xl:gap-x-28`}>
          <div>
            <Head split label={[city, c.contact.postalCode].filter(Boolean).join(" · ") || c.activity} title={c.businessName} />
            <div {...rv("up", 120)} className="u-alveole-lead mt-7 grid gap-5">
              <Paragraphs text={c.intro} />
            </div>
            <div {...rv("up", 160)} className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
              <a href="#offre" className="u-alveole-btn u-alveole-btn-gold">
                {ctx.ctaMore}
                <IconArrow />
              </a>
              {phone && (
                <a href={telHref(phone)} className="u-alveole-link tabular-nums">
                  <IconPhone />
                  <span>{phone}</span>
                </a>
              )}
            </div>
          </div>
          <figure {...rv("up", 80)} className="u-alveole-frame is-corner @4xl:mt-3">
            <Pic ctx={ctx} i={introPhoto} sizes="(min-width: 900px) 52vw, 100vw" className="aspect-[4/3] @4xl:aspect-[6/5]" />
            {caption(introPhoto) && <figcaption className="u-alveole-tag">{caption(introPhoto)}</figcaption>}
          </figure>
        </div>
      </section>

      {blocks.map(block)}

      <Sec id="infos" tone={infosTone}>
        <div className={`${wrap} ${pad} grid gap-x-16 gap-y-12 @4xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] @6xl:gap-x-24`}>
          <div>
            <Head split label="Contact & accès" title="Infos pratiques" />
            <div className="mt-10 grid gap-9">
              <div {...rv("up", 100)} className="u-alveole-info">
                <IconPin />
                <div>
                  <h3 className="u-alveole-h3">{c.businessName}</h3>
                  <address className="mt-2 text-(--u-mute) not-italic">
                    {c.contact.address}
                    {c.contact.address && <br />}
                    {c.contact.postalCode} {city}
                  </address>
                </div>
              </div>
              <div {...rv("up", 140)} className="u-alveole-info">
                <IconClock />
                <div>
                  <h3 className="u-alveole-h3">Horaires</h3>
                  <HoursList c={c} className="u-alveole-hours" />
                  {!c.hoursConfirmed && !c.fictitious && <p className="u-alveole-small mt-3">{phone ? "Horaires indicatifs, à confirmer par téléphone." : "Horaires indicatifs, à confirmer avant de vous déplacer."}</p>}
                </div>
              </div>
            </div>
            <div {...rv("up", 180)} className="u-alveole-btns mt-10 flex flex-col gap-4 @2xl:flex-row @2xl:flex-wrap">
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-alveole-btn u-alveole-btn-ghost">
                Voir l&apos;itinéraire
                <IconArrow />
              </a>
              <a href="#reserver" className="u-alveole-btn">
                {ctx.cta}
              </a>
            </div>
          </div>

          <div {...rv("up", 100)} className="u-alveole-map @4xl:min-h-[38rem]">
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 py-14 text-center">
              <span className="u-alveole-marker" aria-hidden>
                <Hexa />
              </span>
              <p className="u-alveole-h3 u-alveole-metal text-[clamp(1.3rem,2.4cqw,2rem)]!">{city || c.businessName}</p>
              {address && <p className="max-w-xs text-[15px] text-(--u-mute)">{address}</p>}
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="u-alveole-btn u-alveole-btn-ghost u-alveole-btn-sm mt-2">
                Ouvrir le plan
              </a>
            </div>
            {(phone || email) && (
              <div className="u-alveole-contact" data-n={phone && email ? 2 : 1}>
                {phone && (
                  <a href={telHref(phone)}>
                    <IconPhone />
                    <span className="u-alveole-fig text-[1.05rem] font-bold tracking-[0.02em] tabular-nums">{phone}</span>
                  </a>
                )}
                {email && (
                  <a href={`mailto:${email}`}>
                    <IconMail />
                    <span className="text-[15px] text-(--u-mute)">{email}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </Sec>

      <footer className="u-alveole-foot">
        <i className="u-alveole-hexbg" data-at="br" aria-hidden />
        <div className={`${wrap} pt-16 pb-28 @3xl:pb-10 @4xl:pt-20`}>
          <div className="grid gap-x-12 gap-y-12 @3xl:grid-cols-2 @5xl:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
            <div>
              <div className="flex items-center gap-5">
                <Logo name={c.businessName} xl />
                <p className="u-alveole-brand text-[1.3rem]!">{c.businessName}</p>
              </div>
              <p className="mt-6 max-w-sm text-[15px] text-(--u-mute)">
                {c.activity}
                {city && ` · ${city}`}
              </p>
              <a href="#reserver" className="u-alveole-btn u-alveole-btn-sm mt-7">
                {ctx.cta}
              </a>
            </div>
            <nav aria-label="Pied de page">
              <p className="u-alveole-foot-title">Navigation</p>
              <ul className="u-alveole-foot-list">
                {[...links.slice(0, 5), { href: "#reserver", label: ctx.cta }, { href: "#infos", label: "Infos pratiques" }].map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="u-alveole-foot-title">Adresse</p>
              <div className="mt-5 grid gap-1.5 text-[15px]">
                <p className="font-semibold tracking-[0.02em] uppercase">{c.businessName}</p>
                {address && <p className="text-(--u-mute)">{address}</p>}
                {phone && (
                  <a href={telHref(phone)} className="inline-flex min-h-8 items-center text-(--u-mute) tabular-nums hover:text-(--u-led)">
                    {phone}
                  </a>
                )}
              </div>
            </div>
            {summary.length > 0 && (
              <div>
                <p className="u-alveole-foot-title">Horaires</p>
                <dl className="u-alveole-foot-hours">
                  {summary.map((h) => (
                    <div key={h.days}>
                      <dt>{h.days}</dt>
                      <dd className={h.hours === "Fermé" ? "opacity-60" : ""}>{h.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-(--u-line) pt-6">
            <p className="text-[13px] text-(--u-mute)">
              © {c.businessName}
              {city && ` · ${city}`}
            </p>
            <FictitiousNote c={c} dark />
          </div>
        </div>
      </footer>
    </div>
  );
}
