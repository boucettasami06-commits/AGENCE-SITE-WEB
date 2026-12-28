import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kpi, PageHead, Panel } from "@/components/app/CrmUi";
import { LibrarySwitch, SeedButton } from "@/components/studio/Actions";
import { btn } from "@/components/ui/styles";
import { studioAdmin } from "@/lib/studio/db";
import { SEED_EPISODES, SEED_PLACES, SEED_SCRIPTS } from "@/lib/studio/seed";
import { EPISODE_STATUS, labelOf, SCENE_STATUS } from "@/lib/studio/types";
import { todayIn } from "@/lib/calendar";

export const metadata: Metadata = { title: "Studio de tournage", robots: { index: false } };
export const dynamic = "force-dynamic";
const B = "/app/admin/studio";

export default async function StudioPage() {
  const admin = await studioAdmin();
  if (!admin) notFound();
  const [places, scripts, mockups, episodes, scenes, open] = await Promise.all([admin.list("studio_places"), admin.list("studio_scripts"), admin.list("studio_mockups"), admin.list("studio_episodes"), admin.list("studio_scenes"), admin.libraryOpen()]);
  const shot = scenes.filter((s) => !["a_preparer", "pret", "maquette_a_preparer", "maquette_prete"].includes(s.status));
  const calls = shot.filter((s) => s.kind === "appel");
  const keys = new Set([...places, ...scripts, ...episodes].map((r) => (r as unknown as { seed_key?: string }).seed_key));
  const missing = [...SEED_PLACES, ...SEED_SCRIPTS, ...SEED_EPISODES].filter((s) => !keys.has(s.seed_key)).length;
  const today = todayIn();
  const next = scenes.filter((s) => s.day && s.day >= today && ["a_preparer", "pret"].includes(s.status)).sort((a, b) => a.day!.localeCompare(b.day!)).slice(0, 5);
  const published = scripts.filter((s) => s.status === "publie").length;
  const place = new Map(places.map((p) => [p.id, p.name]));
  return (
    <div className="space-y-6">
      <PageHead title="Studio de tournage" sub="Mises en situation scénarisées. Ces chiffres sont ceux des tournages, jamais ceux de l'activité commerciale."><Link href={`${B}/tournages/nouveau`} className={btn.copper}>Préparer une scène</Link></PageHead>
      {missing > 0 && (
        <section className="rounded-2xl border border-cuivre/40 bg-cuivre/15 p-5">
          <h2 className="text-lg font-semibold text-encre">Contenus de départ</h2>
          <p className="mt-1 mb-4 text-encre/80">{SEED_PLACES.length} établissements, {SEED_SCRIPTS.length} scripts et les {SEED_EPISODES.length} premiers épisodes. Vos fiches existantes ne sont pas modifiées.</p>
          <SeedButton>Ajouter les contenus de départ</SeedButton>
        </section>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-studio-chiffres>
        <Kpi label="Établissements fictifs" value={places.filter((p) => p.status === "actif").length} href={`${B}/etablissements`} />
        <Kpi label="Scripts associés" value={scripts.filter((s) => s.place_id && s.status !== "archive").length} href={`${B}/scripts`} />
        <Kpi label="Maquettes" value={mockups.length} href={`${B}/maquettes`} />
        <Kpi label="Appels tournés" value={calls.length} href={`${B}/tournages`} />
        <Kpi label="Refus scénarisés" value={shot.filter((s) => s.outcome === "refus" || s.status === "refus").length} />
        <Kpi label="Rendez-vous scénarisés" value={shot.filter((s) => s.outcome === "rdv" || s.status === "rdv").length} />
        <Kpi label="Présentations tournées" value={shot.filter((s) => s.kind === "presentation").length} />
        <Kpi label="Épisodes publiés" value={episodes.filter((e) => e.status === "publie").length} href={`${B}/episodes`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Prochains tournages">
          {next.length ? <ul className="divide-y divide-encre/10">{next.map((s) => <li key={s.id}><Link href={`${B}/tournages/${s.id}`} className="flex items-baseline justify-between gap-3 py-3 text-encre hover:underline"><span className="min-w-0"><span className="font-semibold">{s.title}</span>{s.place_id && <span className="text-encre/65"> · {place.get(s.place_id)}</span>}</span><span className="shrink-0 text-sm text-encre/70">{new Date(`${s.day}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · {labelOf(SCENE_STATUS, s.status)}</span></Link></li>)}</ul> : <p className="text-encre/65">Aucune date fixée. Préparez une scène et choisissez un jour.</p>}
        </Panel>
        <Panel title="Bibliothèque des abonnés">
          <p className="mb-4 text-encre/80">{open ? `Les comptes Pro et Business lisent ${published} script${published > 1 ? "s" : ""} publié${published > 1 ? "s" : ""}. Starter voit la rubrique et l'offre requise.` : "L'onglet « Scripts commerciaux » est annoncé, son contenu est fermé à tous les abonnés."}</p>
          <LibrarySwitch open={open} />
        </Panel>
      </div>
      <Panel title="La série">
        {episodes.length ? <ol className="divide-y divide-encre/10">{[...episodes].sort((a, b) => a.number - b.number).map((e) => <li key={e.id}><Link href={`${B}/episodes/${e.id}`} className="flex items-baseline gap-4 py-3 text-encre hover:underline"><span className="w-7 shrink-0 font-display text-xl tabular-nums">{e.number}</span><span className="min-w-0 flex-1"><span className="font-semibold">{e.title}</span>{e.place_id && <span className="text-encre/65"> · {place.get(e.place_id)}</span>}</span><span className="shrink-0 text-sm text-encre/70">{labelOf(EPISODE_STATUS, e.status)}</span></Link></li>)}</ol> : <p className="text-encre/65">Aucun épisode pour l&apos;instant.</p>}
      </Panel>
    </div>
  );
}
