import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { HelpCenter } from "@/components/help/HelpCenter";
import { config } from "@/lib/config";

export const metadata: Metadata = { title: "Aide" };

export default function HelpPage() {
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Centre d'aide" sub="Toutes les réponses sur Websolt, rubrique par rubrique." />
      <div className="mt-8"><HelpCenter email={config.contactEmail} /></div>
    </div>
  );
}
