import Image from "next/image";
import { site } from "@content/site";
import SplitChars, { charCount } from "@/components/ui/SplitChars";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/motion/Magnetic";
import HeroBackdrop from "@/components/motion/HeroBackdrop";
import { Star } from "@/components/ui/Icons";

export default function Hero() {
  const { hero, contact, rating } = site;
  const lines = hero.titleLines;
  const starts = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + charCount(l), 0));
  const indent = ["", "pl-[8vw] md:pl-[14vw]", "pl-[30vw] md:pl-[38vw]"];

  return (
    <section id="hero" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-28 md:pt-32">
      <HeroBackdrop backdrop={hero.backdrop.src} />

      <div className="shell relative flex flex-1 flex-col">
        <p className="eyebrow hero-fade text-rose-ink" style={{ ["--d" as string]: "0.1s" }}>
          {hero.eyebrow}
        </p>

        <h1
          aria-label={lines.join(" ")}
          className="font-display text-mega relative z-10 mt-[7svh] text-ink md:mt-[7svh]"
        >
          {lines.map((line, i) => (
            <span
              key={line}
              data-depth={i === 1 ? "6" : "3"}
              className={`block ${indent[i] ?? ""} ${hero.italicLines.includes(i as never) ? "italic text-rose-ink" : ""}`}
            >
              <SplitChars text={line} start={starts[i]} />
            </span>
          ))}
        </h1>

        {/* Arche photo (Pexels 4K), en parallaxe souris */}
        <div
          data-depth="-14"
          className="hero-arch pointer-events-none relative z-0 order-none mt-10 ml-auto w-[64vw] max-w-[420px] sm:w-[46vw] md:absolute md:right-[var(--gutter)] md:top-[2svh] md:mt-0 md:w-[30vw] md:max-w-none lg:right-[6vw] lg:w-[25vw] 3xl:w-[22vw]"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full shadow-[0_40px_80px_-40px_rgb(126_85_73/0.5)]">
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              fill
              preload
              fetchPriority="high"
              quality={82}
              sizes="(min-width: 1920px) 22vw, (min-width: 1024px) 25vw, (min-width: 768px) 30vw, (min-width: 640px) 46vw, 64vw"
              className="photo-grade object-cover"
              style={{ objectPosition: hero.image.position }}
            />
            {/* réchauffe la photo pour l'accorder à la palette nude */}
            <div className="absolute inset-0 bg-nude opacity-30 mix-blend-multiply" aria-hidden="true" />
            <div className="absolute inset-0 rounded-t-full ring-1 ring-inset ring-white/30" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 mt-auto grid gap-10 pt-10 md:grid-cols-12 md:items-end md:gap-6 md:pt-14">
          <p className="hero-fade text-lead max-w-[30ch] text-ink-soft md:col-span-4" style={{ ["--d" as string]: "0.7s" }}>
            {hero.intro}
          </p>
          <div className="hero-fade flex flex-wrap items-center gap-3 md:col-span-5" style={{ ["--d" as string]: "0.85s" }}>
            <Magnetic>
              <Button href={contact.booking} external cursor="Réserver">
                {hero.ctaPrimary}
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button href={contact.giftCard} external variant="outline" cursor="Offrir">
                {hero.ctaSecondary}
              </Button>
            </Magnetic>
          </div>
          <a
            href="#avis"
            className="hero-fade group hidden items-center justify-end gap-3 text-sm md:col-span-3 md:flex"
            style={{ ["--d" as string]: "1s" }}
          >
            <span className="flex text-rose-ink">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5" />
              ))}
            </span>
            <span className="link-underline">
              {rating.value.toFixed(1).replace(".", ",")} · {rating.count} avis {rating.source}
            </span>
          </a>
        </div>
      </div>

      {/* Indicateur de défilement */}
      <div className="hero-fade pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block" style={{ ["--d" as string]: "1.2s" }} aria-hidden="true">
        <div className="relative h-14 w-px overflow-hidden bg-ink/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_cubic-bezier(0.77,0,0.175,1)_infinite] bg-ink" />
        </div>
      </div>
    </section>
  );
}
