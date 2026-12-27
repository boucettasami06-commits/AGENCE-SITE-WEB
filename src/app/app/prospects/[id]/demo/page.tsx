import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ModelGallery } from "@/components/gallery/ModelGallery";
import { BackButton } from "@/components/ui/BackButton";
import { isPublic, publicShowcases, publicTrades, SECTORS, tradeCard, tradeForActivity, VARIANTS } from "@/lib/catalog";
import { universeById } from "@/lib/catalog/universes";
import type { TemplateId } from "@/lib/types";
import { AiBuilder } from "@/components/app/DesignStudio";
import { FormatChooser } from "@/components/app/FormatChooser";
import { aiEnabled, aiMonthlyQuota } from "@/lib/config";
import { getRepo, sandbox } from "@/lib/session";
import { discoveryLocked, enforcedFor } from "@/lib/billing/server";
import { designBriefs, monthStart } from "@/lib/sites/ai";
import { formatLook, siteFormats } from "@/lib/sites/formats";
import { FONT_LABEL, hashSeed } from "@/lib/sites/style";

export const metadata: Metadata = { title: "Création du site" };

/** Modèle proposé par défaut quand le métier du commerce n'est pas reconnu, selon sa famille. */
const FAMILY_MODEL: Record<TemplateId, string> = { restaurant: "bistrot", coiffure: "salon-de-coiffure", artisan: "boutique-de-mode" };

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
  const formats = async () => siteFormats(repo, prospect, sandbox(session) ? null : session.ownerId);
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
  // Métier non reconnu (« Commerce », « Artisan »…) : un modèle de la même famille est proposé, pour que les trois styles s'affichent tout de suite.
  const wanted = typeof q.metier === "string" && isPublic(q.metier) ? q.metier : undefined;
  const craft = /artisan|travaux|b[âa]timent/i.test(prospect.activity) ? "renovation" : undefined;
  const fallback = suggested ? undefined : [craft, FAMILY_MODEL[prospect.trade], trades[0]?.id].find((t): t is string => Boolean(t && isPublic(t)));
  const open = wanted ?? suggested ?? fallback;
  // Modèles de la collection pour ce métier : chacun a son propre univers graphique.
  const collection = publicShowcases().filter((s) => s.trade === open);
  return (
    <div className="mg-page mg-page-app">
      <main className="mg-main">
        <BackButton href={`/app/prospects/${id}/demo`} />
        <div className="mg-hero mg-hero-app mg-hero-etape">
          <h1>Choisissez le style du site de {prospect.name}</h1>
          {look ? (
            <p data-format-retenu>
              <span aria-hidden style={{ display: "inline-block", width: "0.85rem", height: "0.85rem", borderRadius: "99px", background: look.color, marginRight: "0.5rem", verticalAlign: "-1px", boxShadow: "0 0 0 2px rgb(255 255 255 / 0.25)" }} />
              Format {index + 1} retenu ({FONT_LABEL[look.font]} · « {look.title} ») : sa couleur, sa typographie et son accroche habilleront le style choisi.
            </p>
          ) : (
            <p>Signature, Studio ou Immersif : le site sera créé avec le nom, les coordonnées et les photos de ce commerce.</p>
          )}
        </div>
        <ModelGallery
          trades={trades}
          sectors={SECTORS.map(({ id: sid, name, short }) => ({ id: sid, name, short }))}
          variants={VARIANTS.map((v) => ({ ...v }))}
          initial={open}
          suggested={suggested}
          focus
          proposed={Boolean(fallback) && open === fallback}
          steps
          tradeStep={2}
          back={{ href: `/app/prospects/${id}/demo`, label: "← Changer de format" }}
          useBase="/app/modeles/utiliser"
          extra={`&prospect=${prospect.id}&format=${index}`}
          target={prospect.name}
        />
        <section className="mg-panel ml-strip" data-collection-prospect>
          <h2 className="mg-step">Ou partez d&apos;un univers de la collection</h2>
          <p className="ml-pitch">
            {collection.length
              ? "Des mises en page entièrement différentes des trois styles, avec leur propre typographie. Le nom, les coordonnées et les photos du commerce remplaceront ceux de la démonstration."
              : "La bibliothèque propose douze univers graphiques entièrement différents des trois styles."}
          </p>
          {collection.length > 0 && (
            <div className="mg-all">
              {collection.map((s) => (
                <div key={s.id} className="mg-all-card" style={{ ["--c" as string]: s.accent }} data-modele={s.id}>
                  <a href={`/app/modeles/utiliser?metier=${s.trade}&style=signature&modele=${s.id}&prospect=${prospect.id}&format=${index}`} className="mg-frame" aria-label={`Sélectionner le modèle ${s.business.name}`}>
                    <img src={`/modeles/vignettes/c-${s.id}.webp`} alt={`Capture du modèle ${s.business.name} (commerce fictif)`} loading="lazy" />
                  </a>
                  <span className="mg-all-style">{universeById(s.univers)?.name}</span>
                  <span className="mg-all-name">{s.business.name}</span>
                  <span className="mg-all-sub">{s.pitch}</span>
                  <span className="ml-actions">
                    <a href={`/modeles/collection/${s.id}`} target="_blank" rel="noreferrer" className="mg-btn mg-btn-ghost">Prévisualiser ↗</a>
                    <a href={`/app/modeles/utiliser?metier=${s.trade}&style=signature&modele=${s.id}&prospect=${prospect.id}&format=${index}`} className="mg-btn mg-btn-main" data-selectionner>Sélectionner</a>
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="mg-other">
            <Link href={`/app/modeles?prospect=${prospect.id}`}>Parcourir toute la bibliothèque pour {prospect.name}</Link>
          </p>
        </section>
        <p className="mg-other" data-formats-classiques>
          Vous préférez la mise en page classique des formats, sans style ?{" "}
          <Link href={`/app/prospects/${id}/demo?formats=1`}>Créer le site à partir d&apos;un format seul</Link>
        </p>
      </main>
    </div>
  );
}
