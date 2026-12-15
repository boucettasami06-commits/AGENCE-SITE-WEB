"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo, Prestation } from "@/content/institut";

type Action = { href: string; libelle: string; externe: boolean } | null;

/**
 * Présentation des soins phares : la photo reste fixée à gauche et change, avec un fondu et un
 * zoom, à mesure que l’on fait défiler les soins à droite. Sur mobile, chaque soin a sa photo.
 */
export default function SoinsDefilants({
  soins,
  action,
}: {
  soins: (Prestation & { ph?: Photo })[];
  action: Action;
}) {
  const [actif, setActif] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entrees) => {
        for (const e of entrees) if (e.isIntersecting) setActif(Number((e.target as HTMLElement).dataset.rang));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const lien = action?.externe ? { target: "_blank", rel: "noopener" } : {};

  return (
    <div className="grid gap-10 md:grid-cols-12 md:gap-12">
      {/* panneau photo fixé (ordinateur) */}
      <div className="hidden md:col-span-6 md:block">
        <div className="sticky top-24 h-[calc(100svh-8rem)] overflow-hidden rounded-[2.5rem]">
          {soins.map((s, i) =>
            s.ph ? (
              <div
                key={s.nom}
                className={`absolute inset-0 transition-[opacity,transform] duration-[1.2s] ease-[cubic-bezier(.2,.7,.2,1)] ${
                  i === actif ? "scale-100 opacity-100" : "scale-[1.08] opacity-0"
                }`}
                aria-hidden={i !== actif}
              >
                <Image
                  src={s.ph.src}
                  alt={i === actif ? s.ph.alt : ""}
                  fill
                  quality={90}
                  sizes="50vw"
                  className="object-cover"
                  style={{ objectPosition: s.ph.cadrage ?? "50% 50%" }}
                />
              </div>
            ) : null,
          )}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(20,14,12,0.75),rgba(20,14,12,0)_55%)]" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-8">
            <p className="alina-titre text-[clamp(3rem,6vw,6rem)] leading-none text-[var(--poudre)] tabular-nums">
              {String(actif + 1).padStart(2, "0")}
            </p>
            <ul className="flex gap-2 pb-3" aria-hidden="true">
              {soins.map((s, i) => (
                <li key={s.nom} className={`h-1.5 rounded-full transition-all duration-500 ${i === actif ? "w-8 bg-[var(--poudre)]" : "w-1.5 bg-white/40"}`} />
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ol className="md:col-span-6">
        {soins.map((s, i) => (
          <li
            key={s.nom}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-rang={i}
            className="flex flex-col justify-center border-t border-[var(--ligne)] py-12 first:border-t-0 md:min-h-[78svh] md:py-16"
          >
            {s.ph && (
              <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-[1.75rem] md:hidden">
                <Image src={s.ph.src} alt={s.ph.alt} fill quality={90} sizes="92vw" className="object-cover" style={{ objectPosition: s.ph.cadrage ?? "50% 50%" }} />
              </div>
            )}
            <div className={`transition-opacity duration-700 ${i === actif ? "md:opacity-100" : "md:opacity-40"}`}>
              <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.22em] text-[var(--bordeaux)] uppercase">
                <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px w-10 bg-current" aria-hidden="true" />
                Beauté des {s.groupe.toLowerCase()}
                {s.signature && <span className="rounded-full border border-current px-2.5 py-0.5 tracking-[0.14em]">Signature</span>}
              </p>
              <h3 className="alina-titre mt-6 text-[clamp(2.8rem,5.2vw,5.4rem)]">{s.nom}</h3>
              <p className="mt-6 max-w-lg text-[1.08em] leading-relaxed text-[var(--gris)]">{s.description}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                <p className="alina-titre text-4xl text-[var(--poudre)]">
                  {s.prix}
                  {s.duree && <span className="ml-3 align-middle font-sans text-sm text-[var(--gris)]">{s.duree}</span>}
                </p>
                {action && (
                  <a href={action.href} {...lien} className="alina-btn alina-btn-ligne" data-magnet>
                    Réserver ce soin
                    <span className="sr-only">
                      {" "}
                      : {s.nom}
                      {action.externe ? " (nouvel onglet)" : ""}
                    </span>
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
