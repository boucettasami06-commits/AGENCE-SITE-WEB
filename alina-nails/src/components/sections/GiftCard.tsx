import Image from "next/image";
import { site } from "@content/site";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/motion/Magnetic";
import Monogram from "@/components/ui/Monogram";
import GiftCardTiltLazy from "./GiftCardTiltLazy";

/** Carte cadeau — section « soirée » (mode sombre). */
export default function GiftCard() {
  const { giftCard, contact, brand } = site;
  return (
    <section
      id="carte-cadeau"
      data-theme="dark"
      aria-labelledby="cadeau-title"
      className="relative overflow-hidden bg-ink py-[clamp(6rem,12vw,12rem)] text-porcelain"
    >
      {/* Photo d'ambiance, en fond sombre */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[58%]" aria-hidden="true">
        <div data-parallax="0.15" className="absolute -inset-y-[10%] inset-x-0">
          <Image
            src={giftCard.image.src}
            alt=""
            fill
            quality={70}
            sizes="(min-width: 768px) 58vw, 100vw"
            className="photo-grade-dark object-cover opacity-45"
            style={{ objectPosition: giftCard.image.position }}
          />
        </div>
        <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/70 to-ink/20 max-md:bg-ink/70" />
      </div>
      {/* halo perlé */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-[20vw] top-1/2 size-[70vw] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,207,196,0.18),transparent_60%)]" />

      <div className="shell relative grid items-center gap-16 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-6">
          <p data-reveal className="eyebrow flex items-center gap-4 text-nude">
            <span>07</span>
            <span className="h-px w-10 bg-current opacity-40" aria-hidden="true" />
            <span>{giftCard.eyebrow}</span>
          </p>
          <h2 id="cadeau-title" data-split className="font-display text-giant mt-6 md:mt-8">
            {giftCard.title[0]} <em className="text-nude">{giftCard.title[1]}</em> {giftCard.title[2]}
          </h2>
          <p data-reveal className="text-lead mt-10 max-w-[40ch] text-porcelain/75">
            {giftCard.text}
          </p>
          <div data-reveal className="mt-10">
            <Magnetic>
              <Button href={contact.giftCard} external variant="light" cursor="Offrir">
                {giftCard.cta}
              </Button>
            </Magnetic>
          </div>
        </div>

        <div data-reveal className="md:col-span-5 md:col-start-8">
          <GiftCardTiltLazy>
            <div className="chrome-card relative aspect-[1.586/1] w-full overflow-hidden rounded-[18px] p-[7%] text-ink shadow-[0_60px_120px_-40px_rgba(0,0,0,0.8)]">
              <div className="absolute inset-0 opacity-60 [background:repeating-linear-gradient(115deg,transparent_0_14px,rgba(255,255,255,0.18)_14px_15px)]" aria-hidden="true" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-start justify-between">
                  <Monogram className="size-14 text-ink/70 md:size-16" strokeWidth={1.4} />
                  <span className="eyebrow text-ink/60">Carte cadeau</span>
                </div>
                <div>
                  <p className="font-display text-[clamp(2rem,1.2rem+2.6vw,3.6rem)] leading-none">
                    {brand.name.split(" ")[0]} <em>{brand.name.split(" ")[1]}</em>
                  </p>
                  <p className="eyebrow mt-3 text-ink/60">Manucure russe · Lausanne</p>
                </div>
              </div>
            </div>
          </GiftCardTiltLazy>
        </div>
      </div>
    </section>
  );
}
