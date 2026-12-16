"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { site } from "@content/site";
import { useGsap, REDUCED } from "@/lib/gsap";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Section épinglée : la manucure russe en 4 étapes.
 * Le scroll fait avancer une timeline : l'image suivante se révèle par masque
 * (clip-path) pendant que la précédente recule, et le texte se remplace.
 * Mouvement réduit : simple liste des étapes, sans épinglage.
 */
export default function Signature() {
  const { signature } = site;
  const steps = signature.steps;
  const root = useRef<HTMLElement>(null);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
  const [active, setActive] = useState(0);
  const g = useGsap();

  useEffect(() => {
    if (!g || reduced || !root.current) return;
    const { gsap, ScrollTrigger } = g;
    const ctx = gsap.context(() => {
      const images = gsap.utils.toArray<HTMLElement>("[data-step-img]");
      const texts = gsap.utils.toArray<HTMLElement>("[data-step-text]");
      const n = steps.length;

      gsap.set(images.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(texts.slice(1), { autoAlpha: 0, yPercent: 30 });

      const tl = gsap.timeline({
        defaults: { ease: "power3.inOut", duration: 1 },
        scrollTrigger: {
          trigger: "[data-pin]",
          start: "top top",
          end: () => `+=${window.innerHeight * (n - 0.4)}`,
          pin: true,
          scrub: 0.8,
          snap: { snapTo: "labelsDirectional", duration: { min: 0.3, max: 0.9 }, ease: "power2.inOut", delay: 0.05 },
          onUpdate: (self) => setActive(Math.min(n - 1, Math.round(self.progress * (n - 1)))),
          invalidateOnRefresh: true,
        },
      });

      tl.addLabel("s0");
      for (let i = 1; i < n; i++) {
        const at = `s${i - 1}+=0.15`;
        tl.to(texts[i - 1], { autoAlpha: 0, yPercent: -30, duration: 0.6 }, at)
          .to(images[i - 1].querySelector("img"), { scale: 1.08, duration: 1 }, at)
          .fromTo(images[i - 1], { filter: "brightness(1)" }, { filter: "brightness(0.88)", duration: 1 }, at)
          .fromTo(images[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, at)
          .fromTo(images[i].querySelector("img"), { scale: 1.3 }, { scale: 1, duration: 1.2 }, at)
          .fromTo(texts[i], { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: 0.7 }, `${at}+=0.4`)
          .addLabel(`s${i}`);
      }
      tl.fromTo("[data-progress]", { scaleY: 0 }, { scaleY: 1, ease: "none", duration: tl.duration() }, 0);
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [g, reduced, steps.length]);

  if (reduced) {
    return (
      <section id="signature" aria-labelledby="signature-title" className="bg-nude-soft py-24">
        <div className="shell">
          <Head />
          <ol className="mt-16 grid gap-16 md:grid-cols-2">
            {steps.map((s) => (
              <li key={s.k} data-reveal>
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full">
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    fill
                    sizes="(min-width: 768px) 45vw, 92vw"
                    className="photo-grade object-cover"
                    style={{ objectPosition: s.image.position }}
                  />
                  <IllustrationTag />
                </div>
                <p className="eyebrow mt-6 text-rose-ink">Étape {s.k}</p>
                <h3 className="font-display mt-2 text-5xl">{s.title}</h3>
                <p className="mt-3 max-w-[44ch] text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} id="signature" aria-labelledby="signature-title" className="relative bg-nude-soft">
      <div data-pin className="relative flex h-[100svh] flex-col overflow-hidden">
        {/* Texture soie en fond, très voilée */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <Image src={site.textures.silk.src} alt="" fill quality={70} sizes="100vw" className="photo-grade object-cover opacity-50" />
          <div className="absolute inset-0 bg-nude-soft/80" />
        </div>
        <div className="shell relative grid h-full grid-rows-[auto_1fr_auto] gap-6 pb-8 pt-24 md:grid-cols-12 md:grid-rows-1 md:items-center md:gap-x-6 md:py-24">
          {/* Colonne gauche : titre + progression */}
          <div className="md:col-span-4 md:self-stretch md:flex md:flex-col md:justify-between md:py-6">
            <Head compact />
            <div className="mt-6 hidden items-end gap-6 md:flex" aria-hidden="true">
              <div className="relative h-28 w-px bg-ink/15">
                <span data-progress className="absolute inset-0 origin-top bg-rose-ink" />
              </div>
              <p className="font-display text-7xl leading-none tabular-nums">
                {steps[active].k}
                <span className="ml-2 align-top font-sans text-sm text-ink-soft">/ 0{steps.length}</span>
              </p>
            </div>
          </div>

          {/* Visuel qui se transforme */}
          <div className="relative mx-auto w-full max-w-[min(100%,calc(44svh*0.8))] self-center md:col-span-4 md:max-w-[min(100%,calc(72svh*0.8))]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full">
              {steps.map((s, i) => (
                <div
                  key={s.k}
                  data-step-img
                  className="absolute inset-0 overflow-hidden"
                  style={i > 0 ? { clipPath: "inset(100% 0% 0% 0%)" } : undefined}
                >
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    fill
                    quality={82}
                    sizes="(min-width: 1920px) 560px, (min-width: 768px) 30vw, 60vw"
                    className="photo-grade object-cover will-change-transform"
                    style={{ objectPosition: s.image.position }}
                  />
                </div>
              ))}
              <IllustrationTag />
            </div>
            <div className="pointer-events-none absolute -inset-4 rounded-t-full border border-ink/10 md:-inset-6" aria-hidden="true" />
          </div>

          {/* Textes des étapes */}
          <ol className="relative min-h-[11rem] md:col-span-4 md:col-start-9 md:min-h-[18rem]">
            {steps.map((s, i) => (
              <li
                key={s.k}
                data-step-text
                className="absolute inset-0"
                style={i > 0 ? { opacity: 0, visibility: "hidden" } : undefined}
                aria-current={active === i ? "step" : undefined}
              >
                <p className="eyebrow text-rose-ink">
                  Étape {s.k} <span className="text-ink-soft">/ 0{steps.length}</span>
                </p>
                <h3 className="font-display text-huge mt-3 md:mt-5">{s.title}</h3>
                <p className="mt-3 max-w-[38ch] text-ink-soft md:mt-6">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Les photos des étapes viennent d'une banque d'images : on l'indique. */
function IllustrationTag() {
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-3 z-10 text-center text-[0.6rem] font-medium uppercase tracking-[0.2em] text-porcelain/85 [text-shadow:0_1px_6px_rgb(20_18_18/0.55)]">
      Photo d&apos;illustration
    </span>
  );
}

function Head({ compact }: { compact?: boolean }) {
  const { signature } = site;
  return (
    <div>
      <p className="eyebrow flex items-center gap-4 text-rose-ink">
        <span>02</span>
        <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
        <span>{signature.eyebrow}</span>
      </p>
      <h2 id="signature-title" className={`font-display mt-4 md:mt-6 ${compact ? "text-big md:text-huge" : "text-giant"}`}>
        La manucure <em className="text-rose-ink">russe</em>
      </h2>
      <p className={`mt-4 max-w-[40ch] text-ink-soft md:mt-8 ${compact ? "hidden md:block" : ""}`}>{signature.intro}</p>
    </div>
  );
}
