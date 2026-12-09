import type { Metadata } from "next";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { DEMO_CITIES } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Démarrer",
  description: "Quelques questions pour préparer votre espace de démo Devanto.",
};

export default function Page() {
  return <Onboarding cities={DEMO_CITIES.map((c) => c.name)} />;
}
