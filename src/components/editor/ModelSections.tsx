"use client";

import { useState } from "react";
import type { BlockItem, SiteBlock, SiteScene } from "@/lib/types";

const cls = "w-full rounded-lg border border-encre/15 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-cuivre";

const NAMES: Record<SiteBlock["type"], string> = {
  offer: "Prestations",
  feature: "Gros plan",
  plans: "Formules",
  steps: "Déroulé",
  planning: "Planning",
  facts: "Chiffres pratiques",
  faq: "Questions fréquentes",
  team: "Équipe",
  zone: "Secteur",
  gallery: "Galerie",
  booking: "Prise de contact",
};

/** Ce que chaque champ d'un élément veut dire selon la section. */
const ITEM_FIELDS: Partial<Record<SiteBlock["type"], { title: string; value?: string; text?: string; points?: string }>> = {
  feature: { title: "Point clé" },
  plans: { title: "Nom", value: "Prix", text: "Description", points: "Ce qui est compris (un par ligne)" },
  steps: { title: "Étape", text: "Explication" },
  planning: { title: "Jour", points: "Créneaux (un par ligne)" },
  facts: { value: "Chiffre", title: "Libellé" },
  faq: { title: "Question", text: "Réponse" },
  team: { title: "Nom", value: "Rôle", text: "Présentation" },
  zone: { title: "Commune" },
  gallery: { title: "Légende" },
};

/**
 * Sections d'un site issu d'un modèle : chaque section garde sa place et sa mise en page,
 * ses textes se modifient ici. Les prestations, horaires et photos ont leur propre rubrique.
 */
export function ModelSections({
  blocks,
  scene,
  immersive,
  onBlocks,
  onScene,
}: {
  blocks: SiteBlock[];
  scene: SiteScene | undefined;
  immersive: boolean;
  onBlocks: (b: SiteBlock[]) => void;
  onScene: (s: SiteScene) => void;
}) {
  const [open, setOpen] = useState<number | "scene" | null>(null);
  const set = (i: number, patch: Partial<SiteBlock>) => onBlocks(blocks.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const setItem = (i: number, k: number, patch: Partial<BlockItem>) => set(i, { items: (blocks[i].items ?? []).map((x, j) => (j === k ? { ...x, ...patch } : x)) });
  const move = (i: number, d: -1 | 1) => {
    const next = [...blocks];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onBlocks(next);
    setOpen(null);
  };
  const lines = (v: string) => v.split("\n").map((x) => x.trim()).filter(Boolean);

  return (
    <div className="space-y-2" data-model-sections>
      <p className="text-xs leading-relaxed text-encre/60">Les sections du modèle, dans l&apos;ordre du site. Ouvrez-en une pour changer ses textes ; les flèches changent l&apos;ordre.</p>
      {blocks.map((b, i) => {
        const fields = ITEM_FIELDS[b.type];
        const last = i === blocks.length - 1;
        return (
          <div key={`${b.type}-${i}`} className="rounded-xl border border-encre/10 bg-white">
            <div className="flex items-center gap-1 p-2 pl-3">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="min-w-0 flex-1 text-left">
                <span className="block text-[10px] font-bold tracking-wide text-encre/45 uppercase">{NAMES[b.type]}</span>
                <span className="block truncate text-sm font-semibold text-encre">{b.title || NAMES[b.type]}</span>
              </button>
              {/* La prise de contact reste la dernière section : c'est l'action du site. */}
              <button type="button" disabled={i === 0 || b.type === "booking"} onClick={() => move(i, -1)} className="rounded px-2 py-1 text-xs text-encre/50 hover:bg-ivoire-200 disabled:opacity-30" aria-label="Monter la section">↑</button>
              <button type="button" disabled={last || b.type === "booking" || blocks[i + 1]?.type === "booking"} onClick={() => move(i, 1)} className="rounded px-2 py-1 text-xs text-encre/50 hover:bg-ivoire-200 disabled:opacity-30" aria-label="Descendre la section">↓</button>
              {b.type !== "offer" && b.type !== "booking" && (
                <button type="button" onClick={() => { onBlocks(blocks.filter((_, j) => j !== i)); setOpen(null); }} className="rounded px-2 py-1 text-xs font-semibold text-alerte/70 hover:bg-alerte/10" aria-label={`Retirer la section ${NAMES[b.type]}`}>Retirer</button>
              )}
            </div>
            {open === i && (
              <div className="space-y-2 border-t border-encre/10 p-3">
                <input value={b.title ?? ""} onChange={(e) => set(i, { title: e.target.value })} placeholder="Titre de la section" className={`${cls} font-semibold`} aria-label="Titre de la section" />
                {b.kicker !== undefined && <input value={b.kicker} onChange={(e) => set(i, { kicker: e.target.value })} placeholder="Surtitre" className={cls} aria-label="Surtitre" />}
                {(b.text !== undefined || ["feature", "zone", "booking", "offer"].includes(b.type)) && (
                  <textarea rows={3} value={b.text ?? ""} onChange={(e) => set(i, { text: e.target.value })} placeholder={b.type === "offer" ? "Note sous la liste (facultatif)" : "Texte"} className={`${cls} leading-relaxed`} aria-label="Texte de la section" />
                )}
                {fields &&
                  (b.items ?? []).map((it, k) => (
                    <div key={k} className="space-y-1.5 rounded-lg bg-ivoire-100 p-2">
                      <div className="flex gap-1.5">
                        {fields.value && b.type === "facts" && <input value={it.value ?? ""} onChange={(e) => setItem(i, k, { value: e.target.value })} placeholder={fields.value} className={`${cls} w-28 shrink-0`} aria-label={fields.value} />}
                        <input value={it.title} onChange={(e) => setItem(i, k, { title: e.target.value })} placeholder={fields.title} className={cls} aria-label={fields.title} />
                        {fields.value && b.type !== "facts" && <input value={it.value ?? ""} onChange={(e) => setItem(i, k, { value: e.target.value })} placeholder={fields.value} className={`${cls} w-28 shrink-0`} aria-label={fields.value} />}
                        {b.type !== "gallery" && (
                          <button type="button" onClick={() => set(i, { items: (b.items ?? []).filter((_, j) => j !== k) })} className="shrink-0 rounded px-1.5 text-sm text-alerte/70 hover:bg-alerte/10" aria-label="Retirer cet élément">×</button>
                        )}
                      </div>
                      {fields.text && <textarea rows={2} value={it.text ?? ""} onChange={(e) => setItem(i, k, { text: e.target.value })} placeholder={fields.text} className={`${cls} leading-relaxed`} aria-label={fields.text} />}
                      {fields.points && <textarea rows={3} value={(it.points ?? []).join("\n")} onChange={(e) => setItem(i, k, { points: lines(e.target.value) })} placeholder={fields.points} className={`${cls} leading-relaxed`} aria-label={fields.points} />}
                    </div>
                  ))}
                {fields && b.type !== "gallery" && b.type !== "facts" && (b.items ?? []).length < 12 && (
                  <button type="button" onClick={() => set(i, { items: [...(b.items ?? []), { title: "" }] })} className="w-full rounded-lg border border-dashed border-encre/25 py-1.5 text-xs font-semibold text-encre/60 hover:border-cuivre hover:text-cuivre-800">+ Ajouter</button>
                )}
              </div>
            )}
          </div>
        );
      })}
      {immersive && scene && scene.chapters.length > 0 && (
        <div className="rounded-xl border border-encre/10 bg-white">
          <button type="button" onClick={() => setOpen(open === "scene" ? null : "scene")} aria-expanded={open === "scene"} className="block w-full p-2 pl-3 text-left">
            <span className="block text-[10px] font-bold tracking-wide text-encre/45 uppercase">Style Immersif</span>
            <span className="block text-sm font-semibold text-encre">Étapes de la visite</span>
          </button>
          {open === "scene" && (
            <div className="space-y-2 border-t border-encre/10 p-3">
              {scene.chapters.map((ch, k) => (
                <div key={k} className="space-y-1.5 rounded-lg bg-ivoire-100 p-2">
                  <input value={ch.title} onChange={(e) => onScene({ ...scene, chapters: scene.chapters.map((x, j) => (j === k ? { ...x, title: e.target.value } : x)) })} placeholder="Titre de l'étape" className={`${cls} font-semibold`} aria-label={`Titre de l'étape ${k + 1}`} />
                  <textarea rows={2} value={ch.text} onChange={(e) => onScene({ ...scene, chapters: scene.chapters.map((x, j) => (j === k ? { ...x, text: e.target.value } : x)) })} placeholder="Texte" className={`${cls} leading-relaxed`} aria-label={`Texte de l'étape ${k + 1}`} />
                </div>
              ))}
              {scene.chips && (
                <textarea rows={3} value={scene.chips.join("\n")} onChange={(e) => onScene({ ...scene, chips: lines(e.target.value).slice(0, 8) })} placeholder="Étiquettes autour du visuel (une par ligne)" className={`${cls} leading-relaxed`} aria-label="Étiquettes autour du visuel" />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
