import type { ReactNode } from "react";
import type { UniverseId } from "@/lib/types";
import type { ModelCtx } from "../models/shared";
import { Affiche } from "./Affiche";
import { Alveole } from "./Alveole";
import { Ardoise } from "./Ardoise";
import { Auteur } from "./Auteur";
import { Beton } from "./Beton";
import { Comptoir } from "./Comptoir";
import { Couture } from "./Couture";
import { Epure } from "./Epure";
import { Galaxie } from "./Galaxie";
import { GrandCru } from "./GrandCru";
import { Ivoire } from "./Ivoire";
import { Pulse } from "./Pulse";
import { Terroir } from "./Terroir";
import { Velours } from "./Velours";
import versions from "./versions.json";

/** Rendu de chaque univers graphique : même contenu de site, mise en page propre à l'univers. */
export const UNIVERSE_RENDER: Record<UniverseId, (p: { ctx: ModelCtx }) => ReactNode> = {
  couture: Couture,
  grandcru: GrandCru,
  ivoire: Ivoire,
  auteur: Auteur,
  alveole: Alveole,
  velours: Velours,
  epure: Epure,
  galaxie: Galaxie,
  terroir: Terroir,
  pulse: Pulse,
  beton: Beton,
  affiche: Affiche,
  ardoise: Ardoise,
  comptoir: Comptoir,
};

/**
 * Feuille de style d'un univers. Un site ne charge que celle de son univers : elles sont servies comme fichiers
 * statiques (public/univers, produits par `node scripts/univers.mjs`) au lieu d'être importées par les composants,
 * ce qui les attacherait toutes à chaque page. React remonte ce lien dans l'en-tête et attend la feuille avant d'afficher.
 */
export function UniverseStyle({ id }: { id: UniverseId }) {
  return <link rel="stylesheet" href={`/univers/${id}.css?v=${(versions as Record<string, string>)[id]}`} precedence="univers" />;
}
