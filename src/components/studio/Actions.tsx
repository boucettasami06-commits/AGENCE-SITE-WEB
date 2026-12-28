"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { createMockup } from "@/app/actions";
import { addSeed, duplicateRecord, removeRecord, renameCategory, saveVideos, setLibraryOpen, setStatus, syncMockup } from "@/app/studio-actions";
import { btn, input, label } from "@/components/ui/styles";
import { errorText } from "@/lib/errors";
import type { Table } from "@/lib/studio/types";

/** Lance une action, affiche l'erreur éventuelle, puis rafraîchit la page. */
function useAction() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, go] = useTransition();
  const run = (fn: () => Promise<string | void>) => go(async () => {
    setError(null);
    try { const to = await fn(); if (to) router.push(to); else router.refresh(); } catch (e) { setError(errorText(e)); }
  });
  return { run, busy, alert: error && <p role="alert" className="w-full text-sm text-alerte" data-erreur>{error}</p> };
}

/** Dupliquer, archiver ou publier, supprimer (avec confirmation dans la page). */
export function RecordActions({ table, id, status, base, name }: { table: Exclude<Table, "studio_mockups"> | "studio_mockups"; id: string; status?: string; base: string; name: string }) {
  const { run, busy, alert } = useAction();
  const [sure, setSure] = useState(false);
  const archivable = table === "studio_places" || table === "studio_scripts";
  const rest = table === "studio_places" ? "actif" : "brouillon";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {table === "studio_scripts" && (status === "publie" ? <button type="button" className={btn.small} disabled={busy} onClick={() => run(() => setStatus("studio_scripts", id, "preparation"))} data-depublier>Dépublier</button> : status !== "archive" && <button type="button" className={btn.small} disabled={busy} onClick={() => run(() => setStatus("studio_scripts", id, "publie"))} data-publier>Publier</button>)}
      {table !== "studio_mockups" && <button type="button" className={btn.small} disabled={busy} onClick={() => run(async () => `${base}/${(await duplicateRecord(table, id)).id}`)} data-dupliquer>Dupliquer</button>}
      {archivable && <button type="button" className={btn.small} disabled={busy} onClick={() => run(() => setStatus(table, id, status === "archive" ? rest : "archive"))}>{status === "archive" ? "Désarchiver" : "Archiver"}</button>}
      {sure ? (
        <span className="flex flex-wrap items-center gap-2 text-sm text-encre">Supprimer « {name} » définitivement ?
          <button type="button" className={`${btn.small} text-alerte`} disabled={busy} onClick={() => run(async () => { await removeRecord(table, id); return base; })} data-confirmer>Oui, supprimer</button>
          <button type="button" className={btn.small} onClick={() => setSure(false)}>Annuler</button>
        </span>
      ) : <button type="button" className={btn.small} onClick={() => setSure(true)} data-supprimer>Supprimer</button>}
      {alert}
    </div>
  );
}

export function SeedButton({ children }: { children: ReactNode }) {
  const { run, busy, alert } = useAction();
  return <div><button type="button" className={btn.copper} disabled={busy} onClick={() => run(async () => { await addSeed(); })} data-contenus-depart>{busy ? "Ajout en cours…" : children}</button>{alert}</div>;
}

export function LibrarySwitch({ open }: { open: boolean }) {
  const { run, busy, alert } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex gap-1 rounded-full bg-encre/10 p-1" role="group" aria-label="État de la bibliothèque">
        {([[false, "Bientôt disponible"], [true, "Ouverte"]] as const).map(([v, l]) => <button key={l} type="button" aria-pressed={open === v} disabled={busy} onClick={() => run(() => setLibraryOpen(v))} className={`rounded-full px-4 py-2 text-sm font-semibold ${open === v ? "bg-encre text-ivoire" : "text-encre/75"}`} data-bibliotheque={v ? "ouverte" : "bientot"}>{l}</button>)}
      </div>
      {alert}
    </div>
  );
}

export function CategoryRename({ categories }: { categories: string[] }) {
  const { run, busy, alert } = useAction();
  const [from, setFrom] = useState(categories[0] ?? "");
  const [to, setTo] = useState("");
  if (!categories.length) return null;
  return (
    <details className="rounded-2xl border border-encre/10 bg-white p-4">
      <summary className="cursor-pointer font-semibold text-encre">Organiser les catégories</summary>
      <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label><span className={label}>Catégorie</span><select className={input} value={from} onChange={(e) => setFrom(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label><span className={label}>Nouveau nom</span><input className={input} value={to} maxLength={80} onChange={(e) => setTo(e.target.value)} /></label>
        <button type="button" className={btn.ghost} disabled={busy || !to.trim()} onClick={() => run(async () => { await renameCategory(from, to); setTo(""); })}>Renommer</button>
      </div>
      <p className="mt-2 text-sm text-encre/60">Donner le nom d&apos;une catégorie existante les réunit.</p>
      {alert}
    </details>
  );
}

export function SyncButton({ id }: { id: string }) {
  const { run, busy, alert } = useAction();
  return <span className="inline-flex flex-wrap items-center gap-2"><button type="button" className={btn.small} disabled={busy} onClick={() => run(() => syncMockup(id))} data-synchroniser>{busy ? "Mise à jour…" : "Reprendre la fiche"}</button>{alert}</span>;
}

export interface ModelChoice { key: string; trade: string; variant: string; showcase: string | null; name: string; style: string; thumb: string | null; color: string }
/** Choix du modèle d'une maquette : les styles du métier, puis les modèles de la collection. */
export function MockupMaker({ placeId, trades, initial }: { placeId: string; trades: { id: string; name: string; choices: ModelChoice[] }[]; initial: string | null }) {
  const { run, busy, alert } = useAction();
  const [trade, setTrade] = useState(initial ?? "");
  const t = trades.find((x) => x.id === trade);
  return (
    <div className="space-y-4" data-creer-maquette>
      <label className="block max-w-sm"><span className={label}>Métier du modèle</span><select className={input} value={trade} onChange={(e) => setTrade(e.target.value)}><option value="">Choisir un métier</option>{trades.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      {!initial && <p className="text-sm text-encre/70">Aucun modèle n&apos;est dédié à ce métier pour l&apos;instant : choisissez le plus proche.</p>}
      {t && (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {t.choices.map((c) => (
            <li key={c.key}>
              <button type="button" disabled={busy} onClick={() => run(async () => `/app/admin/studio/maquettes/${(await createMockup(placeId, c.trade, c.variant, c.showcase)).id}`)} className="block w-full overflow-hidden rounded-xl border border-encre/15 text-left transition hover:border-encre/50 disabled:opacity-50" data-modele={c.key}>
                {c.thumb ? <img src={c.thumb} alt="" className="aspect-[4/3] w-full object-cover object-top" loading="lazy" /> : <span className="block aspect-[4/3]" style={{ background: c.color }} />}
                <span className="block p-3"><span className="block font-semibold text-encre">{c.name}</span><span className="block text-sm text-encre/60">{c.style}</span></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {busy && <p role="status" className="text-encre/75">Création de la maquette…</p>}
      {alert}
    </div>
  );
}

export function VideosEditor({ id, initial }: { id: string; initial: { label: string; url: string }[] }) {
  const { run, busy, alert } = useAction();
  const [list, setList] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const set = (l: typeof list) => { setList(l); setDirty(true); };
  return (
    <div className="space-y-3" data-videos>
      {list.map((v, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[12rem_1fr_auto]">
          <input aria-label="Nom de la vidéo" className={input} value={v.label} placeholder="Montage final" onChange={(e) => set(list.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
          <input aria-label="Lien de la vidéo" type="url" className={input} value={v.url} placeholder="https://" onChange={(e) => set(list.map((x, k) => (k === i ? { ...x, url: e.target.value } : x)))} />
          <button type="button" className={btn.small} onClick={() => set(list.filter((_, k) => k !== i))}>Retirer</button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn.small} onClick={() => set([...list, { label: "", url: "" }])}>Ajouter un lien</button>
        {dirty && <button type="button" className={btn.copper} disabled={busy} onClick={() => run(async () => { await saveVideos(id, list); setDirty(false); })}>Enregistrer les liens</button>}
      </div>
      {alert}
    </div>
  );
}
