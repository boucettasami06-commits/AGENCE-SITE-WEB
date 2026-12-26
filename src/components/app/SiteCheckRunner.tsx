"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { background } from "@/lib/background";

const BATCH = 10;
const PARALLEL = 2;

/**
 * Vérifie en arrière-plan le site des prospects, par petits lots, pendant que l'utilisateur continue de travailler :
 * recherche du site de ceux qui n'en ont pas de connu, contrôle (et réparation) de l'adresse de ceux qui en ont un.
 * Une pastille discrète indique l'avancement.
 */
export function SiteCheckRunner({ pending }: { pending: string[] }) {
  const router = useRouter();
  const running = useRef(false);
  const done = useRef(new Set<string>());
  const [state, setState] = useState<{ total: number; checked: number; found: number; fixed: number } | null>(null);
  const [hidden, setHidden] = useState(false);
  const mounted = useRef(true);
  const queue = useRef<string[]>([]);
  const stats = useRef({ checked: 0, found: 0, fixed: 0 });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    // Les nouveaux prospects (recherche dans l'explorateur) rejoignent la file, même pendant une vérification.
    const fresh = pending.filter((id) => !done.current.has(id) && !queue.current.includes(id));
    if (!fresh.length) return;
    queue.current.push(...fresh);
    const show = () => setState({ total: stats.current.checked + queue.current.length, checked: stats.current.checked, found: stats.current.found, fixed: stats.current.fixed });
    show();
    if (running.current) return;
    running.current = true;
    stats.current = { checked: 0, found: 0, fixed: 0 };
    show();
    let sinceRefresh = 0;
    const worker = async () => {
      while (mounted.current && queue.current.length) {
        const ids = queue.current.splice(0, BATCH);
        ids.forEach((id) => done.current.add(id));
        const res = await background<{ checked: number; found: number; fixed?: number }>("sites", { ids }).catch(() => null);
        stats.current.checked += ids.length;
        stats.current.found += res?.found ?? 0;
        stats.current.fixed += res?.fixed ?? 0;
        sinceRefresh += (res?.found ?? 0) + (res?.fixed ?? 0);
        if (!mounted.current) return;
        show();
        // Les sites trouvés apparaissent dans les listes sans attendre la fin.
        if (sinceRefresh >= 15) {
          sinceRefresh = 0;
          router.refresh();
        }
      }
    };
    Promise.all(Array.from({ length: PARALLEL }, worker)).finally(() => {
      running.current = false;
      if (!mounted.current) return;
      show();
      if (stats.current.checked) router.refresh();
      setTimeout(() => mounted.current && !running.current && setState(null), 8000);
    });
  }, [pending, router]);

  if (!state || hidden) return null;
  const finished = state.checked >= state.total;
  const pct = state.total ? Math.round((state.checked / state.total) * 100) : 100;
  return (
    <div className="fixed bottom-4 right-4 z-40 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-encre/10 bg-white p-3 text-xs text-encre shadow-lg backdrop-blur" role="status" data-verification-sites>
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold">{finished ? "Vérification des sites terminée" : "Vérification des sites internet de vos prospects…"}</p>
        <button type="button" onClick={() => setHidden(true)} className="-mr-1 -mt-1 rounded-full px-2 text-encre/50 hover:text-encre" aria-label="Masquer">×</button>
      </div>
      <p className="mt-1 text-encre/65" data-avancement>
        {state.checked} / {state.total} vérifiés · {state.found} site{state.found > 1 ? "s" : ""} trouvé{state.found > 1 ? "s" : ""}
        {state.fixed > 0 ? ` · ${state.fixed} adresse${state.fixed > 1 ? "s" : ""} corrigée${state.fixed > 1 ? "s" : ""}` : ""}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-encre/10">
        <div className="h-full rounded-full bg-cuivre transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      {!finished && <p className="mt-1.5 text-[11px] text-encre/50">Un site n&apos;est retenu que si le numéro ou l&apos;adresse du commerce y figurent ; une adresse qui ne fonctionne plus est recherchée ailleurs. Vous pouvez continuer à travailler.</p>}
    </div>
  );
}
