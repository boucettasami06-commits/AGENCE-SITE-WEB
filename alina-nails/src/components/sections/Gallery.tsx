"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { site } from "@content/site";
import { useGsap } from "@/lib/gsap";
import { Instagram } from "@/components/ui/Icons";
import { Arrow } from "@/components/ui/Button";

const PIN_MQ = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * Galerie : défilement horizontal piloté par le scroll (desktop),
 * images révélées par masque clip-path, légère distorsion liquide au survol
 * (filtre SVG). Sur mobile : carrousel natif au doigt, avec aimantation.
 */
export default function Gallery() {
  const { gallery, contact } = site;
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  const g = useGsap();

  useEffect(() => {
    if (!g) return;
    const { gsap, ScrollTrigger } = g;
    const mm = gsap.matchMedia();
    mm.add(PIN_MQ, () => {
      setPinned(true);
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;

      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            gsap.set("[data-gallery-progress]", { scaleX: self.progress });
          },
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-gitem]").forEach((item) => {
        const frame = item.querySelector<HTMLElement>("[data-gframe]");
        const img = item.querySelector("img");
        if (!frame) return;
        // Les images déjà visibles au départ se révèlent à l'arrivée de la section
        const initiallyVisible = item.offsetLeft < window.innerWidth * 0.9;
        gsap.fromTo(
          frame,
          { clipPath: "inset(0% 0% 0% 100%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "expo.inOut",
            duration: 1.4,
            delay: initiallyVisible ? 0.15 + item.offsetLeft / window.innerWidth / 3 : 0,
            scrollTrigger: initiallyVisible
              ? { trigger: root.current, start: "top 55%", toggleActions: "play none none reverse" }
              : { trigger: item, containerAnimation: tween, start: "left 92%", toggleActions: "play none none reverse" },
          },
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.35, xPercent: 8 },
            {
              scale: 1.05,
              xPercent: -4,
              ease: "none",
              scrollTrigger: { trigger: item, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        }
      });
      ScrollTrigger.refresh();
      return () => setPinned(false);
    });
    return () => mm.revert();
  }, [g]);

  // Distorsion liquide au survol (desktop)
  const distort = (e: React.PointerEvent<HTMLElement>, on: boolean) => {
    if (e.pointerType !== "mouse" || !pinned || !g) return;
    const { gsap } = g;
    const map = document.getElementById("gallery-displace");
    if (!map) return;
    // Le filtre s'applique à l'image, à l'intérieur du cadre : bords nets
    const frame = e.currentTarget.querySelector<HTMLElement>("[data-distort]");
    if (on && frame) frame.style.filter = "url(#gallery-distort)";
    gsap.to(map, {
      attr: { scale: on ? 22 : 0 },
      duration: on ? 0.9 : 0.6,
      ease: on ? "expo.out" : "power2.out",
      onComplete: () => {
        if (!on && frame) frame.style.filter = "";
      },
    });
  };

  return (
    <section ref={root} id="galerie" aria-labelledby="galerie-title" className="relative overflow-hidden bg-porcelain">
      {/* Filtre SVG de distorsion */}
      <svg className="absolute size-0" aria-hidden="true" focusable="false">
        <filter id="gallery-distort" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.018" numOctaves="2" seed="4" />
          <feDisplacementMap id="gallery-displace" in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div className={`flex flex-col justify-center py-[clamp(5rem,12vw,8rem)] md:min-h-[100svh] md:py-0 ${pinned ? "md:h-[100svh]" : ""}`}>
        <div
          ref={track}
          className={`flex items-center gap-5 px-[var(--gutter)] md:gap-[3vw] ${
            pinned ? "w-max will-change-transform" : "no-scrollbar snap-x snap-mandatory scroll-px-[var(--gutter)] overflow-x-auto"
          }`}
        >
          {/* Panneau d'intro */}
          <div className="w-[82vw] shrink-0 snap-start pr-4 sm:w-[60vw] md:w-[34vw] md:pr-[4vw] 3xl:w-[28vw]">
            <p data-reveal className="eyebrow flex items-center gap-4 text-rose-ink">
              <span>04</span>
              <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
              <span>{gallery.eyebrow}</span>
            </p>
            <h2 id="galerie-title" data-split className="font-display text-giant mt-6 md:mt-8">
              {gallery.title[0]} <em className="block text-rose-ink">{gallery.title[1]}</em>
            </h2>
            <p data-reveal className="mt-8 max-w-[36ch] text-ink-soft">
              {gallery.intro}
            </p>
            <a
              href={contact.instagram}
              target="_blank"
              rel="noopener"
              className="group mt-8 inline-flex items-center gap-3 text-sm"
            >
              <Instagram className="size-5 text-rose-ink" />
              <span className="link-underline">{contact.instagramHandle}</span>
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
          </div>

          {gallery.items.map((g, i) => {
            const landscape = g.width > g.height;
            // Rythme éditorial : tailles et hauteurs alternées
            const big = i % 3 === 0;
            const offset = ["md:-translate-y-[7svh]", "md:translate-y-[9svh]", "md:-translate-y-[2svh]"][i % 3];
            return (
              <figure
                key={g.src}
                data-gitem
                data-cursor="Voir"
                onPointerEnter={(e) => distort(e, true)}
                onPointerLeave={(e) => distort(e, false)}
                className={`group relative shrink-0 snap-center ${offset} ${
                  landscape
                    ? big
                      ? "w-[86vw] sm:w-[64vw] md:w-[46vw] 3xl:w-[40vw]"
                      : "w-[80vw] sm:w-[56vw] md:w-[34vw] 3xl:w-[30vw]"
                    : "w-[68vw] sm:w-[44vw] md:w-[26vw] 3xl:w-[22vw]"
                }`}
              >
                <a href={contact.instagram} target="_blank" rel="noopener" className="block" aria-label={`${g.caption} — suivre le salon sur Instagram (nouvel onglet)`}>
                  <div
                    data-gframe
                    className={`relative overflow-hidden rounded-[3px] bg-nude-soft ${landscape ? "aspect-[13/10]" : "aspect-[4/5]"} md:max-h-[64svh]`}
                  >
                    <div data-distort className="absolute -inset-[4%]">
                    <Image
                      src={g.src}
                      alt={g.alt}
                      fill
                      quality={70}
                      sizes={landscape ? "(min-width: 1920px) 40vw, (min-width: 768px) 46vw, 86vw" : "(min-width: 1920px) 22vw, (min-width: 768px) 26vw, 68vw"}
                      className="photo-grade object-cover"
                    />
                    </div>
                  </div>
                </a>
                <figcaption className="mt-4 flex items-baseline justify-between text-sm">
                  <span className="font-display text-2xl italic">{g.caption}</span>
                  <span className="eyebrow text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
                </figcaption>
              </figure>
            );
          })}

          {/* Carte de fin : Instagram */}
          <a
            href={contact.instagram}
            target="_blank"
            rel="noopener"
            data-cursor="Suivre"
            className="group relative grid aspect-[4/5] w-[68vw] shrink-0 snap-center place-items-center overflow-hidden rounded-[3px] bg-ink text-porcelain sm:w-[44vw] md:w-[24vw] md:max-h-[62svh] 3xl:w-[20vw]"
          >
            <div className="text-center">
              <Instagram className="mx-auto size-8 text-nude" />
              <p className="font-display mt-6 text-5xl">
                Les <em className="text-nude">réalisations</em> sur Instagram
              </p>
              <p className="mt-6 inline-flex items-center gap-2 text-sm text-porcelain/80">
                {contact.instagramHandle} <Arrow className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" />
              </p>
            </div>
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
          <div className="w-px shrink-0 md:w-[6vw]" aria-hidden="true" />
        </div>

        {/* Progression */}
        <div className={`shell mt-10 ${pinned ? "md:absolute md:inset-x-0 md:bottom-10" : "hidden"}`} aria-hidden="true">
          <div className="relative h-px w-full bg-ink/15">
            <span data-gallery-progress className="absolute inset-0 origin-left scale-x-0 bg-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}
