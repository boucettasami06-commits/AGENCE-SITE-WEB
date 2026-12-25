import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModelGallery } from "@/components/gallery/ModelGallery";
import { BackButton } from "@/components/ui/BackButton";
import { publicTrades, SECTORS, tradeCard, tradeForActivity, VARIANTS } from "@/lib/catalog";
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
  const q = await searchParams;
  // Avec l'IA activée, le site est conçu de zéro ; sinon (ou sur demande), les formats instantanés.
  const discovery = await discoveryLocked(session);
  // La conception par IA ne fait partie d'aucune offre : elle n'est proposée que tant que les offres ne s'appliquent pas au compte.
  const ai = aiEnabled() && !session.demo && !enforcedFor(session) && !discovery;
  // Chaque passage ici crée une nouvelle démo : les précédentes restent dans « Mes démos ».
  const formats = async () => siteFormats(repo, prospect);
  if (ai && !q.rapide) {
    const { template } = await formats();
    const seed = hashSeed(`${prospect.name}|${prospect.address}|${prospect.city}|${prospect.id}`);
    const left = Math.max(0, aiMonthlyQuota() - (await repo.countDesigns(monthStart())));
    return <AiBuilder prospectId={id} name={prospect.name} briefs={designBriefs(template, seed)} left={left} />;
  }
  // Formats classiques (quatre mises en page génériques) : sur demande seulement.
  if (q.formats || q.rapide) {
    const { template, contents } = await formats();
    return <FormatChooser prospectId={id} name={prospect.name} template={template} contents={contents} ai={ai} generating={discovery || session.demo} />;
  }
  // Par défaut : d'abord le modèle adapté au métier du commerce, puis le style (Signature, Studio, Immersif).
  const trades = publicTrades().map(tradeCard);
  return (
    <div className="mg-page mg-page-app">
      <main className="mg-main">
        <BackButton href={`/app/prospects/${id}`} />
        <div className="mg-hero mg-hero-app">
          <p className="mg-eyebrow"><span aria-hidden /> Création du site</p>
          <h1>Un site pour {prospect.name}</h1>
          <p>Choisissez d&apos;abord le modèle adapté à son métier, puis son style. Le site sera créé avec le nom, les coordonnées et les photos de ce commerce ; tout reste modifiable ensuite.</p>
        </div>
        <ModelGallery
          trades={trades}
          sectors={SECTORS.map(({ id: sid, name, short }) => ({ id: sid, name, short }))}
          variants={VARIANTS.map((v) => ({ ...v }))}
          initial={typeof q.metier === "string" ? q.metier : undefined}
          suggested={tradeForActivity(prospect.activity)?.id}
          steps
          useBase="/app/modeles/utiliser"
          extra={`&prospect=${prospect.id}`}
          target={prospect.name}
        />
        <p className="mg-other" data-formats-classiques>
          Vous préférez une mise en page générique ?{" "}
          <Link href={`/app/prospects/${id}/demo?formats=1`}>Voir les quatre formats classiques</Link>
        </p>
      </main>
    </div>
  );
}
