"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createSite } from "@/app/actions";
import { btn } from "@/components/ui/styles";

/** Création automatique du site : aucun modèle à choisir, tout part du commerce. */
export function SiteBuilder({
  prospectId,
  name,
  activity,
  city,
  googlePhotos,
}: {
  prospectId: string;
  name: string;
  activity: string;
  city: string;
  googlePhotos: boolean;
}) {
  const router = useRouter();
  const started = useRef(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState(false);
  const steps = [
    `Analyse de l'activité : ${activity || "commerce"} à ${city}`,
    googlePhotos ? "Récupération des photos de sa fiche Google" : "Sélection des photos adaptées à son métier",
    "Couleurs, police et mise en page uniques",
    "Rédaction des textes et des prestations",
  ];
  const last = steps.length - 1;

  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, last)), 650);
    if (!started.current) {
      started.current = true;
      const wait = new Promise((r) => setTimeout(r, 1900));
      Promise.all([createSite(prospectId), wait])
        .then(([r]) => router.replace(`/app/sites/${r.siteId}`))
        .catch(() => setError(true));
    }
    return () => clearInterval(timer);
  }, [prospectId, router, last]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-6 py-10">
      <p className="text-sm font-semibold text-cuivre-800">Site sur mesure</p>
      <h1 className="mt-2 font-display text-3xl text-encre sm:text-4xl">Création du site de {name}</h1>
      <p className="mt-2 text-encre/60">Aucun modèle à choisir : le site est composé à partir de ce commerce, et ne ressemble à aucun autre de vos sites.</p>
      {error ? (
        <div className="mt-8 rounded-2xl border border-alerte/30 bg-white p-5">
          <p className="font-semibold text-encre">La création n&apos;a pas abouti.</p>
          <div className="mt-4 flex gap-3">
            <button className={btn.copper} onClick={() => window.location.reload()}>Réessayer</button>
            <Link className={btn.ghost} href={`/app/prospects/${prospectId}`}>Retour à la fiche</Link>
          </div>
        </div>
      ) : (
        <ol className="mt-8 space-y-3" aria-live="polite">
          {steps.map((label, i) => (
            <li key={label} className={`flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 text-sm transition-opacity duration-500 ${i <= step ? "border-encre/10 opacity-100" : "border-transparent opacity-30"}`}>
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${i < step ? "bg-sauge text-white" : "bg-cuivre-100 text-cuivre-800"}`}>
                {i < step ? "✓" : i === step ? <span className="h-2 w-2 animate-ping rounded-full bg-cuivre" /> : i + 1}
              </span>
              <span className="text-encre">{label}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
