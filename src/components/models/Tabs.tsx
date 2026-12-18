"use client";

import { Children, useId, useState, type ReactNode } from "react";

/** Onglets : une rubrique visible à la fois (carte par rubrique, planning par jour). Sans JavaScript, la première reste affichée. */
export function Tabs({ labels, children, className = "", tabClass = "", panelClass = "" }: { labels: string[]; children: ReactNode; className?: string; tabClass?: string; panelClass?: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const panels = Children.toArray(children);
  const current = Math.min(active, panels.length - 1);
  return (
    <div className={className}>
      <div role="tablist" className="md-tabs">
        {labels.map((l, i) => (
          <button key={l} type="button" role="tab" id={`${id}-t${i}`} aria-selected={i === current} aria-controls={`${id}-p${i}`} onClick={() => setActive(i)} className={`md-tab ${tabClass}`}>
            {l}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div key={i} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={i !== current} className={`md-tabpanel ${panelClass}`}>
          {p}
        </div>
      ))}
    </div>
  );
}
