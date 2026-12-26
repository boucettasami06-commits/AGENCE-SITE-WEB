import type { Metadata } from "next";
import { LockedFeature, pageLock } from "@/components/billing/LockedFeature";
import { PageHead } from "@/components/app/CrmUi";
import { GoalsForm } from "@/components/app/GoalsForm";
import { getRepo } from "@/lib/session";
import { BackButton } from "@/components/ui/BackButton";

export const metadata: Metadata = { title: "Mes objectifs" };

export default async function GoalsEditPage({ searchParams }: PageProps<"/app/objectifs/modifier">) {
  const lock = await pageLock("business_plan");
  if (lock) return <LockedFeature {...lock} />;
  const { repo } = await getRepo();
  const sp = await searchParams;
  const goals = await repo.getGoals().catch(() => null);
  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <BackButton href="/app/objectifs" className="mb-4" />
      <PageHead title={goals ? "Modifier mes objectifs" : "Fixez votre objectif"} sub="Websolt en déduit votre plan d'action et les commerces à appeler en premier. Modifiable à tout moment." />
      <GoalsForm initial={goals} welcome={sp.bienvenue === "1"} />
    </div>
  );
}
