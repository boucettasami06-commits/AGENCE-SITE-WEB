"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Confirmation affichée juste après la création d'une démo : elle est enregistrée et retrouvable dans « Mes démos ». */
export function SavedNotice() {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    // L'adresse redevient celle de l'éditeur : un rechargement n'affiche pas de nouveau le message.
    const url = new URL(window.location.href);
    url.searchParams.delete("nouvelle");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    const t = setTimeout(() => setShown(false), 7000);
    return () => clearTimeout(t);
  }, []);
  if (!shown) return null;
  return (
    <div role="status" className="vr-jour fixed inset-x-3 bottom-24 lg:bottom-4 z-[200] mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-[#0b1230] px-4 py-3 text-sm text-white shadow-2xl ring-1 ring-white/15 sm:inset-x-auto sm:right-6" data-demo-enregistree>
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-400 text-xs font-bold text-[#0b1230]">✓</span>
      <span className="min-w-0 flex-1">
        <b>Démo enregistrée.</b> Retrouvez-la à tout moment dans <Link href="/app/sites" className="font-semibold underline underline-offset-2">Mes démos</Link>.
      </span>
      <button type="button" onClick={() => setShown(false)} aria-label="Fermer" className="shrink-0 text-lg leading-none text-white/60 hover:text-white">×</button>
    </div>
  );
}
