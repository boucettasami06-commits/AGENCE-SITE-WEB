"use client";

import { useRef, useState } from "react";

/**
 * Emplacement du motion sous le titre.
 *
 * Pour brancher votre vidéo : déposez le fichier dans `public/motion/`
 * (par exemple `public/motion/hero.mp4`) puis renseignez MOTION_SRC ci-dessous.
 * Tant que MOTION_SRC est vide, une capture du produit est affichée à la place.
 */
const MOTION_SRC = ""; // ex. "/motion/hero.mp4"
const POSTER = "/motion/apercu.jpg";

const ctrl =
  "grid h-10 w-10 place-items-center rounded-full bg-nuit/55 text-white backdrop-blur transition hover:bg-nuit/75";

export function HeroMotion() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
    setPlaying(!v.paused);
  };

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="absolute inset-x-10 -bottom-6 h-24 rounded-full bg-ciel/40 blur-3xl" aria-hidden />
      <div className="relative rounded-[28px] bg-white/45 p-2 shadow-[0_50px_100px_-40px_rgb(38_51_122/0.6)] ring-1 ring-white/80 backdrop-blur-md sm:rounded-[40px] sm:p-4">
        <div className="relative overflow-hidden rounded-[20px] bg-white ring-1 ring-nuit/10 sm:rounded-[26px]">
          {MOTION_SRC ? (
            <>
              <video
                ref={video}
                src={MOTION_SRC}
                poster={POSTER}
                autoPlay
                muted={muted}
                loop
                playsInline
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute right-4 bottom-4 flex gap-2">
                <button type="button" onClick={toggle} className={ctrl} aria-label={playing ? "Mettre en pause" : "Lire"}>
                  {playing ? (
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden><rect x="4" y="3" width="4" height="14" rx="1" /><rect x="12" y="3" width="4" height="14" rx="1" /></svg>
                  ) : (
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden><path d="M6 3.5v13l11-6.5z" /></svg>
                  )}
                </button>
                <button type="button" onClick={() => setMuted((m) => !m)} className={ctrl} aria-label={muted ? "Activer le son" : "Couper le son"}>
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 8v4h3l4 3.5v-11L6 8z" fill="currentColor" />
                    {muted ? <path d="m13.5 7.5 4 5m0-5-4 5" /> : <path d="M13.5 7a4.5 4.5 0 0 1 0 6M15.5 4.5a8 8 0 0 1 0 11" />}
                  </svg>
                </button>
              </div>
            </>
          ) : (
            <img src={POSTER} alt="L'éditeur de démo Devanto" className="aspect-[16/10] w-full object-cover object-top" />
          )}
        </div>
      </div>
    </div>
  );
}
