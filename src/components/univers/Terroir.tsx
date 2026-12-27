import type { CSSProperties, ReactNode } from "react";
import type { SiteBlock } from "@/lib/types";
import { Booking } from "../models/Booking";
import { fullAddress, hoursSummary, IconArrow, mapsHref, Pic, points, telHref, type ModelCtx } from "../models/shared";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";

/* ---------- Petits outils de l'univers ---------- */

const PETITS_MOTS = new Set(["le", "la", "les", "de", "du", "des", "chez", "au", "aux", "et", "&", "l", "d"]);

/** Monogramme : initiales du nom, sans les petits mots (« Chez Marguerite & Fils » → MF). */
function monogramme(name: string) {
  const words = name.split(/[\s'’.,·–-]+/).filter(Boolean);
  const kept = words.filter((w) => !PETITS_MOTS.has(w.toLowerCase()));
  return (kept.length ? kept : words)
    .slice(0, 2)
    .map((w) => Array.from(w)[0].toUpperCase())
    .join("");
}

const initiales = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^\p{Lu}/u.test(w))
    .map((w) => Array.from(w)[0])
    .slice(0, 2)
    .join("") || (Array.from(name.trim())[0] ?? "");

/** Espaces insécables avant la ponctuation haute : « ? » ne part jamais seul à la ligne. */
const fine = (t: string) => t.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

/** Titre dont le dernier mot passe en italique (la ponctuation isolée reste accrochée au mot qui la précède). */
function Titre({ text }: { text: string }) {
  const t = text.trim();
  let cut = t.lastIndexOf(" ");
  if (cut > 0 && /^[?!:;»]+$/.test(t.slice(cut + 1))) cut = t.lastIndexOf(" ", cut - 1);
  if (cut < 0) return <em>{fine(t)}</em>;
  return (
    <>
      {fine(t.slice(0, cut))} <em>{fine(t.slice(cut + 1))}</em>
    </>
  );
}

/** Le cachet de l'artisan : nom et ville en couronne, monogramme au centre. */
function Tampon({ id, name, city, mono, className = "" }: { id: string; name: string; city: string; mono: string; className?: string }) {
  const unit = `${[name, city].filter(Boolean).join(" · ").toUpperCase()} · `;
  const ring = unit.repeat(Math.max(1, Math.round(40 / unit.length)));
  const size = Math.max(4.6, Math.min(9.2, 250 / (ring.length * 0.78)));
  return (
    <svg viewBox="0 0 120 120" className={`tr-tampon ${className}`} aria-hidden focusable="false">
      <defs>
        <path id={id} d="M19,60 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0" />
      </defs>
      <circle cx="60" cy="60" r="56.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="60" cy="60" r="52.6" fill="none" stroke="currentColor" strokeWidth="0.7" />
      <text className="tr-tampon-couronne" fontSize={size} fill="currentColor">
        <textPath href={`#${id}`} textLength="255" lengthAdjust="spacing">
          {ring}
        </textPath>
      </text>
      <circle cx="60" cy="60" r="35.5" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="0.4 3" strokeLinecap="round" />
      <text className="tr-tampon-mono" x="60" y="61" textAnchor="middle" dominantBaseline="central" fontSize={mono.length > 1 ? 31 : 38} fill="currentColor">
        {mono}
      </text>
      <path d="M44,81 q8,3.4 16,0 q8,-3.4 16,0" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

/** Le petit sceau de la navigation : le cœur du cachet, sans la couronne. */
function Sceau({ mono }: { mono: string }) {
  return (
    <svg viewBox="0 0 48 48" className="tr-sceau" aria-hidden focusable="false">
      <circle cx="24" cy="24" r="22.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="19.2" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="0.3 2.4" strokeLinecap="round" />
      <text className="tr-tampon-mono" x="24" y="24.6" textAnchor="middle" dominantBaseline="central" fontSize={mono.length > 1 ? 17 : 21} fill="currentColor">
        {mono}
      </text>
    </svg>
  );
}

const CRETES = [
  "M0,30 C80,28 130,12 200,14 C250,15 280,26 340,24 C420,21 470,5 540,7 C600,9 640,24 720,23 C800,22 850,13 910,15 C980,17 1010,29 1080,27 C1130,26 1160,22 1200,24",
  "M0,22 C70,24 110,30 180,27 C260,23 300,8 370,10 C430,12 470,25 540,26 C620,27 680,16 740,13 C800,10 850,6 920,12 C990,18 1040,28 1110,27 C1150,26 1180,24 1200,25",
  "M0,26 C90,27 150,20 220,17 C290,14 330,22 400,24 C470,26 520,12 600,9 C670,6 720,18 790,21 C860,24 930,26 1000,20 C1060,15 1120,17 1200,21",
];

/** Ligne de crête à main levée : séparateur de sections. */
function Crete({ v = 0 }: { v?: number }) {
  return (
    <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className={`tr-crete ${v % 2 ? "tr-miroir" : ""}`} aria-hidden focusable="false">
      <path d={CRETES[v % CRETES.length]} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Relief plein : le papier d'une section monte en collines sur la précédente (ou la suivante). Le dessin est dans la feuille de style. */
function Relief({ v = 0, bas = false }: { v?: number; bas?: boolean }) {
  return <span className={`tr-relief tr-relief-${v % 3} ${bas ? "tr-relief-bas" : ""} ${v % 2 ? "tr-miroir" : ""}`} aria-hidden />;
}

/** Brin : la petite feuille qui marque les points clés. */
const Brin = () => (
  <svg viewBox="0 0 24 24" className="tr-brin" aria-hidden focusable="false">
    <path d="M4,20 C6,12 11,6 20,4 C19,13 14,19 4,20 Z" fill="currentColor" opacity="0.18" />
    <path d="M4,20 C6,12 11,6 20,4 C19,13 14,19 4,20 Z M4,20 C8,15 12,11 16,8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SENTIER = ["M50,0 C50,28 20,22 20,50 C20,78 50,72 50,100", "M50,0 C50,28 80,22 80,50 C80,78 50,72 50,100"];

/** Un tronçon du sentier en pointillé, qui passe par la borne de l'étape. */
function Troncon({ cote }: { cote: number }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="tr-troncon" aria-hidden focusable="false">
      <path d={SENTIER[cote % 2]} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeDasharray="0.1 8.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Courbe souple qui passe par tous les points (pour relier les lieux de la carte). */
function courbe(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)},${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)},${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)},${f(p2.y)}`;
  }
  return d;
}

const RAYONS = [1, 0.7, 0.94, 0.64, 1, 0.76];
const CARTE_MAX = 12;

/** Position des lieux sur la carte : une tournée qui s'enroule autour du point de départ. */
function tournee(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((-148 + (i * 360) / n) * Math.PI) / 180;
    const r = RAYONS[i % RAYONS.length];
    const x = 50 + Math.cos(a) * 34 * r;
    const y = 50 + Math.sin(a) * 37 * r;
    return { x, y, cote: x < 45 ? "g" : x > 55 ? "d" : y < 50 ? "h" : "b" };
  });
}

function Head({ kicker, title, clair = false, centre = false }: { kicker?: string; title?: string; clair?: boolean; centre?: boolean }) {
  return (
    <div className={`tr-head ${clair ? "tr-head-clair" : ""} ${centre ? "tr-head-centre" : ""}`}>
      {kicker && (
        <p {...rv("up")} className="tr-sur">
          {kicker}
        </p>
      )}
      {title && (
        <h2 {...rv("up", 60)} className="tr-h2">
          <Titre text={title} />
        </h2>
      )}
    </div>
  );
}

const galet = (i: number) => `tr-g${(i % 4) + 1}`;

/** Terroir : papier de lin, galets, cachet d'artisan et sentiers en pointillé. La matière avant tout. */
export function Terroir({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const city = c.contact.city.trim();
  const mono = monogramme(c.businessName);
  const hours = hoursSummary(c).filter((h) => h.hours !== "Fermé")[0];
  const address = fullAddress(c);
  const lieu = `${c.activity}${city ? ` · ${city}` : ""}`;
  const tampon = (id: string, className = "") => <Tampon id={`tr-arc-${id}`} name={c.businessName} city={city} mono={mono} className={className} />;

  /** Texte de l'ouverture. Il est rendu deux fois : à l'encre sur le lin, et en clair dans le galet (là où le titre chevauche la photo). */
  const ouverture = (double: boolean) => (
    <div className="tr-ht">
      {double ? (
        <p className={`tr-h1 ${c.title.length > 46 ? "tr-h1-long" : ""}`}>
          <Titre text={c.title} />
        </p>
      ) : (
        <h1 className={`tr-h1 ${c.title.length > 46 ? "tr-h1-long" : ""}`} data-model-title>
          <Titre text={c.title} />
        </h1>
      )}
      <p className="tr-sur tr-ht-sur">{lieu}</p>
      {ctx.tagline && <p className="tr-ht-accroche">{fine(ctx.tagline)}</p>}
      <div className="tr-ht-actions">
        <a href="#reserver" className="tr-btn">
          {ctx.cta}
          <IconArrow />
        </a>
        <a href="#offre" className="tr-lien">
          {ctx.ctaMore}
        </a>
      </div>
    </div>
  );

  // Certaines sections sont posées sur une bande de lin plus soutenue, jamais deux de suite.
  const bandes: boolean[] = [];
  ctx.blocks.forEach((b, i) => bandes.push((b.type === "steps" || b.type === "team" || b.type === "planning") && !bandes[i - 1]));

  const block = (b: SiteBlock, k: number): ReactNode => {
    const bande = bandes[k];
    const sec = `tr-sec ${bande ? "tr-bande" : ""}`;
    // Entre deux sections sur le même papier, une ligne de crête ; autour d'une bande, son relief.
    const reliefs = bande ? (
      <>
        <Relief v={k} />
        <Relief v={k + 1} bas />
      </>
    ) : (
      !bandes[k - 1] && <Crete v={k} />
    );

    switch (b.type) {
      case "offer":
        return (
          <section key={k} id="offre" className={`${sec} scroll-mt-6`}>
            {reliefs}
            <div className="tr-wrap">
              <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} />
              <div {...rv("up", 80)} className="tr-carnet">
                {ctx.groups.length > 0 && (
                  <div className={`tr-carnet-pages ${ctx.groups.length > 1 ? "tr-carnet-rubriques" : ""}`}>
                    {ctx.groups.map((g, gi) => (
                      <div key={g.name || gi} className="tr-rubrique">
                        {g.name && <h3 className="tr-rubrique-nom">{g.name}</h3>}
                        <ul>
                          {g.items.map((s) => (
                            <li key={s.id} className="tr-ligne">
                              <div className="tr-ligne-tete">
                                <span className="tr-ligne-nom">{s.name}</span>
                                <span className="tr-pointilles" aria-hidden />
                                {s.price && <span className="tr-prix">{s.price}</span>}
                              </div>
                              {s.description && <p className="tr-ligne-desc">{fine(s.description)}</p>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
                <div className="tr-carnet-pied">
                  {b.text && <p className="tr-carnet-note">{fine(b.text)}</p>}
                  <a href="#reserver" className="tr-btn">
                    {ctx.cta}
                    <IconArrow />
                  </a>
                  {tampon("carnet", "tr-carnet-tampon")}
                </div>
              </div>
            </div>
          </section>
        );
      case "feature": {
        const flip = ctx.blocks.slice(0, k).filter((x) => x.type === "feature").length % 2 === 1;
        const pts = points(b.items);
        const photo = b.photo ?? 1;
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap grid items-center gap-12 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @3xl:gap-16 @5xl:gap-24">
              <div {...rv("up")} className={`tr-arche-cadre ${flip ? "@3xl:order-2 tr-arche-flip" : ""}`}>
                <div className="tr-arche">
                  <Pic ctx={ctx} i={photo} sizes="(min-width: 768px) 50vw, 100vw" className="h-full w-full" />
                </div>
                <div className={`tr-arche-galet ${galet(k + 1)}`}>
                  <Pic ctx={ctx} i={photo + 3} sizes="(min-width: 768px) 20vw, 40vw" className="h-full w-full" />
                </div>
              </div>
              <div>
                <Head kicker={b.kicker} title={b.title ?? c.activity} />
                {b.text && (
                  <p {...rv("up", 120)} className="tr-texte mt-6">
                    {fine(b.text)}
                  </p>
                )}
                {pts.length > 0 && (
                  <ul {...rv("up", 180)} className="tr-brins">
                    {pts.map((p) => (
                      <li key={p}>
                        <Brin />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <a {...rv("up", 220)} href="#reserver" className="tr-lien tr-lien-fort mt-9">
                  {ctx.cta}
                </a>
              </div>
            </div>
          </section>
        );
      }
      case "plans":
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap">
              <Head kicker={b.kicker} title={b.title ?? "Formules"} />
              <ol className="tr-formules">
                {(b.items ?? []).map((p, i) => (
                  <li key={p.title} {...rv("up", i * 70)} className="tr-formule">
                    <div className="tr-formule-nom">
                      <h3>{p.title}</h3>
                      {p.text && <p>{fine(p.text)}</p>}
                    </div>
                    {p.points && p.points.length > 0 && (
                      <ul className="tr-formule-points">
                        {p.points.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    )}
                    {p.value && (
                      <p className={`tr-formule-prix ${galet(i + k)}`}>
                        <span>{p.value}</span>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
              <div className="mt-10 flex justify-end">
                <a href="#reserver" className="tr-lien tr-lien-fort">
                  {ctx.cta}
                </a>
              </div>
            </div>
          </section>
        );
      case "steps":
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap">
              <Head kicker={b.kicker} title={b.title ?? "Le déroulé"} centre />
              <ol className="tr-sentier">
                {(b.items ?? []).map((s, i) => (
                  <li key={s.title} className={`tr-etape ${i % 2 ? "tr-etape-d" : "tr-etape-g"}`}>
                    <Troncon cote={i} />
                    <span className={`tr-borne ${galet(i)}`} aria-hidden>
                      {i + 1}
                    </span>
                    <div {...rv("up", 60)} className="tr-etape-texte">
                      <h3>{s.title}</h3>
                      {s.text && <p>{fine(s.text)}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      case "planning":
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap">
              <Head kicker={b.kicker} title={b.title ?? "La semaine"} />
              <div className="tr-arcade" style={{ "--n": Math.max(1, b.items?.length ?? 1) } as CSSProperties}>
                {(b.items ?? []).map((d, i) => (
                  <div key={d.title} {...rv("up", i * 50)} className="tr-jour">
                    <h3>{d.title}</h3>
                    <ul>
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        return rest.length ? (
                          <li key={x}>
                            <span className="tr-heure">{time}</span>
                            <span>{rest.join(" · ")}</span>
                          </li>
                        ) : (
                          <li key={x}>
                            <span>{x}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              {b.text && <p className="tr-note mt-7">{fine(b.text)}</p>}
            </div>
          </section>
        );
      case "facts":
        return (
          <section key={k} className={`${sec} tr-sec-courte`}>
            {reliefs}
            <div className="tr-wrap">
              {b.title ? <Head kicker={b.kicker} title={b.title} centre /> : <h2 className="sr-only">En quelques chiffres</h2>}
              <dl className={`tr-rondins ${b.title ? "mt-12" : ""}`}>
                {(b.items ?? []).map((f, i) => (
                  <div key={f.title} {...rv("up", i * 90)} className="tr-rondin-bloc">
                    <dt>{f.title}</dt>
                    <dd className={`tr-rondin ${galet(i + 1)} ${(f.value ?? "").length > 7 ? "tr-rondin-long" : (f.value ?? "").length > 3 ? "tr-rondin-moyen" : ""}`}>
                      <span>{f.value}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        );
      case "faq":
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap grid gap-10 @3xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.35fr)] @3xl:gap-16 @5xl:gap-24">
              <div>
                <Head kicker={b.kicker} title={b.title ?? "Questions fréquentes"} />
                <div {...rv("up", 120)} className={`tr-faq-photo ${galet(k)}`} aria-hidden>
                  <Pic ctx={ctx} i={k + 3} alt="" sizes="(min-width: 768px) 25vw, 60vw" className="h-full w-full" />
                </div>
              </div>
              <div className="tr-faq">
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)}>
                    <summary>
                      <span className="tr-faq-num" aria-hidden>
                        {i + 1}
                      </span>
                      <span className="tr-faq-q">{fine(q.title)}</span>
                      <span className="tr-faq-plus" aria-hidden />
                    </summary>
                    {q.text && <p>{fine(q.text)}</p>}
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case "team":
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap">
              <Head kicker={b.kicker} title={b.title ?? "L'équipe"} />
              <ul className="tr-equipe" style={{ "--n": Math.min(3, Math.max(1, b.items?.length ?? 1)) } as CSSProperties}>
                {(b.items ?? []).map((m, i) => (
                  <li key={m.title} {...rv("up", i * 80)} className="tr-membre">
                    <span className={`tr-membre-galet ${galet(i + k)}`} aria-hidden>
                      {initiales(m.title)}
                    </span>
                    <div>
                      <h3>{m.title}</h3>
                      {m.value && <p className="tr-role">{m.value}</p>}
                      {m.text && <p className="tr-membre-texte">{fine(m.text)}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      case "zone": {
        const lieux = points(b.items);
        const surCarte = lieux.slice(0, CARTE_MAX);
        const reste = lieux.slice(CARTE_MAX);
        const pos = tournee(surCarte.length);
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap">
              <div className="grid items-end gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @3xl:gap-16">
                <Head kicker={b.kicker} title={b.title ?? "Secteur d'intervention"} />
                {b.text && <p className="tr-texte">{fine(b.text)}</p>}
              </div>
              {lieux.length > 0 && (
                <>
                  {/* Grand format : une petite carte dessinée, la tournée part du commerce et relie les communes. */}
                  <div {...rv("up", 80)} className="tr-carte">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="tr-carte-fond" aria-hidden focusable="false">
                      <g fill="none" stroke="currentColor" strokeWidth="1">
                        <path vectorEffect="non-scaling-stroke" d="M50,31 C61,30 70,38 69,50 C68,62 60,70 49,69 C38,68 31,60 32,49 C33,38 40,32 50,31 Z" />
                        <path vectorEffect="non-scaling-stroke" d="M51,17 C68,15 84,29 83,50 C82,71 67,85 48,83 C29,81 17,68 18,48 C19,29 33,19 51,17 Z" />
                        <path vectorEffect="non-scaling-stroke" d="M52,3 C76,1 98,20 97,51 C96,82 74,99 47,97 C20,95 3,77 4,47 C5,19 28,5 52,3 Z" />
                        <path vectorEffect="non-scaling-stroke" d="M0,12 C6,9 10,4 13,0 M100,86 C94,90 90,95 88,100 M0,90 C5,93 8,97 9,100 M90,0 C92,5 96,9 100,11" />
                      </g>
                      <path d={courbe([{ x: 50, y: 50 }, ...pos])} fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeDasharray="0.1 8.5" vectorEffect="non-scaling-stroke" className="tr-carte-route" />
                    </svg>
                    <svg viewBox="0 0 40 40" className="tr-carte-nord" aria-hidden focusable="false">
                      <path d="M20,5 L25,24 L20,20 L15,24 Z" fill="currentColor" />
                      <path d="M20,20 L20,35 M12,29 h16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <ul>
                      <li className="tr-lieu tr-lieu-depart" style={{ left: "50%", top: "50%" }}>
                        <span className="tr-lieu-point" aria-hidden>
                          {mono}
                        </span>
                        {city && <span className="tr-lieu-nom">{city}</span>}
                      </li>
                      {surCarte.map((p, i) => (
                        <li key={p} className={`tr-lieu tr-lieu-${pos[i].cote}`} style={{ left: `${pos[i].x.toFixed(2)}%`, top: `${pos[i].y.toFixed(2)}%` }}>
                          <span className="tr-lieu-point" aria-hidden />
                          <span className="tr-lieu-nom">{p}</span>
                        </li>
                      ))}
                    </ul>
                    {reste.length > 0 && <p className="tr-carte-reste">{reste.join(" · ")}</p>}
                  </div>
                  {/* Petit format : la même tournée, déroulée comme une piste. */}
                  <ol className="tr-piste">
                    {city && (
                      <li className="tr-piste-depart">
                        <span className="tr-lieu-point" aria-hidden>
                          {mono}
                        </span>
                        <span>{city}</span>
                      </li>
                    )}
                    {lieux.map((p, i) => (
                      <li key={p} className={i % 2 ? "tr-piste-d" : "tr-piste-g"}>
                        <Troncon cote={i} />
                        <span className="tr-piste-point" aria-hidden />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </section>
        );
      }
      case "gallery": {
        const n = Math.min(6, Math.max(3, ctx.photos.length - 1));
        return (
          <section key={k} className={sec}>
            {reliefs}
            <div className="tr-wrap">
              <Head kicker={b.kicker} title={b.title ?? "En images"} />
              <div className="tr-galets" data-n={n}>
                {Array.from({ length: n }, (_, i) => (
                  <figure key={i} {...rv("scale", i * 60)} className={`tr-galet-fig tr-galet-${i + 1}`}>
                    <div className={`tr-galet-photo ${galet(i + k)}`}>
                      <Pic ctx={ctx} i={i + 1} sizes={i === 0 || i === 4 ? "(min-width: 768px) 45vw, 100vw" : "(min-width: 768px) 30vw, 60vw"} className="h-full w-full" />
                    </div>
                    {b.items?.[i]?.title && (
                      <figcaption>
                        <span aria-hidden>{i + 1}</span>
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
          <section key={k} id="reserver" className="tr-reserver scroll-mt-6">
            <Relief v={k} />
            <Relief v={k + 2} bas />
            <div className="tr-wrap grid gap-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] @3xl:gap-16 @5xl:gap-24">
              <div className="tr-reserver-texte">
                <Head kicker={b.kicker ?? c.businessName} title={b.title ?? ctx.cta} clair />
                {b.text && (
                  <p {...rv("up", 120)} className="tr-texte tr-texte-clair mt-6 max-w-md">
                    {fine(b.text)}
                  </p>
                )}
                {phone && (
                  <a {...rv("up", 180)} href={telHref(phone)} className="tr-reserver-tel">
                    {phone}
                  </a>
                )}
                {hours && (
                  <p className="tr-reserver-heures">
                    {hours.days} · {hours.hours}
                  </p>
                )}
                {tampon("reserver", "tr-reserver-tampon")}
              </div>
              <div {...rv("up", 100)} className="tr-feuille">
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="u-terroir">
      <header className="tr-ouverture">
        <nav className="tr-wrap tr-nav" aria-label="Navigation principale">
          <span className="tr-marque">
            <Sceau mono={mono} />
            <span className="tr-marque-nom">{c.businessName}</span>
          </span>
          <div className="tr-nav-liens">
            <a href="#offre" className="tr-nav-lien">
              <span>{ctx.offerTitle}</span>
            </a>
            <a href="#infos" className="tr-nav-lien">
              <span>Infos pratiques</span>
            </a>
            {phone && (
              <a href={telHref(phone)} className="tr-nav-lien tabular-nums">
                <span>{phone}</span>
              </a>
            )}
          </div>
          <a href="#reserver" className="tr-btn tr-btn-petit">
            {ctx.cta}
          </a>
        </nav>

        <div className="tr-scene">
          <div className="tr-scene-texte">{ouverture(false)}</div>
          <div className="tr-scene-galet">
            <Pic ctx={ctx} i={0} eager sizes="(min-width: 768px) 70vw, 100vw" className="h-full w-full" />
            <div className="tr-scene-voile" aria-hidden />
            <div className="tr-scene-double" aria-hidden inert>
              {ouverture(true)}
            </div>
          </div>
          <span className="tr-cachet" aria-hidden>
            {tampon("ouverture")}
          </span>
        </div>

        {(hours || address || phone) && (
          <dl className="tr-wrap tr-fiche">
            {hours && (
              <div>
                <dt>Horaires</dt>
                <dd>
                  {hours.days} · {hours.hours}
                </dd>
              </div>
            )}
            {address && (
              <div>
                <dt>Adresse</dt>
                <dd>{address}</dd>
              </div>
            )}
            {phone && (
              <div>
                <dt>Téléphone</dt>
                <dd>
                  <a href={telHref(phone)} className="tabular-nums">
                    {phone}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
      </header>

      <section className="tr-sec tr-presentation">
        <div className="tr-wrap grid items-center gap-12 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] @3xl:gap-14 @5xl:gap-24">
          <div className="tr-lettre">
            <p {...rv("up")} className="tr-sur">
              {lieu}
            </p>
            <h2 {...rv("up", 60)} className="tr-lettre-nom">
              {c.businessName}
            </h2>
            <div {...rv("up", 120)} className="tr-lettre-corps">
              <Paragraphs text={fine(c.intro)} />
            </div>
            <div {...rv("up", 160)} className="tr-lettre-signature">
              {tampon("lettre")}
              <a href="#offre" className="tr-lien tr-lien-fort">
                {ctx.ctaMore}
              </a>
            </div>
          </div>
          <div className="tr-duo">
            <div {...rv("up")} className="tr-duo-grand tr-g2">
              <Pic ctx={ctx} i={2} sizes="(min-width: 768px) 40vw, 90vw" className="h-full w-full" />
            </div>
            <div {...rv("up", 140)} className="tr-duo-petit tr-g3">
              <Pic ctx={ctx} i={3} sizes="(min-width: 768px) 22vw, 50vw" className="h-full w-full" />
            </div>
          </div>
        </div>
      </section>

      {ctx.blocks.map(block)}

      <section id="infos" className="tr-sec scroll-mt-6">
        {ctx.blocks.at(-1)?.type !== "booking" && <Crete v={1} />}
        <div className="tr-wrap">
          <Head kicker={lieu} title="Infos pratiques" />
          <div className="tr-infos">
            <div>
              <h3>Horaires</h3>
              <HoursList c={c} className="tr-horaires" rowClass="tr-horaire" />
              {!c.hoursConfirmed && !c.fictitious && <p className="tr-note mt-4">Horaires indicatifs, à confirmer par téléphone.</p>}
            </div>
            <div>
              <h3>Accès</h3>
              <address>
                {c.contact.address}
                {c.contact.address && <br />}
                {c.contact.postalCode} {city}
              </address>
              <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="tr-lien tr-lien-fort mt-5">
                Voir l&apos;itinéraire
              </a>
            </div>
            <div>
              <h3>Contact</h3>
              {(phone || c.contact.email) && (
                <ul className="tr-contacts">
                  {phone && (
                    <li>
                      <a href={telHref(phone)} className="tr-contact-tel tabular-nums">
                        {phone}
                      </a>
                    </li>
                  )}
                  {c.contact.email && (
                    <li>
                      <a href={`mailto:${c.contact.email}`} className="tr-contact-mail">
                        {c.contact.email}
                      </a>
                    </li>
                  )}
                </ul>
              )}
              <a href="#reserver" className="tr-btn mt-6">
                {ctx.cta}
                <IconArrow />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="tr-pied">
        <Relief v={2} />
        <div className="tr-wrap tr-pied-grille">
          {tampon("pied", "tr-pied-tampon")}
          <div>
            <p className="tr-pied-nom">{c.businessName}</p>
            <p className="tr-pied-lieu">{lieu}</p>
          </div>
          <ul className="tr-pied-liens">
            <li>
              <a href="#offre">{ctx.offerTitle}</a>
            </li>
            <li>
              <a href="#infos">Infos pratiques</a>
            </li>
            <li>
              <a href="#reserver">{ctx.cta}</a>
            </li>
          </ul>
        </div>
        <div className="tr-wrap tr-pied-note">
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
