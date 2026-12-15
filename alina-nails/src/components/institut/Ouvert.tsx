"use client";

import { useEffect, useState } from "react";
import type { Horaire } from "@/content/institut";

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Heure et jour actuels à Lausanne, quel que soit le fuseau du visiteur. */
function maintenant() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Zurich",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const jour = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { jour, min: Number(get("hour")) * 60 + Number(get("minute")) };
}

const NOMS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
/** "09:00" → "9 h", "18:30" → "18 h 30" */
const heure = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
};

function statut(horaires: readonly Horaire[]) {
  const { jour, min } = maintenant();
  const duJour = (j: number) => horaires.find((h) => h.jours.includes(j) && h.ouverture && h.fermeture);
  const auj = duJour(jour);
  if (auj && min >= minutes(auj.ouverture!) && min < minutes(auj.fermeture!))
    return { ouvert: true, texte: `Ouvert · jusqu’à ${heure(auj.fermeture!)}` };
  if (auj && min < minutes(auj.ouverture!))
    return { ouvert: false, texte: `Fermé · ouvre à ${heure(auj.ouverture!)}` };
  for (let k = 1; k <= 7; k++) {
    const j = (jour + k) % 7;
    const h = duJour(j);
    if (h) return { ouvert: false, texte: `Fermé · ouvre ${k === 1 ? "demain" : NOMS[j]} à ${heure(h.ouverture!)}` };
  }
  return null;
}

/** Pastille « Ouvert / Fermé » calculée chez le visiteur (rien n’est affiché avant l’hydratation). */
export default function Ouvert({ horaires, className = "" }: { horaires: readonly Horaire[]; className?: string }) {
  const [s, setS] = useState<ReturnType<typeof statut>>(null);
  useEffect(() => {
    const maj = () => setS(statut(horaires));
    maj();
    const id = window.setInterval(maj, 60_000);
    return () => window.clearInterval(id);
  }, [horaires]);
  if (!s) return null;
  return (
    <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${className}`} role="status">
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        {s.ouvert && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${s.ouvert ? "bg-emerald-500" : "bg-[var(--rose)]"}`} />
      </span>
      {s.texte}
    </p>
  );
}
