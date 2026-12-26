import { ViewTransition, type ReactNode } from "react";

/** Passage d'un module à l'autre : la page quittée s'efface, la suivante arrive ; la navigation reste en place. */
export default function AppTemplate({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="vr-entre" exit="vr-sort" default="none">
      <div className="vr-page min-w-0">{children}</div>
    </ViewTransition>
  );
}
