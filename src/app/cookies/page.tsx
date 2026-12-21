import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { COOKIES, LEGAL_DRAFT } from "@/lib/legal/pages";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Les cookies et le stockage local utilisés par Websolt : uniquement ceux nécessaires au service.",
  alternates: { canonical: "/cookies" },
  robots: LEGAL_DRAFT ? { index: false, follow: true } : undefined,
};

export default function CookiesPage() {
  return <LegalPage eyebrow="Cookies" title="Cookies et stockage local" sections={COOKIES} />;
}
