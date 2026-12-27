import type { SiteContent } from "@/lib/types";
import { UNIVERSE_RENDER, UniverseStyle } from "../univers";
import { ModelFrame } from "./Frame";
import { Immersif } from "./Immersif";
import { buildCtx } from "./shared";
import { Signature } from "./Signature";
import { Studio } from "./Studio";

/**
 * Site issu d'un modèle de la galerie : le métier du catalogue donne les sections, l'univers graphique
 * (ou l'un des trois styles) donne la mise en page ; le contenu du site (nom, textes, prestations,
 * horaires, photos, coordonnées) reste celui du commerce.
 */
export function ModelSite({ c, hd = true }: { c: SiteContent; hd?: boolean }) {
  const ctx = buildCtx(c, hd);
  const univers = c.model?.univers;
  const Universe = univers ? UNIVERSE_RENDER[univers] : null;
  if (univers && Universe) {
    return (
      <ModelFrame ctx={ctx} className={`md-univers md-u-${univers}`}>
        <UniverseStyle id={univers} />
        <Universe ctx={ctx} />
      </ModelFrame>
    );
  }
  return (
    <ModelFrame ctx={ctx} className={`md-${ctx.variant}`}>
      {ctx.variant === "studio" ? <Studio ctx={ctx} /> : ctx.variant === "immersif" ? <Immersif ctx={ctx} /> : <Signature ctx={ctx} />}
    </ModelFrame>
  );
}
