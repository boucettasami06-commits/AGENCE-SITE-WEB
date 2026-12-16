import Image from "next/image";
import { site } from "@content/site";
import RatingCounter from "./RatingCounter";
import Testimonials from "./Testimonials";
import { Sparkle, Star } from "@/components/ui/Icons";
import Button from "@/components/ui/Button";

export default function Reviews() {
  const { reviews, rating, reviewKeywords, reviewHighlights, contact } = site;
  const words = [...reviewKeywords, ...reviewKeywords];

  return (
    <section id="avis" aria-labelledby="avis-title" className="relative isolate overflow-hidden py-[clamp(6rem,12vw,12rem)]">
      {/* Satin en fond, voilé, en parallaxe */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[90%] overflow-hidden" aria-hidden="true">
        <div data-parallax="0.2" className="absolute -inset-y-[10%] inset-x-0">
          <Image src={site.textures.satin.src} alt="" fill quality={70} sizes="100vw" className="photo-grade object-cover opacity-60" />
        </div>
        <div className="absolute inset-0 bg-linear-to-b from-porcelain/70 via-porcelain/85 to-porcelain" />
      </div>
      <div className="shell grid gap-14 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-5">
          <p data-reveal className="eyebrow flex items-center gap-4 text-rose-ink">
            <span>05</span>
            <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
            <span>{reviews.eyebrow}</span>
          </p>
          <h2 id="avis-title" data-split className="font-display text-giant mt-6 md:mt-8">
            {reviews.title[0]} <em className="block text-rose-ink">{reviews.title[1]}</em>
          </h2>
        </div>

        <div className="md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7" data-reveal>
          <div className="flex items-end gap-6 md:gap-10">
            <p className="font-display text-[clamp(7rem,4rem+14vw,17rem)] leading-[0.78] tracking-[-0.05em]">
              <span className="sr-only">Note de </span>
              <RatingCounter value={rating.value} decimals={1} />
              <span className="sr-only"> sur 5</span>
            </p>
            <div className="pb-3 md:pb-6">
              <div className="flex gap-1 text-rose-ink" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-5 md:size-6" />
                ))}
              </div>
              <p className="mt-3 text-lead">
                <RatingCounter value={rating.count} className="font-medium tabular-nums" /> avis
              </p>
              <p className="eyebrow mt-1 text-ink-soft">sur {rating.source}</p>
            </div>
          </div>
          <div className="mt-10">
            <Button href={contact.reviews} external variant="outline" cursor="Lire">
              {reviews.cta}
            </Button>
          </div>
        </div>
      </div>

      {/* Bandeau infini */}
      <div className="marquee-wrap mt-24 border-y border-ink/10 py-7 md:mt-32 md:py-9" aria-label="Ce que disent les clientes">
        <ul className="marquee" style={{ ["--marquee-duration" as string]: "48s" }}>
          {words.map((w, i) => (
            <li
              key={i}
              aria-hidden={i >= reviewKeywords.length ? true : undefined}
              className="font-display flex items-center whitespace-nowrap px-6 text-[clamp(2.2rem,1.4rem+3vw,5rem)] italic md:px-10"
            >
              {w}
              <Sparkle className="ml-12 size-5 text-rose md:ml-20" />
            </li>
          ))}
        </ul>
      </div>

      <div className="shell">
        <ul className="mt-20 grid gap-10 sm:grid-cols-2 md:mt-28 lg:grid-cols-4 lg:gap-6">
          {reviewHighlights.map((h, i) => (
            <li key={h.title} data-reveal data-delay={i * 0.08} className="relative pt-7">
              <span data-line className="absolute inset-x-0 top-0 h-px bg-ink/20" aria-hidden="true" />
              <h3 className="font-display text-3xl">{h.title}</h3>
              <p className="mt-3 text-ink-soft">{h.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-xs text-ink-soft">Synthèse des avis publiés sur {rating.source}.</p>
        <Testimonials />
      </div>
    </section>
  );
}
