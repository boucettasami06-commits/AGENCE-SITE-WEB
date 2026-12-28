import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, PageHead } from "@/components/app/CrmUi";
import { CategoryRename } from "@/components/studio/Actions";
import { btn, input } from "@/components/ui/styles";
import { studioAdmin } from "@/lib/studio/db";
import { mockupDrift, seconds } from "@/lib/studio/text";
import { EPISODE_STATUS, KINDS, labelOf, LEVELS, OUTCOMES, SCENE_STATUS, SCRIPT_STATUS, SITE_SITUATIONS } from "@/lib/studio/types";

export const metadata: Metadata = { title: "Studio de tournage", robots: { index: false } };
export const dynamic = "force-dynamic";

const B = "/app/admin/studio";
const HEAD: Record<string, { title: string; sub: string; add?: string }> = {
  etablissements: { title: "Établissements fictifs", sub: "Chaque fiche fait référence pour ses scripts, ses maquettes et ses épisodes.", add: "Nouvel établissement" },
  scripts: { title: "Scripts", sub: "Version complète pour l'équipe. Les abonnés ne reçoivent que les phrases du prospecteur.", add: "Nouveau script" },
  maquettes: { title: "Maquettes", sub: "Sites de démonstration privés. Pour en créer une, ouvrez la fiche de l'établissement." },
  tournages: { title: "Tournages", sub: "Appels et présentations à jouer, à tourner et à monter.", add: "Nouvelle scène" },
  episodes: { title: "Épisodes", sub: "La série TikTok, dans l'ordre du récit.", add: "Nouvel épisode" },
};
interface Item { id: string; title: string; sub: string; right: string; tags: string[]; warn?: string }
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default async function StudioList({ params, searchParams }: PageProps<"/app/admin/studio/[section]">) {
  const { section } = await params;
  const head = HEAD[section];
  const admin = await studioAdmin();
  if (!admin || !head) notFound();
  const q = await searchParams;
  const one = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const places = await admin.list("studio_places");
  const name = new Map(places.map((p) => [p.id, p.name]));
  let items: Item[] = [];
  let filters: { key: string; label: string; options: readonly (readonly [string, string])[] }[] = [];
  let categories: string[] = [];
  const day = (d: string | null) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "");
  if (section === "etablissements") {
    const scripts = await admin.list("studio_scripts");
    filters = [{ key: "statut", label: "Statut", options: [["actif", "Actifs"], ["archive", "Archivés"]] }];
    items = places.filter((p) => p.status === (one("statut") || "actif")).map((p) => ({ id: p.id, title: p.name, sub: [p.trade, p.city, [p.manager_first, p.manager_last].filter(Boolean).join(" ")].filter(Boolean).join(" · "), right: `${scripts.filter((s) => s.place_id === p.id).length} script(s)`, tags: [labelOf(SITE_SITUATIONS, p.site_situation), p.booking_tool].filter((t) => t && t !== "Aucun") }));
  }
  if (section === "scripts") {
    const all = (await admin.list("studio_scripts")).sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title));
    const uniq = (l: string[]) => [...new Set(l.filter(Boolean))].sort().map((x) => [x, x] as const);
    categories = uniq(all.map((s) => s.category)).map(([x]) => x);
    filters = [{ key: "statut", label: "Statut", options: SCRIPT_STATUS }, { key: "metier", label: "Métier", options: uniq(all.map((s) => s.trade)) }, { key: "categorie", label: "Catégorie", options: uniq(all.map((s) => s.category)) }, { key: "niveau", label: "Difficulté", options: LEVELS }, { key: "resultat", label: "Résultat", options: OUTCOMES }];
    items = all.filter((s) => (one("statut") ? s.status === one("statut") : s.status !== "archive") && (!one("metier") || s.trade === one("metier")) && (!one("categorie") || s.category === one("categorie")) && (!one("niveau") || s.level === one("niveau")) && (!one("resultat") || s.outcome === one("resultat")))
      .map((s) => ({ id: s.id, title: s.title, sub: [s.place_id && name.get(s.place_id), labelOf(KINDS, s.kind), s.main_objection].filter(Boolean).join(" · "), right: seconds(s.duration_sec), tags: [s.status === "publie" && s.publish_at && new Date(s.publish_at) > new Date() ? `Programmé le ${day(s.publish_at.slice(0, 10))}` : labelOf(SCRIPT_STATUS, s.status), labelOf(OUTCOMES, s.outcome), labelOf(LEVELS, s.level)] }));
  }
  if (section === "maquettes") {
    const byId = new Map(places.map((p) => [p.id, p]));
    items = (await admin.list("studio_mockups")).map((m) => { const p = byId.get(m.place_id); const d = p ? mockupDrift(p, m) : []; return { id: m.id, title: m.content.businessName, sub: m.label, right: day(m.updated_at.slice(0, 10)), tags: [], ...(d.length && { warn: `${d.map((x) => x.label.toLowerCase()).join(", ")} : différent de la fiche` }) }; });
  }
  if (section === "tournages") {
    filters = [{ key: "statut", label: "Statut", options: SCENE_STATUS }];
    items = (await admin.list("studio_scenes")).filter((s) => !one("statut") || s.status === one("statut")).sort((a, b) => (a.day ?? "9").localeCompare(b.day ?? "9")).map((s) => ({ id: s.id, title: s.title, sub: [s.place_id && name.get(s.place_id), s.caller && s.actor ? `${s.caller} et ${s.actor}` : s.caller || s.actor].filter(Boolean).join(" · "), right: day(s.day) || "Sans date", tags: [labelOf(SCENE_STATUS, s.status), labelOf(OUTCOMES, s.outcome), s.real_call ? "Appel réel" : ""].filter(Boolean) }));
  }
  if (section === "episodes") items = (await admin.list("studio_episodes")).sort((a, b) => a.number - b.number).map((e) => ({ id: e.id, title: `${e.number}. ${e.title}`, sub: e.summary, right: day(e.publish_day), tags: [labelOf(EPISODE_STATUS, e.status), (e.place_id && name.get(e.place_id)) || ""].filter(Boolean) }));
  const wanted = fold(one("q"));
  if (wanted) items = items.filter((i) => fold(`${i.title} ${i.sub} ${i.tags.join(" ")}`).includes(wanted));
  return (
    <div className="space-y-5" data-studio-liste={section}>
      <PageHead title={head.title} sub={head.sub}>{head.add && <Link href={`${B}/${section}/nouveau`} className={btn.copper} data-ajouter>{head.add}</Link>}</PageHead>
      <form className="flex flex-wrap items-end gap-3" role="search">
        <label className="min-w-48 flex-1"><span className="sr-only">Rechercher</span><input name="q" type="search" defaultValue={one("q")} placeholder="Rechercher" className={`${input} text-[16px]`} /></label>
        {filters.map((f) => <label key={f.key} className="min-w-36"><span className="sr-only">{f.label}</span><select name={f.key} defaultValue={one(f.key)} className={input}><option value="">{f.label}</option>{f.options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>)}
        <button className={btn.ghost}>Filtrer</button>
      </form>
      {section === "scripts" && <CategoryRename categories={categories} />}
      {items.length ? (
        <ul className="divide-y divide-encre/10 rounded-2xl border border-encre/10 bg-white">
          {items.map((i) => (
            <li key={i.id}>
              <Link href={`${B}/${section}/${i.id}`} className="block px-4 py-4 transition hover:bg-encre/5 sm:px-5" data-ligne>
                <span className="flex items-baseline justify-between gap-4"><span className="min-w-0 text-[17px] font-semibold text-encre">{i.title}</span><span className="shrink-0 text-sm text-encre/65 tabular-nums">{i.right}</span></span>
                {i.sub && <span className="mt-0.5 line-clamp-2 block text-encre/70">{i.sub}</span>}
                {i.tags.length > 0 && <span className="mt-2 flex flex-wrap gap-1.5">{i.tags.map((t) => <span key={t} className="rounded-full bg-encre/10 px-2.5 py-0.5 text-sm text-encre/85">{t}</span>)}</span>}
                {i.warn && <span className="mt-2 block text-sm text-[#ffd489]">{i.warn}</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : <Empty>{one("q") || filters.some((f) => one(f.key)) ? "Rien ne correspond à ces filtres." : "Rien ici pour l'instant."}</Empty>}
    </div>
  );
}
