"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Price } from "@content/site";
import { useGsap, prefersReducedMotion } from "@/lib/gsap";
import Button from "@/components/ui/Button";

/**
 * Carte des prestations : onglets Mains / Pieds (transition CSS),
 * lignes qui se tracent et prix qui comptent jusqu'à leur valeur (GSAP).
 * Onglets accessibles : flèches gauche/droite, rôles ARIA tablist/tab/tabpanel.
 */
export default function Pricing() {
  const { pricing, contact } = site;
  const [tab, setTab] = useState(0);
  const [seen, setSeen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  // Déclenche l'animation à la première apparition de la carte
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = pricing.tabs.length;
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      setTab(next);
      tabsRef.current[next]?.focus();
    }
  };

  const current = pricing.tabs[tab];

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

            {/* Onglets */}
            <div
              role="tablist"
              aria-label="Catégorie de prestations"
              className="relative mt-10 grid w-full max-w-xs grid-cols-2 rounded-full border border-ink/15 p-1"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-ink transition-transform duration-700 ease-[var(--ease-out-expo)]"
                style={{ transform: `translateX(${tab * 100}%)` }}
              />
              {pricing.tabs.map((t, i) => (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabsRef.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={tab === i}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={tab === i ? 0 : -1}
                  onClick={() => setTab(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`relative z-10 h-12 rounded-full px-6 text-[0.78rem] font-medium uppercase tracking-[0.18em] transition-colors duration-500 ${
                    tab === i ? "text-porcelain" : "text-ink hover:text-rose-ink"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div data-reveal className="mt-10 hidden md:block">
              <Button href={contact.booking} external cursor="Réserver">
                Réserver ce soin
              </Button>
            </div>
          </div>
        </div>

        <div ref={panel} className="md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-6">
          <Panel key={current.id} tab={current} seen={seen} currency={pricing.currency} />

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

function Panel({
  tab,
  seen,
  currency,
}: {
  tab: (typeof site.pricing.tabs)[number];
  seen: boolean;
  currency: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const g = useGsap();

  // Lignes qui se tracent + prix qui comptent (au montage de chaque onglet)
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
    <div
      ref={ref}
      id={`panel-${tab.id}`}
      role="tabpanel"
      aria-labelledby={`tab-${tab.id}`}
      tabIndex={0}
      className="panel-in"
    >
      <ul>
        {tab.items.map((item) => (
          <PriceRow key={item.label} item={item} currency={currency} />
        ))}
      </ul>
      <h3 className="eyebrow mt-16 text-rose-ink">Suppléments</h3>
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
