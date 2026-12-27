import type { ReactNode } from "react";
import { SiteShell } from "../templates/SiteShell";
import { IconPhone, telHref, type ModelCtx } from "./shared";

/**
 * Cadre commun des sites issus d'un modèle : variables de couleur, animations au défilement,
 * et la barre d'action toujours à portée de main (appeler, voir l'offre, réserver).
 */
export function ModelFrame({ ctx, className, children }: { ctx: ModelCtx; className: string; children: ReactNode }) {
  const phone = ctx.c.contact.phone.trim();
  return (
    <SiteShell className={`md-root ${className}`} style={ctx.vars} still={!ctx.hd} font={ctx.serif ? undefined : "sans"}>
      {children}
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
