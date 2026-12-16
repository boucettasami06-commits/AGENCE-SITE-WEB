import Image from "next/image";
import { site } from "@content/site";
import SplitChars, { charCount } from "@/components/ui/SplitChars";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/motion/Magnetic";
import HeroParallax from "@/components/motion/HeroParallax";
import { Star } from "@/components/ui/Icons";

export default function Hero() {
  const { hero, contact, rating } = site;
  const lines = hero.titleLines;
  const starts = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + charCount(l), 0));
  // Retraits plafonnés : sur très grand écran le titre reste compact, à gauche des mains
  const indent = ["", "pl-[8vw] md:pl-[min(14vw,15rem)]", "pl-[30vw] md:pl-[min(38vw,39rem)]"];

  return (
    <section id="hero" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-28 md:pt-32">
      <HeroParallax />

      <div className="shell relative flex flex-1 flex-col md:static">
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
              {i < lines.length - 1 && " "}
            </span>
          ))}
        </h1>

        {/* Photo 4K (3840 px), nette, sans voile : plein écran sur ordinateur,
            bande pleine largeur sous le titre sur mobile (mains toujours lisibles) */}
        <div className="hero-photo relative -mx-[var(--gutter)] mt-8 aspect-[4/5] overflow-hidden sm:aspect-[3/2] md:absolute md:inset-0 md:-z-10 md:mx-0 md:mt-0 md:aspect-auto">
          <div data-depth="-6" className="absolute -inset-[2%] md:-right-[24%] min-[112.5rem]:-right-[40%] min-[137.5rem]:-right-[50%]">
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              fill
              preload
              fetchPriority="high"
              quality={82}
              sizes="(min-width: 2200px) 150vw, (min-width: 1800px) 140vw, (min-width: 768px) 125vw, 100vw"
              className="hero-grade object-cover"
              style={{ objectPosition: hero.image.position }}
            />
          </div>
        </div>

        <div className="relative z-10 mt-auto grid gap-10 pt-10 md:grid-cols-12 md:items-end md:gap-6 md:pt-14">
          <p className="hero-fade text-lead max-w-[30ch] text-ink md:col-span-4" style={{ ["--d" as string]: "0.7s" }}>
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

    </section>
  );
}
