import type { Metadata } from "next";
import { DemoBanner } from "@/components/site/DemoBanner";

export const metadata: Metadata = { title: "Exemple de site conçu de zéro", robots: { index: false } };

/** Un site conçu de zéro pour un commerce fictif, affiché comme le sont les sites conçus par l'IA (cadre isolé). */
export default function ConceptionExample() {
  return (
    <div className="flex h-dvh flex-col">
      <DemoBanner text="Exemple de site conçu de zéro — commerce fictif" back />
      <iframe
        title="Le Bouchon des Canuts"
        src="/exemples/bouchon-des-canuts.html"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-to-custom-protocols"
        className="block min-h-0 w-full flex-1 border-0"
      />
    </div>
  );
}
