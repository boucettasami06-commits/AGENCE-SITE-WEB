import type { ReactNode } from "react";

/** Rejoué à chaque changement de page : fondu court entre les écrans de la station. */
export default function AppTemplate({ children }: { children: ReactNode }) {
  return <div className="gx-page">{children}</div>;
}
