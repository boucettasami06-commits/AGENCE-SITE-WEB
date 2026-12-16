import Image from "next/image";
import { site } from "@content/site";

/**
 * Intermède d'ambiance : une phrase géante traverse trois photos
 * qui défilent à des vitesses différentes (parallaxe).
 */
export default function Interlude() {
  const { interlude } = site;
  const [a, b, c] = interlude.images;
  return (
    <section aria-label="Ambiance" className="relative overflow-hidden py-[clamp(4rem,10vw,10rem)]">
      <div className="shell relative">
        <p data-split className="font-display text-[clamp(3rem,1rem+9vw,12rem)] leading-[0.86] tracking-[-0.045em] text-ink">
          <span className="block">{interlude.line[0]}</span>
          <span className="block pl-[12vw] italic text-rose-ink md:pl-[22vw]">{interlude.line[1]}</span>
        </p>
        <div className="mt-10 grid grid-cols-12 items-start gap-3 md:mt-14 md:gap-6">
          <figure className="col-span-5 col-start-1 mt-[14vw] md:col-span-3 md:mt-[10vw]">
            <div data-reveal="clip" className="relative aspect-[3/4] overflow-hidden rounded-t-full">
              <div data-parallax="0.25" className="absolute -inset-y-[12%] inset-x-0">
                <Image src={a.src} alt={a.alt} fill quality={70} sizes="(min-width: 768px) 24vw, 42vw" className="photo-grade object-cover" style={{ objectPosition: a.position }} />
              </div>
            </div>
          </figure>
          <figure className="col-span-7 col-start-6 md:col-span-4 md:col-start-5">
            <div data-reveal="clip" className="relative aspect-[4/5] overflow-hidden rounded-[3px]">
              <div data-parallax="0.12" className="absolute -inset-y-[8%] inset-x-0">
                <Image src={b.src} alt={b.alt} fill quality={70} sizes="(min-width: 768px) 32vw, 58vw" className="photo-grade object-cover" style={{ objectPosition: b.position }} />
              </div>
            </div>
          </figure>
          <figure className="col-span-6 col-start-7 -mt-[6vw] md:col-span-3 md:col-start-10 md:mt-[2vw]">
            <div data-reveal="clip" className="relative aspect-[3/4] overflow-hidden rounded-[3px]">
              <div data-parallax="0.3" className="absolute -inset-y-[14%] inset-x-0">
                <Image src={c.src} alt={c.alt} fill quality={70} sizes="(min-width: 768px) 24vw, 50vw" className="photo-grade object-cover" style={{ objectPosition: c.position }} />
              </div>
            </div>
          </figure>
        </div>


      </div>
    </section>
  );
}
