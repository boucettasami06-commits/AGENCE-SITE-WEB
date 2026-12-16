"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { stageLabels, stageList, type StageNames } from "@/lib/stages";

const Ctx = createContext<StageNames | null>(null);

/** Donne à toute l'application les noms d'étapes choisis par l'équipe. */
export function StagesProvider({ names, children }: { names: StageNames | null; children: ReactNode }) {
  return <Ctx.Provider value={names}>{children}</Ctx.Provider>;
}

/** Les étapes du suivi, dans l'ordre, avec leurs noms actuels. */
export function useStages() {
  const names = useContext(Ctx);
  return useMemo(() => stageList(names), [names]);
}

/** Nom actuel de chaque étape. */
export function useStageLabels() {
  const names = useContext(Ctx);
  return useMemo(() => stageLabels(names), [names]);
}

/** Nom actuel d'une étape (utilisable aussi depuis une page rendue côté serveur). */
export function StageName({ id }: { id: keyof ReturnType<typeof stageLabels> }) {
  return <>{useStageLabels()[id]}</>;
}
