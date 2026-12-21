import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { LEGAL_DRAFT, PRIVACY } from "@/lib/legal/pages";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Données traitées par Websolt, prestataires, durée de conservation et exercice de vos droits.",
  alternates: { canonical: "/confidentialite" },
  robots: LEGAL_DRAFT ? { index: false, follow: true } : undefined,
};

export default function PrivacyPage() {
  return <LegalPage eyebrow="Confidentialité" title="Politique de confidentialité" sections={PRIVACY} />;
}
