import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveMockup } from "@/app/actions";
import { PageHead, Panel } from "@/components/app/CrmUi";
import { SiteEditor } from "@/components/editor/SiteEditor";
import { MockupMaker, RecordActions, SyncButton, VideosEditor, type ModelChoice } from "@/components/studio/Actions";
import { RecordForm, type Refs } from "@/components/studio/RecordForm";
import { FullScript, LinesEditor } from "@/components/studio/ScriptView";
import { btn } from "@/components/ui/styles";
import { publicShowcases, publicTrades, tradeById } from "@/lib/catalog";
import { pexels } from "@/lib/catalog/photos";
import { VARIANTS } from "@/lib/catalog/sectors";
import { universeById } from "@/lib/catalog/universes";
import { studioAdmin, type StudioDb } from "@/lib/studio/db";
import { fill, hardNames, mockupDrift, placeVars, seconds } from "@/lib/studio/text";
import { EPISODE_STATUS, KINDS, labelOf, OUTCOMES, SCENE_STATUS, SCRIPT_STATUS, TRADES, type FIELDS, type Mockup, type Place, type Script } from "@/lib/studio/types";
import type { TemplateId } from "@/lib/types";

export const metadata: Metadata = { title: "Studio de tournage", robots: { index: false } };
export const dynamic = "force-dynamic";

const B = "/app/admin/studio";
const TABLE: Record<string, { table: keyof typeof FIELDS; fresh: string }> = {
  etablissements: { table: "studio_places", fresh: "Nouvel établissement" }, scripts: { table: "studio_scripts", fresh: "Nouveau script" },
  tournages: { table: "studio_scenes", fresh: "Nouvelle scène" }, episodes: { table: "studio_episodes", fresh: "Nouvel épisode" },
};
const Row = ({ href, title, note }: { href: string; title: string; note?: string }) => <li><Link href={href} className="flex items-baseline justify-between gap-3 py-2.5 text-encre hover:underline"><span className="min-w-0 font-semibold">{title}</span>{note && <span className="shrink-0 text-sm text-encre/65">{note}</span>}</Link></li>;
const Back = ({ to, label }: { to: string; label: string }) => <Link href={`${B}/${to}`} className="text-sm font-semibold text-cuivre-800 hover:underline">← {label}</Link>;

async function refsOf(db: StudioDb): Promise<Refs> {
  const [p, s, m, e] = await Promise.all([db.list("studio_places"), db.list("studio_scripts"), db.list("studio_mockups"), db.list("studio_episodes")]);
  return {
    studio_places: p.filter((x) => x.status === "actif").map((x) => ({ id: x.id, label: [x.name, x.city].filter(Boolean).join(", ") })),
    studio_scripts: s.filter((x) => x.status !== "archive").map((x) => ({ id: x.id, label: x.title })),
    studio_mockups: m.map((x) => ({ id: x.id, label: `${x.content.businessName} : ${x.label}` })),
    studio_episodes: e.sort((a, b) => a.number - b.number).map((x) => ({ id: x.id, label: `${x.number}. ${x.title}` })),
  };
}

/** Modèles proposés pour une maquette : trois styles par métier, puis les modèles de la collection. */
function modelChoices() {
  const cards = publicShowcases();
  return publicTrades().map((t) => ({
    id: t.id, name: t.name,
    choices: [
      ...VARIANTS.map((v): ModelChoice => ({ key: `${t.id}-${v.id}`, trade: t.id, variant: v.id, showcase: null, name: v.name, style: "Style classique", thumb: `/modeles/vignettes/${t.id}-${v.id}.webp`, color: t.look.accent })),
      ...cards.filter((c) => c.trade === t.id).map((c): ModelChoice => ({ key: c.id, trade: t.id, variant: "signature", showcase: c.id, name: c.business.name, style: universeById(c.univers)?.name ?? "", thumb: `/modeles/vignettes/c-${c.id}.webp`, color: c.accent })),
    ],
  }));
}

function PlaceSide({ p, scripts, mockups, episodes, scenes }: { p: Place; scripts: Script[]; mockups: Mockup[]; episodes: { id: string; number: number; title: string; status: string }[]; scenes: { id: string; title: string; status: string }[] }) {
  const stiff = scripts.filter((s) => hardNames(p, s).length);
  const drift = mockups.filter((m) => mockupDrift(p, m).length);
  return (
    <div className="space-y-5" data-rattaches>
      {(stiff.length > 0 || drift.length > 0) && (
        <section className="rounded-2xl bg-[#f5b94a]/12 p-5 text-[#ffe3ae] ring-1 ring-[#f5b94a]/30" data-a-reprendre>
          <h2 className="font-semibold">À mettre en accord avec la fiche</h2>
          <ul className="mt-2 space-y-2">
            {drift.map((m) => <li key={m.id}><Link href={`${B}/maquettes/${m.id}`} className="underline underline-offset-4">Maquette {m.label}</Link> : {mockupDrift(p, m).map((d) => d.label.toLowerCase()).join(", ")} <SyncButton id={m.id} /></li>)}
            {stiff.map((s) => <li key={s.id}><Link href={`${B}/scripts/${s.id}?vue=repliques`} className="underline underline-offset-4">{s.title}</Link> : le nom « {hardNames(p, s)[0]} » est écrit en toutes lettres.</li>)}
          </ul>
        </section>
      )}
      <Panel title="Scripts">
        {scripts.length ? <ul className="divide-y divide-encre/10">{scripts.map((s) => (
          <li key={s.id} className="py-3">
            <Link href={`${B}/scripts/${s.id}`} className="font-semibold text-encre hover:underline">{s.title}</Link>
            <p className="text-sm text-encre/65">{[labelOf(KINDS, s.kind), labelOf(OUTCOMES, s.outcome), labelOf(SCRIPT_STATUS, s.status)].join(" · ")}</p>
            <div className="mt-2 flex flex-wrap gap-2"><Link href={`${B}/scripts/${s.id}`} className={btn.small}>Script complet</Link><Link href={`/lecture/${s.id}?studio=1`} className={btn.small}>Texte du prospecteur</Link></div>
          </li>))}</ul> : <p className="text-encre/65">Aucun script rattaché.</p>}
        <Link href={`${B}/scripts/nouveau?etablissement=${p.id}`} className={`${btn.small} mt-3`}>Ajouter un script</Link>
      </Panel>
      <Panel title="Maquettes">{mockups.length ? <ul className="divide-y divide-encre/10">{mockups.map((m) => <Row key={m.id} href={`${B}/maquettes/${m.id}`} title={m.label} />)}</ul> : <p className="text-encre/65">Aucune maquette. Créez-la plus bas.</p>}</Panel>
      <Panel title="Épisodes et scènes">
        {episodes.length + scenes.length ? <ul className="divide-y divide-encre/10">{episodes.map((e) => <Row key={e.id} href={`${B}/episodes/${e.id}`} title={`Épisode ${e.number} : ${e.title}`} note={labelOf(EPISODE_STATUS, e.status)} />)}{scenes.map((s) => <Row key={s.id} href={`${B}/tournages/${s.id}`} title={s.title} note={labelOf(SCENE_STATUS, s.status)} />)}</ul> : <p className="text-encre/65">Rien de prévu.</p>}
        <Link href={`${B}/tournages/nouveau?etablissement=${p.id}`} className={`${btn.small} mt-3`}>Préparer une scène</Link>
      </Panel>
    </div>
  );
}

export default async function StudioRecord({ params, searchParams }: PageProps<"/app/admin/studio/[section]/[id]">) {
  const [{ section, id }, q] = await Promise.all([params, searchParams]);
  const admin = await studioAdmin();
  if (!admin) notFound();
  const from = typeof q.etablissement === "string" ? q.etablissement : "";

  if (section === "maquettes") {
    const m = await admin.get("studio_mockups", id);
    const p = m && (await admin.get("studio_places", m.place_id));
    if (!m || !p) notFound();
    const trade = tradeById(m.content.model?.trade);
    const drift = mockupDrift(p, m);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><Back to={`etablissements/${p.id}`} label={p.name} /><RecordActions table="studio_mockups" id={m.id} base={`${B}/maquettes`} name={m.label} /></div>
        {drift.length > 0 && <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#f5b94a]/12 px-4 py-3 text-[#ffe3ae] ring-1 ring-[#f5b94a]/30" data-ecart><p className="min-w-0 flex-1">Différent de la fiche : {drift.map((d) => `${d.label.toLowerCase()} « ${d.mockup || "vide"} » au lieu de « ${d.place || "vide"} »`).join(" ; ")}.</p><SyncButton id={m.id} /></div>}
        <div className="-mx-4 overflow-hidden border-y border-encre/10 sm:mx-0 sm:rounded-2xl sm:border">
          <SiteEditor key={m.updated_at} site={{ id: m.id, prospectId: "", template: m.template as TemplateId, slug: "", content: m.content, published: null, publishedAt: null, createdAt: m.created_at, updatedAt: m.updated_at }} prospect={{ id: "", name: p.name, status: "nouveau", notes: "" }} aiEnabled={false} model={trade ? { name: trade.name, photos: trade.photos.map((x) => ({ src: pexels(x.id), alt: x.alt })) } : null} mockup={{ back: `${B}/etablissements/${p.id}`, preview: `/apercu/maquette/${m.id}`, save: saveMockup }} />
        </div>
      </div>
    );
  }

  const conf = TABLE[section];
  if (!conf) notFound();
  const refs = await refsOf(admin);
  const lists: Record<string, string[]> = section === "scripts" ? { category: [...new Set((await admin.list("studio_scripts")).map((s) => s.category).filter(Boolean))] } : {};
  if (id === "nouveau") {
    const place = from ? await admin.get("studio_places", from) : null;
    const number = section === "episodes" ? Math.max(0, ...(await admin.list("studio_episodes")).map((e) => e.number)) + 1 : undefined;
    return <div className="mx-auto max-w-4xl space-y-5"><Back to={section} label="Retour" /><PageHead title={conf.fresh} /><RecordForm table={conf.table} id={null} base={`${B}/${section}`} refs={refs} lists={lists} row={{ status: section === "etablissements" ? "actif" : undefined, ...(place && { place_id: place.id, trade: place.trade }), ...(number && { number }), ...(section === "scripts" && { duration_sec: 120, sort: 100 }) }} /></div>;
  }

  const row = await admin.get(conf.table, id);
  if (!row) notFound();
  const base = `${B}/${section}`;
  const form = <RecordForm key={row.updated_at} table={conf.table} id={id} base={base} refs={refs} lists={lists} row={row as unknown as Record<string, unknown>} />;
  const actions = (name: string) => <RecordActions table={conf.table} id={id} status={row.status} base={base} name={name} />;

  if (section === "etablissements") {
    const p = row as Place;
    const [scripts, mockups, episodes, scenes] = await Promise.all([admin.list("studio_scripts"), admin.list("studio_mockups"), admin.list("studio_episodes"), admin.list("studio_scenes")]);
    const mine = <T extends { place_id: string | null }>(l: T[]) => l.filter((x) => x.place_id === id);
    return (
      <div className="space-y-6">
        <Back to={section} label="Tous les établissements" />
        <PageHead title={p.name} sub={`${[p.trade, p.city].filter(Boolean).join(", ")}. Établissement et personnage fictifs.`}>{actions(p.name)}</PageHead>
        <div className="grid gap-6 xl:grid-cols-[1fr_24rem]"><div className="order-2 xl:order-1">{form}</div><div className="order-1 xl:order-2"><PlaceSide p={p} scripts={mine(scripts)} mockups={mine(mockups)} episodes={mine(episodes)} scenes={mine(scenes)} /></div></div>
        <Panel title="Créer une maquette"><p className="mb-4 text-encre/75">Le nom, l&apos;adresse, les prestations, les tarifs et les horaires viennent de la fiche enregistrée. Aucun jeton n&apos;est utilisé et rien n&apos;est publié.</p><MockupMaker placeId={id} trades={modelChoices()} initial={TRADES.find((t) => t.name === p.trade)?.model ?? null} /></Panel>
      </div>
    );
  }
  if (section === "scripts") {
    const s = row as Script;
    const place = s.place_id ? await admin.get("studio_places", s.place_id) : null;
    const [mockups, episodes] = await Promise.all([admin.list("studio_mockups"), admin.list("studio_episodes")]);
    const vars = placeVars(place);
    const view = ["repliques", "reglages"].includes(String(q.vue)) ? String(q.vue) : "script";
    const tab = (k: string, l: string) => <Link href={`${base}/${id}${k === "script" ? "" : `?vue=${k}`}`} aria-current={view === k ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${view === k ? "bg-encre text-ivoire" : "text-encre/80 ring-1 ring-encre/20"}`}>{l}</Link>;
    const facts: [string, string][] = [["Contexte", s.context], ["Situation du prospect", s.situation], ["Difficultés", s.difficulties], ["Personnage", place?.personality ?? ""], ["Jeu, intonation et rythme", s.direction]];
    const used = episodes.filter((e) => e.script_id === id);
    return (
      <div className="space-y-6">
        <Back to={section} label="Tous les scripts" />
        <PageHead title={s.title} sub={[labelOf(KINDS, s.kind), labelOf(OUTCOMES, s.outcome), seconds(s.duration_sec), labelOf(SCRIPT_STATUS, s.status)].join(" · ")}>{actions(s.title)}</PageHead>
        <div className="flex flex-wrap gap-2">{tab("script", "Script complet")}{tab("repliques", "Répliques")}{tab("reglages", "Réglages")}<Link href={`/lecture/${id}?studio=1`} className="rounded-full bg-cuivre px-4 py-2 text-sm font-semibold text-white" data-lire>Lire le texte du prospecteur</Link></div>
        {view === "repliques" && <LinesEditor key={s.updated_at} id={id} lines={s.lines} objections={s.objections} />}
        {view === "reglages" && form}
        {view === "script" && (
          <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
            <div className="order-2 xl:order-1"><FullScript lines={s.lines} objections={s.objections} vars={vars} manager={[place?.manager_first, place?.manager_last].filter(Boolean).join(" ") || "Le commerce"} /></div>
            <aside className="order-1 space-y-4 rounded-2xl border border-encre/10 bg-white p-5 xl:order-2 xl:self-start">
              {place && <p className="text-encre"><Link href={`${B}/etablissements/${place.id}`} className="text-lg font-semibold hover:underline">{place.name}</Link><span className="block text-encre/70">{[`${place.manager_first} ${place.manager_last}`.trim(), place.trade, place.city].filter(Boolean).join(", ")}</span></p>}
              <dl className="space-y-3">{([["Objectif", s.goal], ["Type de prospect", s.prospect_type], ...facts] as [string, string][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-sm font-semibold text-encre">{k}</dt><dd className="text-encre/80">{fill(v, vars)}</dd></div>)}</dl>
              {(used.length > 0 || mockups.some((m) => m.place_id === s.place_id)) && <ul className="divide-y divide-encre/10 border-t border-encre/10">{used.map((e) => <Row key={e.id} href={`${B}/episodes/${e.id}`} title={`Épisode ${e.number}`} note={labelOf(EPISODE_STATUS, e.status)} />)}{mockups.filter((m) => m.place_id === s.place_id).map((m) => <Row key={m.id} href={`/apercu/maquette/${m.id}`} title="Voir la maquette" />)}</ul>}
            </aside>
          </div>
        )}
      </div>
    );
  }
  const title = (row as { title: string }).title;
  const links = row as unknown as { place_id: string | null; script_id: string | null; mockup_id?: string | null; videos?: { label: string; url: string }[] };
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Back to={section} label={section === "episodes" ? "Tous les épisodes" : "Tous les tournages"} />
      <PageHead title={title}>{actions(title)}</PageHead>
      <div className="flex flex-wrap gap-2">
        {links.place_id && <Link href={`${B}/etablissements/${links.place_id}`} className={btn.small}>Établissement</Link>}
        {links.script_id && <><Link href={`${B}/scripts/${links.script_id}`} className={btn.small}>Script complet</Link><Link href={`/lecture/${links.script_id}?studio=1`} className={btn.small}>Texte du prospecteur</Link></>}
        {links.mockup_id && <Link href={`/apercu/maquette/${links.mockup_id}`} className={btn.small}>Maquette</Link>}
      </div>
      {form}
      {links.videos && <Panel title="Vidéos de l'épisode"><VideosEditor key={row.updated_at} id={id} initial={links.videos} /></Panel>}
      {section === "episodes" && <p className="text-sm text-encre/70">À la publication, présentez la vidéo comme une mise en situation scénarisée, jamais comme un vrai témoignage ou un vrai résultat commercial.</p>}
    </div>
  );
}
