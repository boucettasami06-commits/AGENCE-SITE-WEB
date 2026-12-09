import type { SiteContent, TemplateId } from "@/lib/types";
import { ArtisanTemplate } from "./Artisan";
import { RestaurantTemplate } from "./Restaurant";
import { SalonTemplate } from "./Salon";

export function SiteRenderer({ template, content }: { template: TemplateId; content: SiteContent }) {
  if (template === "coiffure") return <SalonTemplate c={content} />;
  if (template === "artisan") return <ArtisanTemplate c={content} />;
  return <RestaurantTemplate c={content} />;
}
