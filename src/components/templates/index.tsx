import type { SiteContent, TemplateId } from "@/lib/types";
import { ArtisanTemplate } from "./Artisan";
import { RestaurantTemplate } from "./Restaurant";
import { SalonTemplate } from "./Salon";

export function SiteRenderer({ template, content, hd = true }: { template: TemplateId; content: SiteContent; hd?: boolean }) {
  if (template === "coiffure") return <SalonTemplate c={content} hd={hd} />;
  if (template === "artisan") return <ArtisanTemplate c={content} hd={hd} />;
  return <RestaurantTemplate c={content} hd={hd} />;
}
