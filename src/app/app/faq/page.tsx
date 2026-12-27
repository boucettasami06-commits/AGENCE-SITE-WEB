import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { FaqCenter } from "@/components/faq/FaqCenter";
import { btn } from "@/components/ui/styles";
import { config } from "@/lib/config";

export const metadata: Metadata = { title: "FAQ" };

/** Questions fréquentes dans l'application : le même contenu que la page publique /faq, sans quitter son espace. */
export default function AppFaqPage() {
  const contact = config.contactEmail;
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-5 py-8 lg:px-10" data-faq-app>
      <PageHead title="Questions fréquentes" sub="Cherchez un mot ou choisissez un thème.">
        {contact && <a href={`mailto:${contact}?subject=${encodeURIComponent("Question sur Websolt")}`} className={btn.ghost}>Contacter notre équipe</a>}
      </PageHead>
      <FaqCenter />
    </main>
  );
}
