"use client";

import { useState } from "react";
import { site } from "@content/site";

/**
 * Carte stylisée (SVG, zéro requête externe) ; la carte Google interactive,
 * en niveaux de gris teintés nude, ne se charge qu'au clic : performance
 * et respect de la vie privée (aucune requête vers Google avant ce clic).
 * Le choix n'est pas mémorisé : il vaut pour la page en cours, et
 * « Masquer la carte » retire l'iframe Google.
 */
export default function MapFacade() {
  const [live, setLive] = useState(false);
  const { address } = site;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(address.mapsQuery)}&z=17&output=embed`;

  return (
    <div>
    <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] border border-ink/10 bg-nude-soft md:aspect-[16/11]">
      {live ? (
        <iframe
          title={`Carte : ${address.street}, ${address.postalCode} ${address.city}`}
          src={src}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0 [filter:grayscale(1)_sepia(0.28)_contrast(0.92)_brightness(1.04)]"
          allowFullScreen
        />
      ) : (
        <>
          <svg viewBox="0 0 800 550" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id="mapglow" cx="52%" cy="48%" r="45%">
                <stop offset="0" stopColor="#fbf6f2" />
                <stop offset="1" stopColor="#ecdcd3" />
              </radialGradient>
            </defs>
            <rect width="800" height="550" fill="url(#mapglow)" />
            {/* îlots */}
            <g fill="#e6d2c8" opacity=".7">
              <path d="M90 60h160l-20 120H70z" />
              <path d="M300 40h170l10 110H310z" />
              <path d="M520 70h200l-30 130H540z" />
              <path d="M60 240h180l-10 130H50z" />
              <path d="M520 290h220v150H560z" />
              <path d="M110 420h230l-20 110H90z" />
            </g>
            {/* rues */}
            <g fill="none" stroke="#fffaf6" strokeLinecap="round">
              <path d="M-20 210 C 200 190 330 230 420 260 S 650 300 820 250" strokeWidth="26" />
              <path d="M280 -20 C 300 120 360 200 420 260 S 470 420 440 570" strokeWidth="18" />
              <path d="M-20 400 C 150 380 300 380 440 400 S 700 420 820 470" strokeWidth="12" />
              <path d="M600 -20 C 580 120 520 200 420 260" strokeWidth="10" />
            </g>
            <g fill="none" stroke="#7e5549" strokeOpacity=".16" strokeWidth="1">
              <path d="M-20 210 C 200 190 330 230 420 260 S 650 300 820 250" />
              <path d="M280 -20 C 300 120 360 200 420 260 S 470 420 440 570" />
            </g>
            {/* repère */}
            <circle cx="420" cy="260" r="60" fill="#b98a7e" opacity=".12" />
            <circle cx="420" cy="260" r="28" fill="#b98a7e" opacity=".22" />
            <circle cx="420" cy="260" r="9" fill="#141212" />
            <circle cx="420" cy="260" r="3.5" fill="#f7f2ec" />
          </svg>
          <div className="absolute left-1/2 top-[calc(47%-4.5rem)] -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-4 py-2 text-xs text-porcelain">
            Alina Nails · Look For You
          </div>
          <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2 md:inset-x-6 md:bottom-6">
            <button
              type="button"
              onClick={() => setLive(true)}
              className="h-11 rounded-full bg-porcelain/90 px-5 text-[0.72rem] font-medium uppercase tracking-[0.16em] backdrop-blur transition-colors hover:bg-porcelain"
            >
              Afficher la carte
            </button>
            <a
              href={address.directions}
              target="_blank"
              rel="noopener"
              className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[0.72rem] font-medium uppercase tracking-[0.16em] text-porcelain transition-colors hover:bg-rose-ink"
            >
              Itinéraire ↗<span className="sr-only"> (nouvel onglet)</span>
            </a>
          </div>
        </>
      )}
    </div>
    <p className="mt-3 text-xs leading-relaxed text-ink-soft">
      {live ? (
        <>
          Carte fournie par Google Maps.{" "}
          <button type="button" onClick={() => setLive(false)} className="link-underline text-ink">
            Masquer la carte
          </button>
        </>
      ) : (
        <>
          « Afficher la carte » charge Google Maps : Google reçoit alors votre adresse IP et peut déposer des cookies.{" "}
          <a href="/cookies" className="link-underline text-ink">En savoir plus</a>
        </>
      )}
    </p>
    </div>
  );
}
