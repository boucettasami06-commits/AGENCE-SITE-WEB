"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { TourNumbers } from "./kit";

export interface TourContext extends TourNumbers {
  /** Nouveau site du commerce, rendu par la page (ordinateur : 1 280 px, téléphone : 390 px). */
  preview?: ReactNode;
  /** À appeler quand le visiteur manipule la démo : la lecture automatique s'arrête. */
  interact: () => void;
}

/** Données de la démo, fournies une fois par la page. */
export const TourNumbersContext = createContext<TourContext>({ price: "", site: 900, interact: () => {} });
export const useTourNumbers = () => useContext(TourNumbersContext);
