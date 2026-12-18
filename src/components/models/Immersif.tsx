import type { CSSProperties, ReactNode } from "react";
import { photoAt } from "@/lib/catalog/photos";
import type { SiteBlock } from "@/lib/types";
import { FictitiousNote, HoursList, Paragraphs, rv } from "../templates/parts";
import { Booking } from "./Booking";
import { Coverflow } from "./Coverflow";
import { DepthStage } from "./DepthStage";
import { focusOf, IconArrow, IconCheck, IconPhone, mapsHref, Pic, points, telHref, type ModelCtx } from "./shared";
import { Tabs } from "./Tabs";

const wrap = "mx-auto w-full max-w-[80rem] px-5 @3xl:px-10";
const num = (i: number) => String(i).padStart(2, "0");
const glass = "md-glass rounded-[22px]";

function Head({ kicker, title, center = false }: { kicker?: string; title?: string; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      {kicker && <p {...rv("up")} className="text-[12px] font-semibold tracking-[0.26em] text-(--accent-l) uppercase">{kicker}</p>}
      {title && <h2 {...rv("up", 70)} className="mt-3 font-display text-[clamp(2.2rem,5.2cqw,4.4rem)] leading-[1] tracking-tight">{title}</h2>}
    </div>
  );
}

/** Immersif : la caméra avance dans l'image. Ouverture mise en scène, parcours en chapitres, action toujours à portée de main. */
export function Immersif({ ctx }: { ctx: ModelCtx }) {
  const { c } = ctx;
  const phone = c.contact.phone.trim();
  const scene = ctx.scene ?? { kind: "visite" as const, hero: 0, chapters: [] };
  const n = ctx.photos.length;
  const at = (i: number) => (n ? ((i % n) + n) % n : 0);
  const heroI = at(scene.hero);
  const shot = (i: number) => ({ src: ctx.photos[at(i)] ?? "", focus: focusOf(ctx, at(i)) });
  const live = ctx.hd && n > 0;
  const chapters = scene.chapters.filter((ch) => ch.title);
  const flow = ctx.photos.slice(1, 6);
  const captions = ctx.blocks.find((b) => b.type === "gallery")?.items?.map((i) => i.title) ?? [];

  const nav = (
    <nav className={`${wrap} relative z-10 flex items-center justify-between gap-4 py-5 @3xl:py-6`}>
      <span className="font-display text-[1.4rem] leading-none tracking-tight @3xl:text-[1.6rem]">{c.businessName}</span>
      <div className="hidden items-center gap-8 text-[14px] font-medium text-white/80 @4xl:flex">
        <a href="#offre" className="md-nav">{ctx.offerTitle}</a>
        <a href="#infos" className="md-nav">Infos pratiques</a>
        {phone && <a href={telHref(phone)} className="md-nav tabular-nums">{phone}</a>}
      </div>
      <a href="#reserver" className="md-btn md-btn-accent !px-5 !py-2.5 text-[13px]">{ctx.cta}</a>
    </nav>
  );
  const pitch = (center = false) => (
    <div className={center ? "mx-auto max-w-3xl text-center" : ""}>
      <p className="md-fade text-[12px] font-semibold tracking-[0.26em] text-(--accent-l) uppercase">{c.activity}{c.contact.city && ` · ${c.contact.city}`}</p>
      <h1 className={`mt-4 font-display text-[clamp(2.6rem,6.6cqw,5.8rem)] leading-[0.98] tracking-tight ${center ? "" : "max-w-[14ch]"}`} data-model-title>{c.title}</h1>
      {ctx.tagline && <p className="md-fade mt-5 max-w-xl text-[clamp(1.05rem,1.7cqw,1.3rem)] leading-snug text-white/75" style={{ animationDelay: "250ms" }}>{ctx.tagline}</p>}
      <div className={`md-fade mt-8 flex flex-wrap gap-3 ${center ? "justify-center" : ""}`} style={{ animationDelay: "400ms" }}>
        <a href="#reserver" className="md-btn md-btn-accent">{ctx.cta}<IconArrow /></a>
        <a href="#offre" className="md-btn md-btn-ghost">{ctx.ctaMore}</a>
      </div>
    </div>
  );

  const opening =
    scene.kind === "plat" ? (
      // Produit phare : gros plan en relief, entouré de ce qui le compose.
      <header data-sc="out" className="relative isolate flex min-h-[var(--vh,100svh)] flex-col overflow-hidden text-white" data-scene="plat">
        <img src={photoAt(ctx.photos[heroI] ?? "", 96)} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-45 blur-3xl" />
        <div className="md-aura absolute inset-0 -z-10" />
        {nav}
        <div className={`${wrap} grid flex-1 items-center gap-10 pb-28 @4xl:grid-cols-[1fr_1.05fr] @4xl:gap-6`}>
          <div className="st-out order-2 @4xl:order-1">{pitch()}</div>
          <div className="md-plate order-1 mx-auto @4xl:order-2">
            <div className="md-plate-disc">
              <Pic ctx={ctx} i={heroI} eager sizes="(min-width: 900px) 40vw, 80vw" className="h-full w-full" />
              {live && <DepthStage shots={[shot(heroI)]} strength={0.032} />}
            </div>
            <span className="md-plate-ring" aria-hidden />
            {(scene.chips ?? []).slice(0, 7).map((chip, i, all) => {
              const a = (i / all.length) * Math.PI * 2 - Math.PI / 2 + 0.35;
              return (
                <span key={chip} className="md-chip" style={{ left: `${50 + Math.cos(a) * 50}%`, top: `${50 + Math.sin(a) * 50}%`, "--i": i } as CSSProperties}>
                  {chip}
                </span>
              );
            })}
          </div>
        </div>
      </header>
    ) : scene.kind === "vitrine" ? (
      // Réalisations ou produits : ils défilent en volume, on les fait tourner.
      <header className="relative isolate flex min-h-[var(--vh,100svh)] flex-col overflow-hidden text-white" data-scene="vitrine">
        <img src={photoAt(ctx.photos[0] ?? "", 96)} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-35 blur-3xl" />
        <div className="md-aura absolute inset-0 -z-10" />
        {nav}
        <div className={`${wrap} flex flex-1 flex-col justify-center gap-8 pt-4 pb-28`}>
          {pitch(true)}
          <Coverflow labels={flow.map((_, i) => captions[i] ?? `${c.businessName} — ${num(i + 1)}`)}>
            {flow.map((_, i) => (
              <Pic key={i} ctx={ctx} i={i + 1} eager={i < 2} sizes="(min-width: 900px) 40vw, 76vw" className="h-full w-full" />
            ))}
          </Coverflow>
        </div>
      </header>
    ) : (
      // Visite : on entre dans le lieu, la caméra suit le regard et avance au défilement.
      <header data-sc="out" className="relative isolate flex min-h-[var(--vh,100svh)] flex-col overflow-hidden text-white" data-scene="visite">
        <div className="absolute inset-0 -z-10">
          <Pic ctx={ctx} i={heroI} eager sizes="(max-width: 767px) 250vw, 110vw" className="h-full w-full" />
          {live && <DepthStage shots={[shot(heroI)]} strength={0.03} />}
        </div>
        {/* Deux voiles : un pour le haut et le bas de l'image, un derrière le titre, pour qu'il reste lisible sur une photo claire. */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.62)_0%,rgba(0,0,0,.16)_30%,rgba(0,0,0,.4)_58%,rgba(0,0,0,.9)_100%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.5)_0%,rgba(0,0,0,.22)_42%,transparent_72%)]" />
        {nav}
        <div className={`${wrap} st-out mt-auto pb-28 @3xl:pb-32`}>
          {pitch()}
          <p className="md-fade mt-10 flex items-center gap-3 text-[12px] font-semibold tracking-[0.24em] text-white/60 uppercase"><span className="h-px w-10 bg-white/50" />Faites défiler pour entrer</p>
        </div>
      </header>
    );

  const block = (b: SiteBlock, k: number): ReactNode => {
    switch (b.type) {
      case "offer": {
        const list = (items: typeof c.services) => (
          <ul>
            {items.map((s) => (
              <li key={s.id} className="border-b border-white/10 py-4 last:border-b-0">
                <div className="flex items-baseline gap-3">
                  <span className="text-[17px] font-medium">{s.name}</span>
                  <span className="mb-1 flex-1 border-b border-dotted border-white/20" />
                  {s.price && <span className="font-display text-[18px] max-w-[38cqw] text-right text-(--accent-l) tabular-nums">{s.price}</span>}
                </div>
                {s.description && <p className="mt-1 text-[15px] text-white/55">{s.description}</p>}
              </li>
            ))}
          </ul>
        );
        return (
          <section key={k} id="offre" className="scroll-mt-10 py-20 @3xl:py-28">
            <div className={`${wrap} grid gap-10 @4xl:grid-cols-[0.8fr_1fr] @4xl:gap-14`}>
              <div className="@4xl:sticky @4xl:top-10 @4xl:self-start">
                <Head kicker={b.kicker} title={b.title ?? ctx.offerTitle} />
                {b.text && <p {...rv("up", 120)} className="mt-5 max-w-md text-[15px] leading-relaxed text-white/55">{b.text}</p>}
                <div {...rv("clip", 160)} className="mt-8 hidden overflow-hidden rounded-[22px] @4xl:block">
                  <Pic ctx={ctx} i={3} sizes="45vw" className="st-px aspect-[4/3] w-full" />
                </div>
              </div>
              <div {...rv("up", 100)} className={`${glass} p-5 @3xl:p-8`}>
                {ctx.groups.length > 1 ? (
                  <Tabs labels={ctx.groups.map((g) => g.name || "Tout")} tabClass="md-tab-dark">{ctx.groups.map((g) => <div key={g.name}>{list(g.items)}</div>)}</Tabs>
                ) : (
                  list(c.services)
                )}
                <a href="#reserver" className="md-btn md-btn-accent mt-7">{ctx.cta}<IconArrow /></a>
              </div>
            </div>
          </section>
        );
      }
      case "feature":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={`${wrap} grid items-center gap-10 @4xl:grid-cols-2 @4xl:gap-16`}>
              <div {...rv("scale")} className={`md-tilt relative ${k % 2 ? "@4xl:order-2" : ""}`}>
                <div className="overflow-hidden rounded-[26px]">
                  <Pic ctx={ctx} i={b.photo ?? 1} sizes="(min-width: 900px) 85vw, 180vw" className="st-px aspect-[4/5] w-full @4xl:aspect-[5/6]" />
                </div>
                <span className="md-glow" aria-hidden />
              </div>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p {...rv("up", 120)} className="mt-6 text-[17px] leading-[1.75] text-white/70">{b.text}</p>}
                <ul {...rv("up", 180)} className="mt-7 space-y-3">
                  {points(b.items).map((p) => (
                    <li key={p} className={`${glass} flex items-center gap-3 !rounded-full px-4 py-2.5 text-[15px]`}>
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-(--accent) text-(--on-accent)"><IconCheck className="h-3 w-3" /></span>
                      {p}
                    </li>
                  ))}
                </ul>
                <a {...rv("up", 240)} href="#reserver" className="md-link mt-9 text-white">{ctx.cta}<IconArrow /></a>
              </div>
            </div>
          </section>
        );
      case "plans":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}>
              <Head kicker={b.kicker} title={b.title} center />
              <div className="md-snap mt-12 @4xl:grid @4xl:grid-cols-(--cols) @4xl:gap-5" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((p, i) => (
                  <article key={p.title} {...rv("up", i * 80)} className={`${glass} md-lift flex w-[80%] shrink-0 snap-start flex-col p-7 @4xl:w-auto @4xl:p-8`}>
                    <h3 className="text-[12px] font-semibold tracking-[0.22em] text-(--accent-l) uppercase">{p.title}</h3>
                    <p className="mt-5 font-display text-[clamp(2.4rem,4.4cqw,3.4rem)] leading-none tracking-tight">{p.value}</p>
                    {p.text && <p className="mt-4 text-[15px] leading-relaxed text-white/60">{p.text}</p>}
                    {p.points && p.points.length > 0 && (
                      <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6 text-[15px] text-white/80">
                        {p.points.map((x) => (
                          <li key={x} className="flex items-start gap-2.5"><IconCheck className="mt-1 h-3.5 w-3.5 shrink-0 text-(--accent-l)" />{x}</li>
                        ))}
                      </ul>
                    )}
                    <a href="#reserver" className="md-link mt-auto pt-7 text-white">{ctx.cta}<IconArrow /></a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      case "steps":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={`${wrap} grid gap-10 @4xl:grid-cols-[0.8fr_1fr] @4xl:gap-16`}>
              <Head kicker={b.kicker} title={b.title} />
              <ol data-sc="" className="md-line relative space-y-9 pl-10">
                {(b.items ?? []).map((s, i) => (
                  <li key={s.title} {...rv("up", i * 80)} className="relative">
                    <span className="absolute top-0 -left-10 grid h-7 w-7 place-items-center rounded-full bg-(--ink) text-[11px] font-semibold text-(--accent-l) ring-1 ring-(--accent)/60 tabular-nums">{i + 1}</span>
                    <h3 className="font-display text-[1.6rem] leading-tight">{s.title}</h3>
                    {s.text && <p className="mt-2 text-[16px] leading-relaxed text-white/60">{s.text}</p>}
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
              <div {...rv("up", 100)} className={`${glass} mx-auto mt-12 max-w-3xl p-5 @3xl:p-8`}>
                <Tabs labels={(b.items ?? []).map((d) => d.title)} tabClass="md-tab-dark">
                  {(b.items ?? []).map((d) => (
                    <ul key={d.title}>
                      {(d.points ?? []).map((x) => {
                        const [time, ...rest] = x.split(" · ");
                        return (
                          <li key={x} className="flex items-baseline gap-5 border-b border-white/10 py-4 last:border-b-0">
                            <span className="w-16 shrink-0 font-display text-[1.25rem] text-(--accent-l) tabular-nums">{time}</span>
                            <span className="text-[17px]">{rest.join(" · ")}</span>
                          </li>
                        );
                      })}
                    </ul>
                  ))}
                </Tabs>
              </div>
              {b.text && <p className="mt-6 text-center text-sm text-white/50">{b.text}</p>}
            </div>
          </section>
        );
      case "facts":
        return (
          <section key={k} className={`${wrap} py-6`}>
            <dl className={`${glass} grid divide-y divide-white/10 @3xl:grid-cols-3 @3xl:divide-x @3xl:divide-y-0`}>
              {(b.items ?? []).map((f, i) => (
                <div key={f.title} {...rv("up", i * 80)} className="px-6 py-8 text-center @3xl:py-12">
                  <dd className="md-shine font-display text-[clamp(2.4rem,5cqw,3.8rem)] leading-none tracking-tight">{f.value}</dd>
                  <dt className="mt-3 text-[12px] tracking-[0.18em] text-white/55 uppercase">{f.title}</dt>
                </div>
              ))}
            </dl>
          </section>
        );
      case "faq":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={`${wrap} grid gap-10 @4xl:grid-cols-[0.8fr_1fr] @4xl:gap-16`}>
              <Head kicker={b.kicker} title={b.title} />
              <div className="space-y-3">
                {(b.items ?? []).map((q, i) => (
                  <details key={q.title} {...rv("up", i * 50)} className={`md-faq ${glass} px-6`}>
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-[17px] font-medium">
                      {q.title}
                      <span className="md-faq-mark" aria-hidden />
                    </summary>
                    <p className="pb-6 text-[16px] leading-relaxed text-white/65">{q.text}</p>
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
              <Head kicker={b.kicker} title={b.title} center />
              <div className="mt-12 grid gap-5 @xl:grid-cols-2 @4xl:grid-cols-(--cols)" style={{ "--cols": `repeat(${Math.min(4, b.items?.length ?? 1)}, minmax(0, 1fr))` } as CSSProperties}>
                {(b.items ?? []).map((m, i) => (
                  <article key={m.title} {...rv("up", i * 70)} className={`${glass} md-lift p-7`}>
                    <span className="grid h-14 w-14 place-items-center rounded-full font-display text-lg text-(--accent-l) ring-1 ring-(--accent)/60">
                      {m.title.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).map((w) => w[0]).slice(0, 2).join("")}
                    </span>
                    <h3 className="mt-5 font-display text-[1.4rem] leading-tight">{m.title}</h3>
                    {m.value && <p className="mt-1 text-[12px] tracking-[0.16em] text-(--accent-l) uppercase">{m.value}</p>}
                    {m.text && <p className="mt-3 text-[15px] leading-relaxed text-white/60">{m.text}</p>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      case "zone":
        return (
          <section key={k} className="py-16 @3xl:py-24">
            <div className={`${wrap} grid items-center gap-8 @4xl:grid-cols-2 @4xl:gap-16`}>
              <div>
                <Head kicker={b.kicker} title={b.title} />
                {b.text && <p className="mt-5 text-[16px] leading-relaxed text-white/65">{b.text}</p>}
              </div>
              <ul className="flex flex-wrap gap-2.5">
                {points(b.items).map((p, i) => (
                  <li key={p} {...rv("up", i * 40)} className={`${glass} !rounded-full px-4 py-2 text-[15px]`}>{p}</li>
                ))}
              </ul>
            </div>
          </section>
        );
      case "gallery":
        return (
          <section key={k} className="py-20 @3xl:py-28">
            <div className={wrap}><Head kicker={b.kicker} title={b.title} /></div>
            <div className="md-snap md-strip mt-10 px-5 @3xl:px-10">
              {ctx.photos.slice(1, 6).map((_, i) => (
                <figure key={i} {...rv("scale", i * 60)} className="relative w-[78%] shrink-0 snap-center overflow-hidden rounded-[22px] @3xl:w-[46%] @5xl:w-[36%]">
                  <Pic ctx={ctx} i={i + 1} sizes="(min-width: 768px) 85vw, 150vw" className="aspect-[4/5] w-full" />
                  <figcaption className="absolute inset-x-0 bottom-0 flex items-baseline gap-3 bg-gradient-to-t from-black/80 to-transparent p-5 pt-14 text-[15px] font-medium">
                    <span className="text-[12px] text-(--accent-l) tabular-nums">{num(i + 1)}</span>
                    {b.items?.[i]?.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        );
      case "booking":
        return (
          <section key={k} id="reserver" className="relative isolate scroll-mt-6 overflow-hidden py-20 @3xl:py-28">
            <img src={photoAt(ctx.photos[0] ?? "", 96)} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-40 blur-3xl" />
            <div className={`${wrap} grid gap-10 @4xl:grid-cols-[0.9fr_1fr] @4xl:gap-16`}>
              <div>
                <Head kicker={b.kicker ?? c.businessName} title={b.title ?? ctx.cta} />
                {b.text && <p {...rv("up", 120)} className="mt-6 max-w-md text-[17px] leading-relaxed text-white/70">{b.text}</p>}
                {phone && (
                  <a {...rv("up", 180)} href={telHref(phone)} className="mt-9 inline-flex items-center gap-3 font-display text-[1.7rem] tracking-tight">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-(--accent) text-(--on-accent)"><IconPhone /></span>
                    {phone}
                  </a>
                )}
              </div>
              <div {...rv("up", 100)} className={`${glass} p-6 @3xl:p-9`}>
                <Booking mode={b.mode ?? "contact"} options={c.services.map((s) => ({ name: s.name, price: s.price }))} demo={c.fictitious} business={c.businessName} phone={phone} email={c.contact.email} submitLabel={ctx.cta} dark />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="md-dark bg-(--ink) text-white">
      {opening}

      <section className="py-20 @3xl:py-28">
        <div className={`${wrap} max-w-4xl text-center`}>
          <p {...rv("up")} className="text-[12px] font-semibold tracking-[0.26em] text-(--accent-l) uppercase">{c.businessName}</p>
          <div {...rv("up", 80)} className="mt-6 space-y-6 [&>p]:text-[17px] [&>p]:leading-[1.8] [&>p]:text-white/65 [&>p:first-child]:font-display [&>p:first-child]:text-[clamp(1.5rem,3cqw,2.3rem)] [&>p:first-child]:leading-[1.3] [&>p:first-child]:text-white">
            <Paragraphs text={c.intro} />
          </div>
        </div>
      </section>

      {chapters.length > 1 && (
        // Parcours : épinglé à l'écran, chaque chapitre s'efface dans le suivant pendant que la caméra avance.
        <section data-sc="pin" className="md-jr" style={{ "--n": chapters.length } as CSSProperties} data-journey>
          <div className="md-jr-stick">
            {live && <DepthStage shots={chapters.map((ch) => shot(ch.photo))} className="md-jr-canvas" strength={0.026} />}
            {chapters.map((ch, i) => (
              <article key={i} className="md-jr-ch" style={{ "--i": i } as CSSProperties} data-first={i === 0 || undefined} data-last={i === chapters.length - 1 || undefined}>
                <Pic ctx={ctx} i={at(ch.photo)} sizes="(max-width: 767px) 250vw, 110vw" className="md-jr-img" />
                <div className="md-jr-shade" />
                <div className={`${wrap} md-jr-text`}>
                  <p className="text-[12px] font-semibold tracking-[0.26em] text-(--accent-l) uppercase tabular-nums">{num(i + 1)} / {num(chapters.length)}</p>
                  <h3 className="mt-3 font-display text-[clamp(2.4rem,6.4cqw,5.4rem)] leading-[0.98] tracking-tight">{ch.title}</h3>
                  <p className="mt-4 max-w-lg text-[clamp(1.05rem,1.8cqw,1.3rem)] leading-snug text-white/80">{ch.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {ctx.blocks.map(block)}

      <section id="infos" className="scroll-mt-6 py-20 @3xl:py-24">
        <div className={`${wrap} grid gap-5 @3xl:grid-cols-3`}>
          <div className={`${glass} p-7`}>
            <h2 className="font-display text-[1.6rem]">Horaires</h2>
            <HoursList c={c} className="mt-4 text-[15px]" rowClass="border-b border-white/10" />
            {!c.hoursConfirmed && !c.fictitious && <p className="mt-3 text-xs text-white/45">Horaires indicatifs, à confirmer par téléphone.</p>}
          </div>
          <div className={`${glass} p-7`}>
            <h2 className="font-display text-[1.6rem]">Accès</h2>
            <address className="mt-4 text-[16px] leading-relaxed not-italic text-white/70">{c.contact.address}<br />{c.contact.postalCode} {c.contact.city}</address>
            <a href={mapsHref(c.contact)} target="_blank" rel="noopener noreferrer" className="md-link mt-5 text-white">Voir l&apos;itinéraire<IconArrow /></a>
          </div>
          <div className={`${glass} p-7`}>
            <h2 className="font-display text-[1.6rem]">Contact</h2>
            <ul className="mt-4 space-y-2 text-[16px] text-white/70">
              {phone && <li><a href={telHref(phone)} className="tabular-nums">{phone}</a></li>}
              {c.contact.email && <li><a href={`mailto:${c.contact.email}`} className="break-all">{c.contact.email}</a></li>}
            </ul>
            <a href="#reserver" className="md-btn md-btn-accent mt-6">{ctx.cta}<IconArrow /></a>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 pt-8 pb-24">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 text-sm text-white/50`}>
          <span><span className="font-display text-base text-white">{c.businessName}</span> · {c.activity}{c.contact.city && ` · ${c.contact.city}`}</span>
          <FictitiousNote c={c} dark />
        </div>
      </footer>
    </div>
  );
}
