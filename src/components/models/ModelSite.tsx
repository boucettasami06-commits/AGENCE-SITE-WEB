import type { SiteContent } from "@/lib/types";
import { SiteShell } from "../templates/SiteShell";
import { Immersif } from "./Immersif";
import { buildCtx, IconPhone, telHref } from "./shared";
import { Signature } from "./Signature";
import { Studio } from "./Studio";

/**
 * Site issu d'un modèle de la galerie : le métier du catalogue donne la direction artistique et les sections,
 * le contenu du site (nom, textes, prestations, horaires, photos, coordonnées) reste celui du commerce.
 */
export function ModelSite({ c, hd = true }: { c: SiteContent; hd?: boolean }) {
  const ctx = buildCtx(c, hd);
  const phone = c.contact.phone.trim();
  return (
    <SiteShell className={`md-root md-${ctx.variant}`} style={ctx.vars} still={!hd} font={ctx.serif ? undefined : "sans"}>
      {ctx.variant === "studio" ? <Studio ctx={ctx} /> : ctx.variant === "immersif" ? <Immersif ctx={ctx} /> : <Signature ctx={ctx} />}
      {/* Action toujours à portée de main : sur mobile pour tous les styles, sur tous les écrans pour l'Immersif. */}
      <div className="md-dock" data-dock>
        <div className="md-dock-in">
          {phone && (
            <a href={telHref(phone)} className="md-dock-call" aria-label={`Appeler le ${phone}`}>
              <IconPhone className="h-[18px] w-[18px]" />
            </a>
          )}
          <a href="#offre" className="md-dock-more">{ctx.ctaMore}</a>
          <a href="#reserver" className="md-dock-main">{ctx.cta}</a>
        </div>
      </div>
    </SiteShell>
  );
}
