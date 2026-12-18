"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, useTransition } from "react";
import { attachOwnPhotos, dropDesignedSite, publishDesignedSite } from "@/app/actions";
import { PhotoUploader } from "@/components/editor/PhotoUploader";
import { DesignedFrame } from "@/components/site/DesignedFrame";
import { btn, input } from "@/components/ui/styles";
import { QA_CRITERIA } from "@/lib/sites/ai";

interface Run {
  /** Document en cours d'écriture (aperçu en direct). */
  html: string;
  chars: number;
  busy: boolean;
  error: string | null;
  /** Étape en cours après l'écriture (contrôle qualité, correction). */
  phase: string | null;
}

const PHASE = /<!--DEVANTO:PHASE:([^>]*)-->/g;
/** Dernier document en cours d'écriture : après une correction, c'est la version corrigée qui s'affiche. */
function current(text: string) {
  let phase: string | null = null;
  let from = 0;
  for (const m of text.matchAll(PHASE)) {
    phase = m[1];
    from = (m.index ?? 0) + m[0].length;
  }
  const seg = text.slice(from);
  const at = seg.search(/<!doctype html|<html/i);
  return { phase, html: at >= 0 ? seg.slice(at) : "", before: text.slice(0, from) };
}

/** Lance une conception et suit l'écriture du site en direct. */
function useDesign(onDone: (siteId: string, html: string) => void) {
  const [run, setRun] = useState<Run>({ html: "", chars: 0, busy: false, error: null, phase: null });
  const last = useRef(0);
  const start = useCallback(
    async (body: { prospectId: string; format: number; instruction?: string }) => {
      setRun({ html: "", chars: 0, busy: true, error: null, phase: null });
      try {
        const res = await fetch("/api/design", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => null);
          throw new Error(j?.error ?? "La conception n'a pas pu démarrer.");
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let text = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          // L'aperçu est rafraîchi au plus toutes les deux secondes : chaque rafraîchissement relance la page.
          if (Date.now() - last.current > 2000) {
            last.current = Date.now();
            const cur = current(text);
            // Pendant le contrôle qualité, on garde à l'écran le site qui vient d'être écrit.
            const first = text.search(/<!doctype html|<html/i);
            setRun({ html: cur.html || (first >= 0 ? text.slice(first, text.search(PHASE) >= 0 ? text.search(PHASE) : undefined) : ""), chars: text.length, busy: true, error: null, phase: cur.phase });
          }
        }
        const state = /<!--DEVANTO:(OK|ERR):([^>]*)-->\s*$/.exec(text);
        if (!state || state[1] === "ERR") throw new Error(state?.[2] || "La conception a été interrompue.");
        const done = text.slice(0, state.index);
        // Le document final est le dernier écrit ; si la correction n'a rien donné, c'est le premier.
        const finalDoc = current(done).html;
        const first = done.search(/<!doctype html|<html/i);
        const cut = done.search(PHASE);
        const html = finalDoc || done.slice(Math.max(0, first), cut >= 0 ? cut : undefined);
        setRun({ html, chars: html.length, busy: false, error: null, phase: null });
        onDone(state[2], html);
      } catch (e) {
        setRun((r) => ({ ...r, busy: false, error: errorText(e, "La conception a été interrompue.") }));
      }
    },
    [onDone],
  );
  return { run, start };
}

function Writing({ run, name }: { run: Run; name: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
        <span className="size-2.5 animate-ping rounded-full bg-cuivre" />
        <p className="font-semibold text-encre">{run.phase ?? `Conception du site de ${name}…`}</p>
        <p className="text-sm text-encre/55 tabular-nums">{run.chars.toLocaleString("fr-FR")} caractères écrits · deux à cinq minutes, contrôle qualité compris</p>
      </div>
      <div className="min-h-0 flex-1 px-4 pb-4 sm:px-8 sm:pb-8">
        {run.html ? (
          <DesignedFrame html={run.html} title="Aperçu en cours" className="h-full rounded-2xl shadow-2xl" />
        ) : (
          <div className="grid h-full place-items-center rounded-2xl border border-dashed border-encre/20 bg-white/60 text-sm text-encre/55">L&apos;IA réfléchit à la direction artistique…</div>
        )}
      </div>
    </div>
  );
}

/** Choix d'un parti pris, puis conception du site de zéro par l'IA. */
export function AiBuilder({ prospectId, name, briefs, left }: { prospectId: string; name: string; briefs: { title: string; text: string }[]; left: number }) {
  const router = useRouter();
  const done = useCallback((siteId: string) => router.replace(`/app/sites/${siteId}`), [router]);
  const { run, start } = useDesign(done);

  if (run.busy) return <div className="flex h-[calc(100dvh-1px)] flex-col"><Writing run={run} name={name} /></div>;
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <Link href={`/app/prospects/${prospectId}`} className="text-sm font-semibold text-encre/60 hover:text-encre">← Retour à la fiche</Link>
      <p className="mt-4 text-sm font-semibold text-cuivre-800">Site conçu de zéro</p>
      <h1 className="mt-1 font-display text-3xl text-encre sm:text-4xl">Quatre directions pour {name}</h1>
      <p className="mt-2 max-w-2xl text-encre/60">
        Chaque direction donne un site entièrement dessiné pour ce commerce : structure, mise en page et animations inventées pour lui. Choisissez-en une, le site s&apos;écrit sous vos yeux.
      </p>
      <p className={`mt-3 text-sm font-semibold ${left ? "text-encre/70" : "text-alerte"}`} data-solde>
        {left ? `${left} conception${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""} ce mois-ci` : "Vous avez utilisé toutes vos conceptions de ce mois-ci : le compteur repart le 1er."}
      </p>
      {run.error && <p className="mt-4 rounded-xl border border-alerte/30 bg-white px-4 py-3 text-sm font-semibold text-alerte">{run.error}</p>}
      <ul className="mt-6 grid gap-4 lg:grid-cols-2" data-briefs>
        {briefs.map((b, i) => (
          <li key={i} className="flex flex-col rounded-3xl border border-encre/10 bg-white p-6 shadow-[0_1px_2px_rgb(20_33_61/0.06)]">
            <p className="text-xs font-semibold tracking-wide text-encre/50 uppercase">Direction {i + 1}</p>
            <h2 className="mt-1 font-display text-2xl text-encre">{b.title}</h2>
            <ul className="mt-3 grow space-y-1.5 text-sm leading-relaxed text-encre/70">
              {b.text.split("\n").map((line) => <li key={line}>{line}</li>)}
            </ul>
            <button onClick={() => start({ prospectId, format: i })} disabled={!left} className={`${btn.copper} mt-5 self-start`}>Concevoir ce site</button>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-encre/55">
        Besoin d&apos;un résultat immédiat ?{" "}
        <Link href={`/app/prospects/${prospectId}/demo?rapide=1`} className="font-semibold text-cuivre-800 underline underline-offset-2">Utiliser les formats instantanés</Link>{" · "}
        <Link href={`/app/modeles?prospect=${prospectId}`} className="font-semibold text-cuivre-800 underline underline-offset-2">Choisir un modèle dans la galerie</Link>
      </p>
    </div>
  );
}

/** Éditeur d'un site conçu par l'IA : aperçu, modification par consigne, publication. */
export function AiSiteEditor({
  siteId,
  prospectId,
  name,
  slug,
  html: initial,
  concept,
  ownPhotos,
  qa,
  left,
  publishedAt: wasPublished,
  dirty: wasDirty,
}: {
  /** Photos du commerce déjà ajoutées à ce site. */
  ownPhotos: string[];
  qa: { score: number | null; detail: Record<string, number>; notes: string[]; blocked: boolean; corrected: boolean } | null;
  /** Conceptions restantes ce mois-ci (une modification en consomme une). */
  left: number;
  siteId: string;
  prospectId: string;
  name: string;
  slug: string;
  html: string;
  concept: string;
  publishedAt: string | null;
  dirty: boolean;
}) {
  const router = useRouter();
  const [html, setHtml] = useState(initial);
  const [device, setDevice] = useState<"ordinateur" | "mobile">("ordinateur");
  const [instruction, setInstruction] = useState("");
  const [publishedAt, setPublishedAt] = useState(wasPublished);
  const [dirty, setDirty] = useState(wasDirty);
  const [copied, setCopied] = useState(false);
  const [own, setOwn] = useState(ownPhotos);
  const [fresh, setFresh] = useState(0);
  const [pending, startTransition] = useTransition();
  const done = useCallback(
    (_id: string, next: string) => {
      setHtml(next);
      setDirty(true);
      setInstruction("");
      router.refresh();
    },
    [router],
  );
  const { run, start } = useDesign(done);
  const link = typeof window === "undefined" ? `/s/${slug}` : `${window.location.origin}/s/${slug}`;

  const publish = () =>
    startTransition(async () => {
      const r = await publishDesignedSite(siteId);
      setPublishedAt(r.publishedAt);
      setDirty(false);
    });

  return (
    <div className="flex h-dvh flex-col lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto border-b border-encre/10 bg-white p-5 lg:w-[22rem] lg:border-r lg:border-b-0">
        <Link href={`/app/prospects/${prospectId}`} className="text-sm font-semibold text-encre/60 hover:text-encre">← {name}</Link>
        <div>
          <p className="text-xs font-semibold tracking-wide text-cuivre-800 uppercase">Site conçu de zéro</p>
          <h1 className="mt-1 font-display text-2xl text-encre">{name}</h1>
        </div>
        {qa && (
          <details className={`rounded-xl border p-3 text-sm ${qa.blocked ? "border-alerte/40 bg-alerte/5" : "border-encre/10"}`} data-qa open={qa.blocked}>
            <summary className="cursor-pointer font-semibold text-encre">
              Contrôle qualité : {qa.score === null ? "non noté" : `${qa.score}/100`}{qa.corrected ? " · corrigé" : ""}{qa.blocked ? " · défaut bloquant" : ""}
            </summary>
            {Object.keys(qa.detail).length > 0 && (
              <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs text-encre/70">
                {QA_CRITERIA.map(([k, label, max]) => <li key={k} className="flex justify-between gap-2"><span>{label}</span><span className="tabular-nums">{qa.detail[k] ?? "—"}/{max}</span></li>)}
              </ul>
            )}
            {qa.notes.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-encre/70">{qa.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
            <p className="mt-2 text-xs text-encre/50">Note attribuée par l&apos;IA à la lecture du code, pas d&apos;après des captures d&apos;écran ; les performances réelles ne sont pas mesurées.</p>
          </details>
        )}
        <button onClick={publish} disabled={pending || run.busy || Boolean(qa?.blocked) || (Boolean(publishedAt) && !dirty)} className={btn.copper}>
          {pending ? "Publication…" : publishedAt ? (dirty ? "Publier les modifications" : "Publié") : "Publier la démo"}
        </button>
        {publishedAt && (
          <div className="rounded-xl border border-encre/10 p-3 text-sm">
            <a href={`/s/${slug}`} target="_blank" rel="noreferrer" className="font-semibold break-all text-cuivre-800 underline underline-offset-2">{link}</a>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(link).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className={`${btn.small} mt-2`}
            >
              {copied ? "Lien copié" : "Copier le lien"}
            </button>
          </div>
        )}
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (instruction.trim()) start({ prospectId, format: 0, instruction: instruction.trim() });
          }}
        >
          <label htmlFor="consigne" className="text-xs font-semibold tracking-wide text-encre/60 uppercase">Demander une modification</label>
          <textarea
            id="consigne"
            rows={4}
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Exemples : « mets le téléphone plus en avant », « une ambiance plus sombre », « ajoute une section sur les mariages »."
            className={input}
          />
          <button disabled={run.busy || !instruction.trim() || !left} className={btn.primary}>Appliquer</button>
          <p className={`text-xs ${left ? "text-encre/55" : "font-semibold text-alerte"}`} data-solde>
            {left ? `${left} conception${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""} ce mois-ci (une modification en consomme une).` : "Quota du mois atteint : le compteur repart le 1er."}
          </p>
        </form>
        {run.error && <p className="rounded-xl border border-alerte/30 px-3 py-2 text-sm font-semibold text-alerte">{run.error}</p>}
        <div className="space-y-2" data-ai-photos>
          <p className="text-xs font-semibold tracking-wide text-encre/60 uppercase">Photos du commerce{own.length ? ` · ${own.length}` : ""}</p>
          <PhotoUploader
            siteId={siteId}
            count={own.length}
            compact
            onAdded={(urls) =>
              startTransition(async () => {
                setOwn(await attachOwnPhotos(siteId, urls));
                setFresh((n) => n + urls.length);
              })
            }
          />
          {own.length > 0 && (
            <div className="grid grid-cols-4 gap-1.5">
              {own.map((u) => <img key={u} src={u} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" />)}
            </div>
          )}
          {fresh > 0 && (
            <button
              disabled={run.busy || !left}
              onClick={() => {
                setFresh(0);
                start({ prospectId, format: 0, instruction: "De nouvelles photos du commerce viennent d'être ajoutées (elles sont en tête de la liste des images disponibles). Utilise-les en priorité à la place des photos d'illustration, et adapte la mise en page à ce qu'elles montrent." });
              }}
              className={`${btn.primary} w-full`}
            >
              Refaire le site avec ces photos
            </button>
          )}
        </div>
        <details className="rounded-xl border border-encre/10 p-3 text-sm text-encre/70">
          <summary className="cursor-pointer font-semibold text-encre">Direction de ce site</summary>
          <p className="mt-2 leading-relaxed whitespace-pre-line">{concept}</p>
        </details>
        <div className="mt-auto space-y-2 border-t border-encre/10 pt-4">
          <button
            disabled={run.busy || !left}
            onClick={() => confirm("Reconcevoir ce site de zéro ? Le site actuel sera remplacé.") && start({ prospectId, format: Math.floor(Math.random() * 4) })}
            className={`${btn.ghost} w-full`}
          >
            Reconcevoir de zéro
          </button>
          <button
            disabled={run.busy}
            onClick={() =>
              confirm("Revenir au site composé par Websolt ? Le site conçu par l'IA sera supprimé.") &&
              startTransition(async () => {
                await dropDesignedSite(siteId);
                router.refresh();
              })
            }
            className="w-full text-sm font-semibold text-encre/55 hover:text-encre"
          >
            Revenir à l&apos;éditeur classique
          </button>
        </div>
      </aside>
      <main className="flex min-h-0 flex-1 flex-col bg-encre/[0.04]">
        {run.busy ? (
          <Writing run={run} name={name} />
        ) : (
          <>
            <div className="flex items-center justify-center gap-1 py-3">
              {(["ordinateur", "mobile"] as const).map((d) => (
                <button key={d} aria-pressed={device === d} onClick={() => setDevice(d)} className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${device === d ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{d}</button>
              ))}
            </div>
            <div className="min-h-0 flex-1 px-3 pb-3 sm:px-6 sm:pb-6">
              <div className={`mx-auto h-full overflow-hidden rounded-2xl bg-white shadow-2xl ${device === "mobile" ? "max-w-[390px]" : ""}`}>
                <DesignedFrame key={html.length} html={html} title={name} className="h-full" />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
