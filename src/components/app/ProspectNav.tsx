"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { neighbours } from "@/lib/prospect-nav";

/** Haut de fiche : retour à la liste telle qu'on l'a laissée, et passage au prospect suivant de cette liste. */
export function ProspectNav({ id }: { id: string }) {
  const router = useRouter();
  const [nav, setNav] = useState<ReturnType<typeof neighbours> | undefined>(undefined);
  const [hint, setHint] = useState<string | null>(null);
  const [moving, startMove] = useTransition();
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNav(neighbours(id));
    setHint(null);
  }, [id]);
  useEffect(() => {
    if (nav?.next) router.prefetch(`/app/prospects/${nav.next}`);
  }, [nav, router]);

  const goNext = () => {
    const next = nav?.next;
    if (next) return startMove(() => router.push(`/app/prospects/${next}`));
    setHint(nav ? "C'est le dernier prospect de votre liste filtrée." : "Ouvrez ce prospect depuis la liste des prospects pour passer au suivant.");
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2" data-nav-prospect>
      <Link href="/app/prospects?retour=1" className="rounded-full px-3 py-1.5 text-sm font-semibold text-encre/70 ring-1 ring-encre/15 transition hover:text-encre hover:ring-encre/30" data-retour>
        ← Retour aux prospects
      </Link>
      <div className="flex items-center gap-2">
        {nav && <span className="text-xs text-encre/50 tabular-nums" data-position>{nav.index + 1} / {nav.total}</span>}
        <button
          type="button"
          onClick={goNext}
          aria-disabled={!nav?.next}
          aria-busy={moving}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${nav?.next ? "text-encre ring-encre/25 hover:ring-encre/50" : "text-encre/40 ring-encre/10"}`}
          data-suivant={nav?.next ?? ""}
        >
          {moving ? "Chargement…" : "Prospect suivant →"}
        </button>
      </div>
      {hint && (
        <p role="status" className="w-full text-right text-xs font-semibold text-encre/60" data-fin>
          {hint}
        </p>
      )}
    </div>
  );
}
