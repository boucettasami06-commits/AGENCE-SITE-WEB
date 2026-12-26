"use client";

import { useEffect, useRef, useState } from "react";

const SRC_WEBM = "/film/websolt-demo.webm";
const SRC_MP4 = "/film/websolt-demo.mp4";
const POSTER = "/film/websolt-demo-poster.webp";

/**
 * Film de démonstration du produit, dans le cadre du héros.
 * Ordinateur : lecture muette automatique quand le film est visible, avec « Activer le son » et une commande de pause.
 * Téléphone ou animations réduites : le poster s'affiche avec un bouton de lecture, rien ne démarre seul.
 */
export function DemoVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const userPaused = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px), (pointer: coarse)").matches;
    if (still) return;
    // Lecture automatique, muette, seulement quand le film est à l'écran.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !userPaused.current) {
          v.muted = true;
          v.play().then(() => setStarted(true)).catch(() => undefined);
        } else if (!e.isIntersecting && !v.paused) v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const play = (withSound: boolean) => {
    const v = video.current;
    if (!v) return;
    userPaused.current = false;
    if (withSound) { v.muted = false; setMuted(false); }
    v.play().then(() => setStarted(true)).catch(() => undefined);
  };
  /** Plein écran : sur téléphone, les textes du film y deviennent lisibles (iPhone : lecteur natif). */
  const fullscreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.();
  };
  const playFirst = () => {
    play(true);
    if (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) fullscreen();
  };
  const togglePlay = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) play(!started ? true : !v.muted);
    else { userPaused.current = true; v.pause(); }
  };
  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    if (!next && v.paused) play(true);
  };

  const btn = "inline-flex items-center gap-2 rounded-lg border border-[#ffffff]/15 bg-[#0a0b0d]/80 px-3 py-2 text-sm font-medium text-[#eceef2] backdrop-blur-md transition hover:bg-[#1b1d21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <figure className="relative aspect-video w-full bg-[#0a0b0d]" aria-label="Film de démonstration de Websolt">
      <video
        ref={video}
        className="absolute inset-0 h-full w-full object-cover"
        poster={POSTER}
        muted
        loop
        playsInline
        preload="metadata"
        aria-describedby="demo-video-description"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
        onClick={togglePlay}
      >
        {/* H.264 d'abord : lu partout, Safari compris ; VP9 pour les rares navigateurs sans H.264. */}
        <source src={SRC_MP4} type="video/mp4" />
        <source src={SRC_WEBM} type="video/webm" />
      </video>

      {!started && !playing && (
        <button type="button" onClick={playFirst} className="group absolute inset-0 flex items-center justify-center" aria-label="Lire le film de démonstration">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eceef2] shadow-[0_0_70px_4px_rgb(91_140_255/0.4)] ring-8 ring-[#ffffff]/10 transition group-hover:scale-105 sm:h-20 sm:w-20">
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-[#0a0b0d]" aria-hidden><path d="M7 4.5v15l12.5-7.5z" /></svg>
          </span>
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-[#0a0b0d]/80 px-3 py-1 text-xs font-medium text-[#eceef2] backdrop-blur sm:text-sm">Voir la démo · 40 s</span>
        </button>
      )}

      {(started || playing) && (
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 sm:inset-x-4 sm:bottom-4">
          <button type="button" onClick={togglePlay} className={btn} aria-label={playing ? "Mettre le film en pause" : "Reprendre la lecture"}>
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden><path d="M7 4.5v15l12.5-7.5z" /></svg>
            )}
            <span className="hidden sm:inline">{playing ? "Pause" : "Lecture"}</span>
          </button>
          <button type="button" onClick={toggleSound} className={btn} aria-pressed={!muted}>
            {muted ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H2v6h4l5 4zM23 9l-6 6M17 9l6 6" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
            )}
            {muted ? "Activer le son" : "Couper le son"}
          </button>
          <button type="button" onClick={fullscreen} className={`${btn} ml-auto`} aria-label="Voir le film en plein écran">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>
          </button>
          <div className="hidden h-1 w-28 overflow-hidden rounded-full bg-[#ffffff]/20 sm:block" aria-hidden>
            <div className="h-full rounded-full bg-[#5b8cff]" style={{ width: `${(progress * 100).toFixed(2)}%` }} />
          </div>
        </div>
      )}

      <figcaption id="demo-video-description" className="sr-only">
        Démonstration en 40 secondes : depuis la planète, l&apos;explorateur repère à Lyon le restaurant japonais Maison Kaito, qui n&apos;a pas de site.
        On choisit le métier et le style dans les modèles, on crée le site en un clic, puis on change le titre, une photo et le texte du bouton dans l&apos;éditeur.
        Aperçu rapide du suivi des prospects, des devis et factures, du calendrier, du nom de domaine et du tableau de bord.
        Le site fini s&apos;affiche sur ordinateur et sur mobile, puis la démo est publiée et son lien est prêt à être partagé.
      </figcaption>
    </figure>
  );
}
