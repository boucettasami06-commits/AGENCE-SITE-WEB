"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "@/content/institut";

/** Galerie locale (indépendante d’Instagram) avec agrandissement plein écran en pleine résolution. */
export default function Galerie({ photos }: { photos: readonly Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photo = photos[index];

  const ouvrir = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const aller = (pas: number) => setIndex((i) => (i + pas + photos.length) % photos.length);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-12 md:gap-5">
        {photos.map((p, i) => {
          // rythme éditorial : une grande image toutes les cinq
          const grande = i % 5 === 0;
          return (
            <li
              key={p.src}
              className={`alina-revele ${grande ? "col-span-2 md:col-span-7 md:row-span-2" : "col-span-1 md:col-span-5"}`}
            >
              <button
                type="button"
                onClick={() => ouvrir(i)}
                className={`alina-revele-photo group relative block w-full overflow-hidden rounded-[1.25rem] bg-[var(--creme-2)] ${
                  grande ? "aspect-[4/5] md:aspect-auto md:h-full md:min-h-[36rem]" : "aspect-[4/5]"
                }`}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  quality={90}
                  sizes={grande ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 50vw"}
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  style={{ objectPosition: p.cadrage ?? "50% 50%" }}
                />
                <span className="sr-only">Agrandir la photo</span>
                {p.categorie && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-[rgba(248,241,236,0.88)] px-3 py-1 text-xs font-medium backdrop-blur">
                    {p.categorie}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Photo agrandie"
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-[var(--creme)]"
        onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") aller(1);
          if (e.key === "ArrowLeft") aller(-1);
        }}
      >
        {photo && (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-4 md:p-10" onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}>
            <div className="relative h-[78vh] w-full">
              <Image src={photo.src} alt={photo.alt} fill quality={90} sizes="100vw" className="object-contain" />
            </div>
            <p className="max-w-2xl text-center text-sm opacity-80">{photo.alt}</p>
            <div className="flex gap-3">
              {photos.length > 1 && (
                <button type="button" className="alina-btn border border-white/30" onClick={() => aller(-1)}>
                  Précédente
                </button>
              )}
              <button type="button" className="alina-btn border border-white/30" onClick={() => dialogRef.current?.close()}>
                Fermer
              </button>
              {photos.length > 1 && (
                <button type="button" className="alina-btn border border-white/30" onClick={() => aller(1)}>
                  Suivante
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
