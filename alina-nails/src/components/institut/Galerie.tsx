"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import type { Photo } from "@/content/institut";

/**
 * Galerie locale (indépendante d’Instagram) : deux bandeaux de photos qui défilent en sens
 * contraire (pause au survol), et agrandissement plein écran en pleine résolution.
 */
export default function Galerie({ photos }: { photos: readonly Photo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const photo = photos[index];

  const ouvrir = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const aller = (pas: number) => setIndex((i) => (i + pas + photos.length) % photos.length);

  const moitie = Math.ceil(photos.length / 2);
  const rangs = photos.length >= 6 ? [photos.slice(0, moitie), photos.slice(moitie)] : [photos];

  return (
    <>
      <div className="space-y-4 md:space-y-6">
        {rangs.map((rang, r) => {
          const depart = r === 0 ? 0 : moitie;
          // la piste est dupliquée pour une boucle continue ; la copie est ignorée au clavier et par les lecteurs d’écran
          const vitesse = Math.max(30, rang.length * 9);
          return (
            <div key={r} className="alina-bandeau group/b" style={{ "--duree": `${vitesse}s` } as CSSProperties}>
              <div className={`alina-piste ${r % 2 ? "alina-piste-inverse" : ""}`}>
                {[0, 1].map((copie) => (
                  <ul key={copie} className="flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6" aria-hidden={copie === 1 || undefined}>
                    {rang.map((p, i) => (
                      <li key={p.src} className="shrink-0">
                        <button
                          type="button"
                          tabIndex={copie === 1 ? -1 : undefined}
                          onClick={() => ouvrir(depart + i)}
                          className="group relative block h-[46vw] max-h-[30rem] min-h-56 overflow-hidden rounded-[1.25rem] bg-[var(--creme-2)] md:h-[26vw]"
                          style={{ aspectRatio: `${p.largeur} / ${p.hauteur}` }}
                        >
                          <Image
                            src={p.src}
                            alt={copie === 1 ? "" : p.alt}
                            fill
                            quality={90}
                            sizes="(min-width: 768px) 30vw, 60vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                            style={{ objectPosition: p.cadrage ?? "50% 50%" }}
                          />
                          <span className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                          <span className="sr-only">Agrandir la photo</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          );
        })}
      </div>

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
          <div
            className="flex h-full flex-col items-center justify-center gap-4 p-4 md:p-10"
            onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
          >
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
