"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
// Jamais d'import direct de ./ProspectMap ici : la bibliothèque de carte exige un navigateur et ferait échouer la page côté serveur.
import { STATUS_COLOR, type MapPoint } from "./map-colors";

const ProspectMap = dynamic(() => import("./ProspectMap"), { ssr: false, loading: () => <div className="grid h-full place-items-center text-sm text-encre/55">Chargement de la carte…</div> });

export function ProspectMapView({ points, statuses, tilesUrl }: { points: MapPoint[]; statuses: { id: string; label: string }[]; tilesUrl: string }) {
  const [status, setStatus] = useState("");
  const shown = useMemo(() => points.filter((p) => !status || p.status === status), [points, status]);
  return (
    <>
      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Étape">
        {[{ id: "", label: "Toutes les étapes" }, ...statuses].map((s) => {
          const n = s.id ? points.filter((p) => p.status === s.id).length : points.length;
          return (
            <button key={s.id} aria-pressed={status === s.id} onClick={() => setStatus(s.id)} className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${status === s.id ? "border-encre bg-encre text-ivoire" : "border-encre/15 bg-white text-encre/70 hover:border-encre/40"}`}>
              {s.id && <span className="size-2.5 outline outline-encre/60" style={{ background: STATUS_COLOR[s.id] }} />}
              {s.label}<span className="tabular-nums opacity-60">{n}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 h-[68vh] overflow-hidden rounded-2xl border border-encre/10 bg-white" data-map>
        <ProspectMap points={shown} tilesUrl={tilesUrl} />
      </div>
    </>
  );
}
