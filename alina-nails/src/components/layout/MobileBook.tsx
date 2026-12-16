"use client";

import { useEffect, useState } from "react";
import { site } from "@content/site";

/** Bouton « Réserver » flottant et persistant sur mobile, après le hero. */
export default function MobileBook() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-transform duration-700 ease-[var(--ease-out-expo)] md:hidden ${
        show ? "translate-y-0" : "pointer-events-none translate-y-[140%]"
      }`}
      aria-hidden={!show}
    >
      <a
        href={site.contact.booking}
        target="_blank"
        rel="noopener"
        tabIndex={show ? 0 : -1}
        className="flex h-14 w-full max-w-sm items-center justify-between rounded-full border border-porcelain/15 bg-ink pl-6 pr-2 text-porcelain shadow-[0_20px_40px_-18px_rgb(20_18_18/0.6)]"
      >
        <span className="text-[0.78rem] font-medium uppercase tracking-[0.18em]">Réserver un soin</span>
        <span className="rounded-full bg-porcelain/10 px-4 py-2.5 text-[0.7rem] tracking-[0.1em]">Salonkee ↗</span>
        <span className="sr-only"> (nouvel onglet)</span>
      </a>
    </div>
  );
}
