"use client";

import { useEffect, useState } from "react";

/** Ce que fait la recherche, dans l'ordre : le message avance pendant l'attente et s'arrête sur le dernier. */
const STEPS = [
  "Nous sommes en train de chercher les meilleurs profils…",
  "Nous analysons les commerces de la zone…",
  "Nous vérifions leurs sites internet et leurs coordonnées…",
  "Nous sélectionnons les prospects les plus prometteurs…",
];
const EVERY = 1800;

/**
 * Attente de la recherche de prospects : trois points lumineux tournent en rond au centre,
 * avec le message dans une capsule de verre. Animation en CSS (voir .dv-orbit dans globals.css).
 */
export function SearchLoader() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), EVERY);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex max-w-[92vw] flex-col items-center gap-5 rounded-2xl bg-white px-8 py-7 shadow-[0_16px_44px_-14px_rgb(22_24_29/0.28)] ring-1 ring-encre/12 backdrop-blur-xl" data-loader-step={step}>
      <span className="dv-orbit relative block h-14 w-14" aria-hidden>
        <i className="dv-orbit-dot" />
        <i className="dv-orbit-dot" />
        <i className="dv-orbit-dot" />
      </span>
      <p key={step} className="dv-loader-line min-h-[3.5rem] max-w-[22rem] text-center text-base font-semibold tracking-tight text-balance text-encre sm:min-h-0 sm:max-w-none sm:text-lg">
        {STEPS[step]}
      </p>
      <span className="flex gap-1.5" aria-hidden>
        {STEPS.map((_, i) => (
          <i key={i} className={`h-1 rounded-full transition-all duration-500 ${i < step ? "w-4 bg-cuivre-300" : i === step ? "w-6 bg-cuivre" : "w-4 bg-encre/10"}`} />
        ))}
      </span>
    </div>
  );
}
