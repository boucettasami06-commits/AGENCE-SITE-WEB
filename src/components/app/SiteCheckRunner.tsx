"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { verifySites } from "@/app/actions";

const BATCH = 10;
const PARALLEL = 2;

/**
 * Recherche en arrière-plan le site des prospects qui n'en ont pas encore de connu, par petits lots,
 * pendant que l'utilisateur continue de travailler. Une pastille discrète indique l'avancement.
 */
export function SiteCheckRunner({ pending }: { pending: string[] }) {
  const router = useRouter();
  const running = useRef(false);
  const done = useRef(new Set<string>());
  const [state, setState] = useState<{ total: number; checked: number; found: number } | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const queue = pending.filter((id) => !done.current.has(id));
    if (running.current || !queue.length) return;
    running.current = true;
    let checked = 0;
    let found = 0;
    let sinceRefresh = 0;
    let live = true;
    setState({ total: queue.length, checked: 0, found: 0 });
    const worker = async () => {
      while (live && queue.length) {
        const ids = queue.splice(0, BATCH);
        ids.forEach((id) => done.current.add(id));
        const res = await verifySites(ids).catch(() => null);
        checked += ids.length;
        if (res?.found) {
          found += res.found;
          sinceRefresh += res.found;
        }
        if (!live) return;
        setState({ total: checked + queue.length, checked, found });
        // Les sites trouvés apparaissent dans les listes sans attendre la fin.
        if (sinceRefresh >= 15) {
          sinceRefresh = 0;
          router.refresh();
        }
      }
    };
    Promise.all(Array.from({ length: PARALLEL }, worker)).finally(() => {
      running.current = false;
      if (!live) return;
      if (checked) router.refresh();
      setTimeout(() => live && setState(null), 8000);
    });
    return () => {
      live = false;
      running.current = false;
    };
    // Relancé quand de nouveaux prospects arrivent (recherche dans l'explorateur).
  }, [pending, router]);

  if (!state || hidden) return null;
  const finished = state.checked >= state.total;
  const pct = state.total ? Math.round((state.checked / state.total) * 100) : 100;
  return (
    <div className="fixed bottom-4 right-4 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-encre/10 bg-white p-3 text-xs text-encre shadow-lg backdrop-blur" role="status" data-verification-sites>
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold">{finished ? "Vérification des sites terminée" : "Recherche des sites internet de vos prospects…"}</p>
        <button type="button" onClick={() => setHidden(true)} className="-mr-1 -mt-1 rounded-full px-2 text-encre/50 hover:text-encre" aria-label="Masquer">×</button>
      </div>
      <p className="mt-1 text-encre/65" data-avancement>
        {state.checked} / {state.total} vérifiés · {state.found} site{state.found > 1 ? "s" : ""} trouvé{state.found > 1 ? "s" : ""}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-encre/10">
        <div className="h-full rounded-full bg-cuivre transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      {!finished && <p className="mt-1.5 text-[11px] text-encre/50">Un site n&apos;est retenu que si son numéro ou son adresse y figurent. Vous pouvez continuer à travailler.</p>}
    </div>
  );
}
