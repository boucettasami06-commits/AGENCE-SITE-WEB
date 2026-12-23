import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AiBuilder } from "@/components/app/DesignStudio";
import { FormatChooser } from "@/components/app/FormatChooser";
import { aiEnabled, aiMonthlyQuota } from "@/lib/config";
import { getRepo } from "@/lib/session";
import { discoveryLocked, enforcedFor } from "@/lib/billing/server";
import { designBriefs, monthStart } from "@/lib/sites/ai";
import { siteFormats } from "@/lib/sites/formats";
import { hashSeed } from "@/lib/sites/style";

export const metadata: Metadata = { title: "Création du site" };

export default async function CreateDemoPage({ params, searchParams }: PageProps<"/app/prospects/[id]/demo">) {
  const { id } = await params;
  const { session, repo } = await getRepo();
  const prospect = await repo.getProspect(id);
  if (!prospect) notFound();
  // Chaque passage ici crée une nouvelle démo : les précédentes restent dans « Mes démos ».
  const { template, contents } = await siteFormats(repo, prospect);
  // Avec l'IA activée, le site est conçu de zéro ; sinon (ou sur demande), les formats instantanés.
  const discovery = await discoveryLocked(session);
  // La conception par IA ne fait partie d'aucune offre : elle n'est proposée que tant que les offres ne s'appliquent pas au compte.
  const ai = aiEnabled() && !session.demo && !enforcedFor(session) && !discovery;
  if (ai && !(await searchParams).rapide) {
    const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
    const left = Math.max(0, aiMonthlyQuota() - (await repo.countDesigns(monthStart())));
    return <AiBuilder prospectId={id} name={prospect.name} briefs={designBriefs(template, seed)} left={left} />;
  }
  return <FormatChooser prospectId={id} name={prospect.name} template={template} contents={contents} ai={ai} generating={discovery || session.demo} />;
}
