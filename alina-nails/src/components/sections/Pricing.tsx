"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Price } from "@content/site";
import { useGsap, prefersReducedMotion } from "@/lib/gsap";
import { scrollState } from "@/lib/scroll";
import Button from "@/components/ui/Button";

type Tab = (typeof site.pricing.tabs)[number];

/**
 * Carte des prestations : les listes Mains puis Pieds s'enchaînent.
 * Le sélecteur suit la lecture (au bout des mains, « Pieds » s'allume) et,
 * au clic, fait défiler jusqu'à la liste voulue. Lignes qui se tracent et
 * prix qui comptent à l'apparition de chaque liste (GSAP).
 */
export default function Pricing() {
  const { pricing, contact } = site;
  const [active, setActive] = useState(0);
  const lists = useRef<(HTMLDivElement | null)[]>([]);

  // Catégorie active = dernière liste dont le haut a passé ~45 % de l'écran
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let i = 0;
      lists.current.forEach((el, k) => {
        if (el && el.getBoundingClientRect().top < line) i = k;
      });
      setActive(i);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const goTo = (i: number) => {
    const el = lists.current[i];
    if (!el) return;
    // marge : en-tête + sélecteur collant sur mobile
    const offset = window.matchMedia("(min-width: 768px)").matches ? 128 : 156;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    if (scrollState.lenis) {
      scrollState.lenis.scrollTo(top, { duration: 1.4, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    } else {
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  };

  const switcher = (className: string) => (
    <nav aria-label="Catégories de la carte" className={className}>
      <div className="relative grid w-full max-w-xs grid-cols-2 rounded-full border border-ink/15 bg-porcelain p-1 shadow-[0_12px_30px_-20px_rgb(20_18_18/0.4)] md:shadow-none">
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-ink transition-transform duration-700 ease-[var(--ease-out-expo)]"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
        {pricing.tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => goTo(i)}
            aria-controls={`carte-${t.id}`}
            aria-current={active === i ? "true" : undefined}
            className={`relative z-10 h-12 rounded-full px-6 text-[0.78rem] font-medium uppercase tracking-[0.18em] transition-colors duration-500 ${
              active === i ? "text-porcelain" : "text-ink hover:text-rose-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );

  return (
    <section id="tarifs" aria-labelledby="tarifs-title" className="relative py-[clamp(6rem,12vw,12rem)]">
      <div className="shell grid gap-14 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-32">
            <p data-reveal className="eyebrow flex items-center gap-4 text-rose-ink">
              <span>03</span>
              <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
              <span>{pricing.eyebrow}</span>
            </p>
            <h2 id="tarifs-title" data-split className="font-display text-giant mt-6 md:mt-8">
              La <em className="text-rose-ink">carte</em>
            </h2>
            <p data-reveal className="mt-8 max-w-[34ch] text-ink-soft">
              Tous les soins incluent un diagnostic de l&apos;ongle et des conseils pour faire durer votre manucure. Prix en {pricing.currency}.
            </p>

            {/* Ordinateur : le sélecteur reste dans la colonne collante */}
            {switcher("mt-10 hidden md:block")}

            <div data-reveal className="mt-10 hidden md:block">
              <Button href={contact.booking} external cursor="Réserver">
                Réserver ce soin
              </Button>
            </div>
          </div>
        </div>

        <div className="md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-6">
          {/* Mobile : sélecteur collant au-dessus des listes */}
          {switcher("sticky top-[5.25rem] z-20 -mt-4 mb-6 md:hidden")}

          {pricing.tabs.map((t, i) => (
            <div
              key={t.id}
              ref={(el) => {
                lists.current[i] = el;
              }}
              className={i > 0 ? "mt-24 md:mt-32" : undefined}
            >
              <PriceList tab={t} index={i} currency={pricing.currency} />
            </div>
          ))}

          <p className="mt-10 max-w-[56ch] text-sm text-ink-soft">
            <span className="mr-2 text-rose-ink" aria-hidden="true">✦</span>
            {pricing.note}
          </p>
          <div className="mt-10 md:hidden">
            <Button href={contact.booking} external>
              Réserver ce soin
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function PriceList({ tab, index, currency }: { tab: Tab; index: number; currency: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const g = useGsap();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Lignes qui se tracent + prix qui comptent, à la première apparition
  useEffect(() => {
    if (!g || !seen || !ref.current) return;
    const { gsap } = g;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
      if (reduced) {
        gsap.from(rows, { autoAlpha: 0, duration: 0.6, stagger: 0.03 });
        return;
      }
      gsap.fromTo("[data-rule]", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", stagger: 0.05 });
      gsap.fromTo(rows, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.05, delay: 0.1 });
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el, i) => {
        const o = { v: 0 };
        gsap.to(o, {
          v: Number(el.dataset.count),
          duration: 1.6,
          delay: 0.15 + i * 0.05,
          ease: "power3.out",
          onUpdate: () => {
            el.textContent = String(Math.round(o.v));
          },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, [g, seen]);

  return (
    <div ref={ref} id={`carte-${tab.id}`}>
      <div className="flex items-baseline justify-between gap-6 border-b border-ink pb-4">
        <h3 tabIndex={-1} className="font-display text-[2.2rem] italic leading-none text-rose-ink outline-none md:text-[3rem]">
          {tab.label}
        </h3>
        <span className="eyebrow text-ink-soft">
          {String(index + 1).padStart(2, "0")} · {tab.items.length} soins
        </span>
      </div>
      <ul>
        {tab.items.map((item) => (
          <PriceRow key={item.label} item={item} currency={currency} />
        ))}
      </ul>
      <h4 className="eyebrow mt-16 text-rose-ink">Suppléments {tab.label.toLowerCase()}</h4>
      <ul className="mt-2">
        {tab.extras.map((item) => (
          <PriceRow key={item.label} item={item} currency={currency} small />
        ))}
      </ul>
    </div>
  );
}

function PriceRow({ item, currency, small }: { item: Price; currency: string; small?: boolean }) {
  const prefix = item.plus ? "+" : item.from ? "dès " : "";
  return (
    <li data-row className="group relative">
      <span data-rule className="absolute inset-x-0 bottom-0 h-px origin-left bg-ink/15" aria-hidden="true" />
      <div className={`flex items-baseline gap-6 ${small ? "py-5" : "py-6 md:py-7"}`}>
        <div className="min-w-0 flex-1">
          <p
            className={`font-display leading-[1.05] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2 ${
              small ? "text-[1.45rem] md:text-[1.7rem]" : "text-[1.75rem] md:text-[2.35rem]"
            }`}
          >
            {item.label}
          </p>
          {item.detail && <p className="mt-1.5 text-sm text-ink-soft">{item.detail}</p>}
        </div>
        <p className="shrink-0 text-right tabular-nums">
          <span className="sr-only">{`${prefix}${item.price} ${currency}`}</span>
          <span className="mr-1 align-top text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft" aria-hidden="true">
            {prefix.trim()}
          </span>
          <span data-count={item.price} className={`font-display ${small ? "text-3xl" : "text-4xl md:text-5xl"}`} aria-hidden="true">
            {item.price}
          </span>
          <span className="ml-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft" aria-hidden="true">
            {currency}
          </span>
        </p>
      </div>
    </li>
  );
}
