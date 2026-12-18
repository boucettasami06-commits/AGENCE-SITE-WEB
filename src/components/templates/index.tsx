import type { SiteContent, TemplateId } from "@/lib/types";
import { ModelSite } from "../models/ModelSite";
import { ArtisanTemplate } from "./Artisan";
import { RestaurantTemplate } from "./Restaurant";
import { SalonTemplate } from "./Salon";

export function SiteRenderer({ template, content, hd = true }: { template: TemplateId; content: SiteContent; hd?: boolean }) {
  // Site issu d'un modèle de la galerie : son rendu dépend du métier du catalogue et du style retenu.
  if (content.model) return <ModelSite c={content} hd={hd} />;
  if (template === "coiffure") return <SalonTemplate c={content} hd={hd} />;
  if (template === "artisan") return <ArtisanTemplate c={content} hd={hd} />;
  return <RestaurantTemplate c={content} hd={hd} />;
}
