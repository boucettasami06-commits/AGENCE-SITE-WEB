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
import { formatLook, siteFormats } from "@/lib/sites/formats";
import { FONT_LABEL, hashSeed } from "@/lib/sites/style";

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
  // Formats classiques créés tels quels (quatre mises en page génériques) : sur demande seulement.
  if (q.formats || q.rapide) {
    const { template, contents } = await formats();
    return <FormatChooser prospectId={id} name={prospect.name} template={template} contents={contents} ai={ai} generating={discovery || session.demo} />;
  }
  // Étape 1 : le format (quatre habillages composés pour ce commerce).
  const index = typeof q.format === "string" && /^[0-3]$/.test(q.format) ? Number(q.format) : null;
  if (index === null) {
    const { template, contents } = await formats();
    return <FormatChooser prospectId={id} name={prospect.name} template={template} contents={contents} step />;
  }
  // Étape 2 : le style (Signature, Studio, Immersif) du modèle adapté au métier du commerce.
  const look = await formatLook(repo, prospect, index);
  const trades = publicTrades().map(tradeCard);
  const suggested = tradeForActivity(prospect.activity)?.id;
  return (
    <div className="mg-page mg-page-app">
      <main className="mg-main">
        <BackButton href={`/app/prospects/${id}/demo`} />
        <div className="mg-hero mg-hero-app">
          <p className="mg-eyebrow"><span aria-hidden /> Création du site</p>
          <h1>Un site pour {prospect.name}</h1>
          {look ? (
            <p data-format-retenu>
              <span aria-hidden style={{ display: "inline-block", width: "0.85rem", height: "0.85rem", borderRadius: "99px", background: look.color, marginRight: "0.5rem", verticalAlign: "-1px", boxShadow: "0 0 0 2px rgb(255 255 255 / 0.25)" }} />
              Format {index + 1} retenu : {FONT_LABEL[look.font]} · « {look.title} ». Choisissez maintenant le style du site : la couleur, la typographie et l&apos;accroche de ce format lui seront appliquées, avec le nom, les coordonnées et les photos de ce commerce.
            </p>
          ) : (
            <p>Choisissez maintenant le style du site. Il sera créé avec le nom, les coordonnées et les photos de ce commerce ; tout reste modifiable ensuite.</p>
          )}
        </div>
        <ModelGallery
          trades={trades}
          sectors={SECTORS.map(({ id: sid, name, short }) => ({ id: sid, name, short }))}
          variants={VARIANTS.map((v) => ({ ...v }))}
          initial={typeof q.metier === "string" ? q.metier : suggested}
          suggested={suggested}
          steps
          tradeStep={2}
          back={{ href: `/app/prospects/${id}/demo`, label: "← Changer de format" }}
          useBase="/app/modeles/utiliser"
          extra={`&prospect=${prospect.id}&format=${index}`}
          target={prospect.name}
        />
        <p className="mg-other" data-formats-classiques>
          Vous préférez la mise en page classique des formats, sans style ?{" "}
          <Link href={`/app/prospects/${id}/demo?formats=1`}>Créer le site à partir d&apos;un format seul</Link>
        </p>
      </main>
    </div>
  );
}
