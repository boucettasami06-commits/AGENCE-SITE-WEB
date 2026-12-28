"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { blocks, fill, type Vars } from "@/lib/studio/text";

const SIZES = ["text-2xl", "text-3xl", "text-4xl", "text-5xl"] as const;
const KEY = "websolt-prenom-prospecteur";
const read = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
const none = () => () => undefined;

/** Lecture sur téléphone : les phrases du prospecteur, une par une ou à la suite. Rien d'autre n'est envoyé à cette page. */
export function Prompter({ title, lines: spoken, vars, caller, back }: { title: string; lines: string[]; vars: Partial<Vars>; caller: string; back: string }) {
  const lines = useMemo(() => blocks(spoken), [spoken]);
  const saved = useSyncExternalStore(none, read, () => "");
  const [typed, setTyped] = useState<string | null>(null);
  const name = typed ?? (saved || caller);
  const [at, setAt] = useState(0);
  const [mode, setMode] = useState<"une" | "tout">("une");
  const [size, setSize] = useState(1);
  const [note, setNote] = useState("");
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const texts = lines.map((l) => fill(l, { ...vars, prospecteur: name }));
  const last = lines.length - 1;
  const go = useCallback((n: number) => setAt((x) => Math.min(last, Math.max(0, x + n))), [last]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
    };
    const fs = () => setFull(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", fs);
    return () => { window.removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", fs); };
  }, [go]);
  useEffect(() => { if (mode === "tout") items.current[at]?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [at, mode]);
  const screen = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    // Sur iPhone, Safari ne propose pas le plein écran aux pages : la lecture occupe déjà tout l'écran.
    if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => setNote("Plein écran refusé par le navigateur"));
    else setNote("Ce navigateur n'a pas de plein écran");
  };
  const copy = () => navigator.clipboard.writeText(texts.join("\n\n")).then(() => setNote("Texte copié"), () => setNote("Copie refusée par le navigateur"));
  const small = "rounded-full px-3.5 py-2 text-sm font-semibold text-white ring-1 ring-white/30 disabled:opacity-40";
  const big = "min-h-16 flex-1 rounded-2xl text-lg font-semibold disabled:opacity-40";

  return (
    <div ref={box} className="fixed inset-0 z-[120] flex flex-col bg-[#060914] text-white" data-lecture={mode}>
      <header className="flex items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <Link href={back} className={small} aria-label="Quitter la lecture">Fermer</Link>
        <p className="min-w-0 flex-1 truncate text-sm text-white/75">{title}</p>
        <p className="shrink-0 text-sm font-semibold tabular-nums" data-position>{at + 1} / {lines.length}</p>
      </header>
      <div className="mx-4 h-1.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={1} aria-valuemax={lines.length} aria-valuenow={at + 1} aria-label="Progression"><div className="h-full rounded-full bg-[#5b93ff] transition-[width] duration-300" style={{ width: `${(100 * (at + 1)) / lines.length}%` }} /></div>
      {mode === "une" ? (
        <main className="flex flex-1 flex-col justify-center overflow-y-auto px-6 py-6">
          <p className={`mx-auto w-full max-w-3xl leading-snug font-semibold text-balance ${SIZES[size]}`} aria-live="polite" data-phrase>{texts[at]}</p>
          {at < last && <p className="mx-auto mt-10 w-full max-w-3xl text-lg text-white/65" data-suivante-apercu>Ensuite : {texts[at + 1]}</p>}
        </main>
      ) : (
        <ol className="flex-1 space-y-8 overflow-y-auto px-6 py-10">
          {texts.map((t, i) => <li key={i} ref={(el) => { items.current[i] = el; }}><button type="button" onClick={() => setAt(i)} aria-current={i === at ? "step" : undefined} className={`mx-auto block w-full max-w-3xl text-left leading-snug font-semibold transition-colors ${SIZES[size]} ${i === at ? "text-white" : "text-white/55"}`}>{t}</button></li>)}
        </ol>
      )}
      <footer className="space-y-3 border-t border-white/15 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-3">
          <button type="button" className={`${big} bg-white/10`} disabled={at === 0} onClick={() => go(-1)} data-precedente>Précédente</button>
          <button type="button" className={`${big} bg-[#3d7bf0]`} disabled={at === last} onClick={() => go(1)} data-suivante>Suivante</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={small} onClick={() => setMode(mode === "une" ? "tout" : "une")} data-mode>{mode === "une" ? "Tout le texte" : "Phrase par phrase"}</button>
          <button type="button" className={small} onClick={() => setSize(Math.max(0, size - 1))} disabled={size === 0} aria-label="Réduire le texte">A−</button>
          <button type="button" className={small} onClick={() => setSize(Math.min(3, size + 1))} disabled={size === 3} aria-label="Agrandir le texte">A+</button>
          <button type="button" className={small} onClick={copy}>Copier</button>
          <button type="button" className={small} onClick={screen}>{full ? "Quitter le plein écran" : "Plein écran"}</button>
          <label className="flex items-center gap-2 text-sm text-white/75">Votre prénom<input value={name} maxLength={40} onChange={(e) => { setTyped(e.target.value); try { localStorage.setItem(KEY, e.target.value); } catch { /* lecture privée */ } }} className="w-28 rounded-lg bg-white/10 px-2.5 py-1.5 text-[16px] text-white" /></label>
          {note && <span role="status" className="text-sm text-white/75">{note}</span>}
        </div>
      </footer>
    </div>
  );
}
