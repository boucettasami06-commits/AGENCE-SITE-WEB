"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";

/** Les réponses ne sont chargées qu'à l'ouverture : les pages de l'application ne s'alourdissent pas. */
const HelpPanel = dynamic(() => import("./HelpPanel"), { ssr: false });

/** Bouton « Aide » présent sur chaque page de l'application. */
export function HelpButton({ email }: { email: string }) {
  const [shown, setShown] = useState(false);
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setShown(false);
    setTimeout(() => button.current?.focus(), 0);
  }, []);
  if (path === "/app/aide") return null;
  if (shown) return <HelpPanel email={email} onClose={close} />;
  return (
    <button ref={button} type="button" onClick={() => setShown(true)} aria-label="Ouvrir l'aide" aria-haspopup="dialog" className="dv-day fixed right-4 bottom-4 z-[45] inline-flex h-11 items-center gap-2 rounded-full bg-[#3d7bf0] px-3.5 text-sm font-semibold text-white shadow-lg ring-1 ring-white/25 transition hover:bg-[#2a63d6] sm:right-5 sm:bottom-5 sm:pr-4" data-aide>
      <span aria-hidden className="grid size-5 place-items-center rounded-full bg-[#fff] text-xs font-extrabold text-[#2a63d6]">?</span>
      <span className="hidden sm:inline">Aide</span>
    </button>
  );
}
