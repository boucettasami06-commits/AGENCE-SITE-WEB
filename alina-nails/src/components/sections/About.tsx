import Image from "next/image";
import { site } from "@content/site";
import SectionHead from "@/components/ui/SectionHead";

export default function About() {
  const { about, brand } = site;
  return (
    <section id="alina" aria-labelledby="alina-title" className="relative overflow-x-clip pb-[clamp(3rem,6vw,6rem)] pt-[clamp(6rem,14vw,14rem)]">
      <div className="shell grid gap-16 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-7 lg:col-span-6">
          <SectionHead id="alina-title" index="01" eyebrow={about.eyebrow} title={about.title} />

          <div className="mt-12 max-w-[52ch] space-y-6 text-ink-soft md:mt-16 lg:ml-[8.33%]">
            {about.paragraphs.map((p, i) => (
              <p key={i} data-reveal data-delay={i * 0.1} className={i === 0 ? "text-lead text-ink" : ""}>
                {p}
              </p>
            ))}
            <p data-reveal className="font-display pt-4 text-3xl italic text-rose-ink">
              — {brand.founder}
            </p>
          </div>
        </div>

        <div className="relative md:col-span-5 md:col-start-8 lg:col-span-5 lg:col-start-8">
          <div data-reveal="clip" className="relative aspect-[4/5] overflow-hidden rounded-t-full">
            <Image
              src={about.image.src}
              alt={about.image.alt}
              fill
              quality={82}
              sizes="(min-width: 1920px) 640px, (min-width: 768px) 40vw, 92vw"
              className="photo-grade object-cover"
              style={{ objectPosition: about.image.position }}
            />
          </div>
          <p className="eyebrow mt-4 text-right text-ink-soft">{about.imageCaption}</p>
          <div className="absolute -bottom-10 -left-4 w-[38%] md:-left-[20%] md:-bottom-16 md:w-[40%]" data-parallax="0.18">
            <div data-reveal="clip" className="relative aspect-[4/5] overflow-hidden rounded-[2px] border-[6px] border-porcelain">
              <Image
                src={about.detailImage.src}
                alt={about.detailImage.alt}
                fill
                quality={70}
                sizes="(min-width: 768px) 20vw, 45vw"
                className="photo-grade object-cover"
                style={{ objectPosition: about.detailImage.position }}
              />
            </div>
          </div>
          <p className="absolute -right-1 top-1/2 hidden origin-right -translate-y-1/2 rotate-90 translate-x-[calc(50%+1.5rem)] whitespace-nowrap eyebrow text-ink-soft xl:block" aria-hidden="true">
            {brand.role}
          </p>
        </div>

        <ul className="mt-12 grid gap-10 md:col-span-12 md:mt-28 md:grid-cols-3 md:gap-6">
          {about.values.map((v, i) => (
            <li key={v.k} data-reveal data-delay={i * 0.12} className="relative pt-8">
              <span data-line className="absolute inset-x-0 top-0 h-px bg-ink/20" aria-hidden="true" />
              <span className="eyebrow text-rose-ink">{v.k}</span>
              <h3 className="font-display mt-4 text-4xl">{v.title}</h3>
              <p className="mt-3 max-w-[34ch] text-ink-soft">{v.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
