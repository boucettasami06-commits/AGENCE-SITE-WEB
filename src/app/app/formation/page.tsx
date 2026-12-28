import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { Training } from "@/components/formation/Training";
import { cleanProgress } from "@/lib/formation";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Formation" };

export default async function TrainingPage({ searchParams }: PageProps<"/app/formation">) {
  const [{ repo }, q] = await Promise.all([getRepo(), searchParams]);
  const progress = cleanProgress(await repo.getTraining().catch(() => null));
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Formation Websolt" sub="Trouver des commerces, créer des démos, vendre et livrer un site, étape par étape." />
      <div className="mt-6"><Training initial={progress} start={q.vue === "situations" ? "situations" : undefined} /></div>
    </div>
  );
}
