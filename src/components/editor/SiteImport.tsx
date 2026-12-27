"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ImportLine } from "@/app/api/sites/import/route";
import { btn, input, label as labelCls } from "@/components/ui/styles";
import {
  applyImport,
  buildPlan,
  draftOf,
  hoursSummary,
  importStats,
  KIND_LABEL,
  withAdapted,
  type AdaptedTexts,
  type Baseline,
  type Choice,
  type ImportDraft,
  type PlanSection,
  type SectionKey,
  type SiteImport as Imported,
} from "@/lib/sites/import-plan";
import type { SiteContent } from "@/lib/types";

const MAX_PHOTOS = 12;
const CHOICE_LABEL: Record<Exclude<Choice, "ignorer">, string> = { remplacer: "Remplacer", fusionner: "Fusionner", conserver: "Conserver l'existant" };
const CHOICE_HELP: Record<Choice, string> = {
  remplacer: "Le contenu importé prend la place de celui du modèle.",
  fusionner: "Le contenu importé complète celui du modèle, sans rien retirer.",
  conserver: "Le contenu actuel du modèle est gardé tel quel.",
  ignorer: "Cette section n'est pas importée.",
};

type Progress = { label: string; done: number; total: number };
type Stage =
  | { name: "idle" }
  | { name: "running"; progress: Progress }
  | { name: "review" }
  | { name: "applying" }
  | { name: "done"; applied: string[]; photosFailed: number };

/**
 * Import du contenu d'un site existant dans le site en cours d'édition : on colle son adresse, Websolt lit ses pages
 * (accueil, présentation, prestations, tarifs, galerie, contact…), puis propose section par section ce qui a été relevé.
 * Rien n'est modifié avant « Importer dans mon modèle » : l'aperçu à droite montre le résultat pendant la relecture,
 * et un contenu saisi à la main n'est jamais remplacé sans que l'utilisateur le choisisse.
 */
export function SiteImport({
  siteId,
  content,
  baseline,
  library,
  defaultUrl,
  startOpen,
  aiEnabled,
  onPreview,
  onApply,
  onShowPreview,
}: {
  siteId: string;
  content: SiteContent;
  baseline: Baseline | null;
  /** Photos de complément du modèle (pour combler la galerie). */
  library: string[];
  defaultUrl: string;
  startOpen: boolean;
  aiEnabled: boolean;
  /** Contenu à montrer dans l'aperçu pendant la relecture (null : l'aperçu normal). */
  onPreview: (c: SiteContent | null) => void;
  /** Applique le contenu validé (l'éditeur l'enregistre comme toute autre modification). */
  onApply: (c: SiteContent) => void;
  /** Sur téléphone : passe sur l'onglet « Aperçu ». */
  onShowPreview: () => void;
}) {
  const [open, setOpen] = useState(startOpen);
  const [url, setUrl] = useState(defaultUrl);
  const [mode, setMode] = useState<"original" | "ia">("original");
  const [stage, setStage] = useState<Stage>({ name: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [imp, setImp] = useState<Imported | null>(null);
  const [adapted, setAdapted] = useState<AdaptedTexts | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [texts, setTexts] = useState<"original" | "ia">("original");
  const [draft, setDraft] = useState<ImportDraft | null>(null);
  const [choices, setChoices] = useState<Partial<Record<SectionKey, Choice>>>({});
  const [editing, setEditing] = useState(false);
  const before = useRef<SiteContent | null>(null);
  const abort = useRef<AbortController | null>(null);

  const plan = useMemo<PlanSection[]>(() => (imp && draft ? buildPlan(imp, draft, content, baseline) : []), [imp, draft, content, baseline]);
  const stats = useMemo(() => (imp ? importStats(imp, plan) : null), [imp, plan]);
  const reviewing = stage.name === "review" || stage.name === "applying";
  const choiceOf = (s: PlanSection): Choice => choices[s.key] ?? s.choice;
  const effective = useMemo(() => Object.fromEntries(plan.map((s) => [s.key, choices[s.key] ?? s.choice])) as Partial<Record<SectionKey, Choice>>, [plan, choices]);
  const active = plan.filter((s) => !s.noSlot && s.found && (effective[s.key] === "remplacer" || effective[s.key] === "fusionner"));

  // Aperçu pendant la relecture : le site tel qu'il serait après l'import, sans rien enregistrer.
  useEffect(() => {
    onPreview(reviewing && draft ? applyImport(content, draft, effective, { library, maxOwn: MAX_PHOTOS }) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewing, draft, effective, content]);
  useEffect(() => () => abort.current?.abort(), []);

  const reset = () => {
    setImp(null);
    setDraft(null);
    setAdapted(null);
    setAiNote(null);
    setChoices({});
    setEditing(false);
    setTexts("original");
  };

  const analyse = async (fresh = false) => {
    const address = url.trim();
    if (!address) {
      setError("Indiquez l'adresse du site, par exemple www.exemple.fr.");
      return;
    }
    setError(null);
    reset();
    before.current = null;
    setStage({ name: "running", progress: { label: "Connexion au site…", done: 0, total: 0 } });
    abort.current = new AbortController();
    try {
      const res = await fetch("/api/sites/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, url: address, mode, fresh }), signal: abort.current.signal });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error ?? "L'analyse n'a pas pu démarrer. Réessayez.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      const handle = (line: ImportLine) => {
        if (line.type === "progress") {
          setStage((s) => {
            const p = s.name === "running" ? s.progress : { label: "", done: 0, total: 0 };
            if (line.step === "connexion") return { name: "running", progress: { ...p, label: "Connexion au site…" } };
            if (line.step === "pages") return { name: "running", progress: { label: `Lecture des pages (1 sur ${line.total})…`, done: 0, total: line.total } };
            if (line.step === "page") return { name: "running", progress: { label: `Lecture des pages (${line.done} sur ${line.total})…`, done: line.done, total: line.total } };
            if (line.step === "tri") return { name: "running", progress: { ...p, done: p.total, label: "Tri des textes, des tarifs et des photos…" } };
            return { name: "running", progress: { ...p, done: p.total, label: "Adaptation des textes par l'IA…" } };
          });
        } else if (line.type === "error") {
          finished = true;
          setError(line.message);
          setStage({ name: "idle" });
        } else {
          finished = true;
          const d = draftOf(line.import, Math.min(8, MAX_PHOTOS));
          setImp(line.import);
          setAdapted(line.adapted);
          setAiNote(line.aiNote);
          setTexts(line.adapted ? "ia" : "original");
          setDraft(withAdapted(d, line.adapted));
          setStage({ name: "review" });
        }
      };
      for (;;) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const l of lines) if (l.trim()) handle(JSON.parse(l) as ImportLine);
        if (done) break;
      }
      if (buffer.trim()) handle(JSON.parse(buffer) as ImportLine);
      if (!finished) throw new Error("L'analyse s'est interrompue. Réessayez.");
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError((e as Error).message || "L'analyse n'a pas abouti. Réessayez.");
      setStage({ name: "idle" });
    }
  };

  const cancel = () => {
    abort.current?.abort();
    reset();
    setStage({ name: "idle" });
  };

  const switchTexts = (to: "original" | "ia") => {
    if (!imp || !draft || to === texts) return;
    const base = draftOf(imp, MAX_PHOTOS);
    // Seuls les textes changent : les choix déjà faits (photos, prestations retirées…) sont gardés.
    const source = to === "ia" ? withAdapted(base, adapted) : base;
    const descriptions = new Map(source.services.map((s) => [s.name, s.description]));
    const answers = new Map(source.faq.map((f) => [f.question, f.answer]));
    setDraft({ ...draft, title: source.title, tagline: source.tagline, intro: source.intro, services: draft.services.map((s) => ({ ...s, description: descriptions.get(s.name) ?? s.description })), faq: draft.faq.map((f) => ({ ...f, answer: answers.get(f.question) ?? f.answer })) });
    setTexts(to);
  };

  const apply = async () => {
    if (!draft || !imp) return;
    setError(null);
    setStage({ name: "applying" });
    let final = draft;
    let photosFailed = 0;
    try {
      const photos = effective.photos === "remplacer" || effective.photos === "fusionner" ? draft.photos.slice(0, MAX_PHOTOS) : [];
      if (photos.length) {
        // Les photos sont copiées dans l'espace Websolt : le nouveau site ne dépend plus de l'ancien.
        const res = await fetch("/api/sites/import/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, urls: photos }) });
        const j = (await res.json().catch(() => null)) as { photos?: { from: string; url: string }[]; failed?: number; error?: string } | null;
        if (!res.ok || !j?.photos) throw new Error(j?.error ?? "Les photos n'ont pas pu être copiées. Réessayez, ou ignorez la section « Photos ».");
        const stored = new Map(j.photos.map((p) => [p.from, p.url]));
        photosFailed = photos.length - stored.size;
        final = { ...draft, photos: photos.map((u) => stored.get(u)).filter((u): u is string => Boolean(u)) };
      }
      before.current = content;
      onPreview(null);
      onApply(applyImport(content, final, effective, { library, maxOwn: MAX_PHOTOS }));
      setStage({ name: "done", applied: active.filter((s) => s.key !== "photos" || final.photos.length > 0).map((s) => s.label), photosFailed });
      reset();
    } catch (e) {
      setError((e as Error).message);
      setStage({ name: "review" });
    }
  };

  const undo = () => {
    if (before.current) onApply(before.current);
    before.current = null;
    setStage({ name: "idle" });
  };

  const setChoice = (k: SectionKey, v: Choice) => setChoices((c) => ({ ...c, [k]: v }));
  const patch = (p: Partial<ImportDraft>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const small = `${input} !py-1.5 text-sm`;

  /** Ce qui a été relevé pour une section : en lecture, ou en champs modifiables. */
  const found = (s: PlanSection) => {
    if (!draft || !imp) return null;
    const line = (k: string, v: string) => v && <p key={k}><span className="text-encre/50">{k} : </span>{v}</p>;
    const field = (k: keyof ImportDraft, text: string, rows?: number) => (
      <label key={k} className="block">
        <span className={labelCls}>{text}</span>
        {rows ? <textarea rows={rows} className={`${small} leading-relaxed`} value={draft[k] as string} onChange={(e) => patch({ [k]: e.target.value })} data-import-champ={k} /> : <input className={small} value={draft[k] as string} onChange={(e) => patch({ [k]: e.target.value })} data-import-champ={k} />}
      </label>
    );
    switch (s.key) {
      case "identite":
        return editing ? field("name", "Nom du commerce") : line("Sur le site", draft.name);
      case "accroche":
        return editing ? (
          <>{field("title", "Titre principal")}{content.model && field("tagline", "Sous-titre")}{field("intro", "Présentation", 6)}{field("cta", "Texte du bouton")}</>
        ) : (
          <>{line("Titre", draft.title)}{content.model && line("Sous-titre", draft.tagline)}{draft.intro && <p className="whitespace-pre-line"><span className="text-encre/50">Présentation : </span>{draft.intro.length > 420 ? `${draft.intro.slice(0, 420)}…` : draft.intro}</p>}{line("Bouton", draft.cta)}</>
        );
      case "prestations":
        return (
          <ul className="grid gap-1.5" data-import-prestations>
            {draft.services.map((v, i) => (
              <li key={i} className={editing ? "grid gap-1.5 rounded-lg border border-encre/10 p-2" : "flex flex-wrap items-baseline gap-x-2"}>
                {editing ? (
                  <>
                    <div className="grid grid-cols-[1fr_6.5rem_auto] gap-1.5">
                      <input aria-label="Nom de la prestation" className={small} value={v.name} onChange={(e) => patch({ services: draft.services.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                      <input aria-label="Prix" className={small} value={v.price} onChange={(e) => patch({ services: draft.services.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)) })} />
                      <button type="button" aria-label={`Retirer ${v.name}`} onClick={() => patch({ services: draft.services.filter((_, j) => j !== i) })} className="rounded-lg px-2 text-encre/50 hover:bg-alerte/10 hover:text-alerte">×</button>
                    </div>
                    <input aria-label="Description" placeholder="Description (facultative)" className={small} value={v.description} onChange={(e) => patch({ services: draft.services.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} />
                  </>
                ) : (
                  <>
                    <span className="font-medium text-encre">{v.name}</span>
                    {v.price && <span className="tabular-nums text-cuivre-800">{v.price}</span>}
                    {v.group && <span className="text-xs text-encre/45">{v.group}</span>}
                    {v.description && <span className="basis-full text-xs text-encre/60">{v.description}</span>}
                  </>
                )}
              </li>
            ))}
          </ul>
        );
      case "horaires":
        return draft.hours ? (
          <>
            <p>{hoursSummary(draft.hours)}</p>
            {imp.hoursGuessed.length > 0 && <p className="text-xs text-cuivre-800">Jour{imp.hoursGuessed.length > 1 ? "s" : ""} absent{imp.hoursGuessed.length > 1 ? "s" : ""} du site, noté{imp.hoursGuessed.length > 1 ? "s" : ""} « fermé » : {imp.hoursGuessed.join(", ")}. À vérifier.</p>}
          </>
        ) : null;
      case "coordonnees":
        return editing ? (
          <>{field("phone", "Téléphone")}{field("email", "E-mail")}{field("address", "Adresse")}<div className="grid grid-cols-[7rem_1fr] gap-2">{field("postalCode", "Code postal")}{field("city", "Ville")}</div></>
        ) : (
          <>{line("Téléphone", draft.phone)}{line("E-mail", draft.email)}{line("Adresse", [draft.address, [draft.postalCode, draft.city].filter(Boolean).join(" ")].filter(Boolean).join(", "))}</>
        );
      case "photos":
        return (
          <>
            <p className="text-xs text-encre/60">{draft.photos.length} photo{draft.photos.length > 1 ? "s" : ""} retenue{draft.photos.length > 1 ? "s" : ""} sur {imp.images.length} détectée{imp.images.length > 1 ? "s" : ""} ({MAX_PHOTOS} au plus). Touchez une photo pour la retenir ou la retirer ; la première retenue devient la photo principale.</p>
            <ul className="grid grid-cols-4 gap-1.5" data-import-photos>
              {imp.images.map((img) => {
                const at = draft.photos.indexOf(img.src);
                const on = at >= 0;
                return (
                  <li key={img.src}>
                    <button
                      type="button"
                      aria-pressed={on}
                      title={img.alt || KIND_LABEL[img.page]}
                      disabled={!on && draft.photos.length >= MAX_PHOTOS}
                      onClick={() => patch({ photos: on ? draft.photos.filter((u) => u !== img.src) : [...draft.photos, img.src] })}
                      className={`relative block aspect-square w-full overflow-hidden rounded-lg bg-ivoire-300 ring-2 transition disabled:opacity-40 ${on ? "ring-cuivre" : "opacity-60 ring-transparent"}`}
                    >
                      <img src={img.src} alt={img.alt} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                      {on && <span className="absolute top-1 left-1 grid h-5 min-w-5 place-items-center rounded-full bg-cuivre px-1 text-[10px] font-bold text-white">{at + 1}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        );
      case "faq":
        return (
          <ul className="grid gap-2">
            {draft.faq.map((f, i) => (
              <li key={i}>
                {editing ? (
                  <div className="grid gap-1.5 rounded-lg border border-encre/10 p-2">
                    <div className="grid grid-cols-[1fr_auto] gap-1.5">
                      <input aria-label="Question" className={small} value={f.question} onChange={(e) => patch({ faq: draft.faq.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)) })} />
                      <button type="button" aria-label="Retirer cette question" onClick={() => patch({ faq: draft.faq.filter((_, j) => j !== i) })} className="rounded-lg px-2 text-encre/50 hover:bg-alerte/10 hover:text-alerte">×</button>
                    </div>
                    <textarea aria-label="Réponse" rows={2} className={small} value={f.answer} onChange={(e) => patch({ faq: draft.faq.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)) })} />
                  </div>
                ) : (
                  <><p className="font-medium text-encre">{f.question}</p><p className="text-xs text-encre/60">{f.answer}</p></>
                )}
              </li>
            ))}
          </ul>
        );
      case "equipe":
        return <ul className="grid gap-1">{draft.team.map((t, i) => <li key={i}><span className="font-medium text-encre">{t.name}</span>{t.role && <span className="text-encre/60"> · {t.role}</span>}</li>)}</ul>;
      case "couleur":
        return (
          <div className="flex flex-wrap items-center gap-2">
            {imp.colors.map((c) => (
              <button key={c} type="button" aria-pressed={draft.color === c} aria-label={`Couleur ${c}`} onClick={() => patch({ color: c })} className={`h-8 w-8 rounded-full ring-2 ring-offset-2 ${draft.color === c ? "ring-encre" : "ring-transparent"}`} style={{ backgroundColor: c }} />
            ))}
            <span className="text-xs text-encre/60">{draft.color}</span>
          </div>
        );
    }
  };

  const extras = imp && [
    imp.logo && "son logo",
    imp.socials.length > 0 && `ses réseaux (${imp.socials.map((s) => s.label).join(", ")})`,
    imp.owner && `son responsable (${imp.owner})`,
    imp.sector && `son secteur (${imp.sector})`,
    imp.practical.length > 0 && `${imp.practical.length} information${imp.practical.length > 1 ? "s" : ""} pratique${imp.practical.length > 1 ? "s" : ""}`,
  ].filter((x): x is string => Boolean(x));

  return (
    <section className="border-b border-encre/10" id="section-import" data-import={stage.name}>
      <h2>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold text-encre hover:bg-ivoire-200/50">
          <span>Importer le contenu d&apos;un site existant</span>
          <span className={`text-encre/40 transition ${open ? "rotate-180" : ""}`}>⌄</span>
        </button>
      </h2>
      {open && (
        <div className="space-y-4 px-5 pb-6">
          {!reviewing && stage.name !== "running" && (
            <>
              <p className="text-sm text-encre/70">Collez l&apos;adresse de votre site actuel. Websolt récupérera automatiquement vos textes, informations et contenus pour préparer votre nouveau site.</p>
              <form className="grid gap-3" noValidate onSubmit={(e) => { e.preventDefault(); void analyse(); }}>
                <label className="block">
                  <span className={labelCls}>URL du site internet</span>
                  <input className={input} type="text" inputMode="url" enterKeyHint="go" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="https://www.exemple-entreprise.fr" value={url} onChange={(e) => setUrl(e.target.value)} data-import-url />
                </label>
                <fieldset className="grid gap-1.5 text-sm">
                  <legend className={labelCls}>Textes</legend>
                  <label className="flex items-start gap-2"><input type="radio" name="import-mode" className="mt-1" checked={mode === "original"} onChange={() => setMode("original")} /><span><span className="font-medium text-encre">Importer les textes d&apos;origine</span><span className="block text-xs text-encre/60">Repris tels qu&apos;ils sont écrits sur le site, sans modification.</span></span></label>
                  <label className={`flex items-start gap-2 ${aiEnabled ? "" : "opacity-60"}`}><input type="radio" name="import-mode" className="mt-1" disabled={!aiEnabled} checked={mode === "ia"} onChange={() => setMode("ia")} data-import-ia /><span><span className="font-medium text-encre">Adapter et améliorer avec l&apos;IA</span><span className="block text-xs text-encre/60">{aiEnabled ? "Mêmes informations, textes resserrés et corrigés pour les sections du modèle. Aucun fait n'est ajouté." : "Indisponible pour le moment : la rédaction par IA n'est pas activée sur Websolt."}</span></span></label>
                </fieldset>
                <button type="submit" className={`${btn.copper} justify-self-start`} data-import-analyser>Analyser et importer</button>
              </form>
              <p className="text-xs text-encre/50">N&apos;importez que le contenu d&apos;un site dont vous, ou votre client, détenez les droits. Seules les pages publiques sont lues ; rien n&apos;est modifié avant votre validation.</p>
            </>
          )}

          {stage.name === "running" && (
            <div className="rounded-xl bg-encre p-4 text-ivoire" role="status" aria-live="polite" data-import-progression>
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-ivoire/25 border-t-cuivre" />
                <p className="text-sm font-semibold">{stage.progress.label}</p>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ivoire/15" role="progressbar" aria-valuemin={0} aria-valuemax={Math.max(1, stage.progress.total)} aria-valuenow={stage.progress.done}>
                <div className={`h-full rounded-full bg-cuivre transition-all duration-500 ${stage.progress.total ? "" : "animate-pulse"}`} style={{ width: stage.progress.total ? `${Math.max(8, (stage.progress.done / stage.progress.total) * 100)}%` : "18%" }} />
              </div>
              <p className="mt-2 text-xs text-ivoire/60">Accueil, présentation, prestations, tarifs, galerie, contact : huit pages au plus.</p>
              <button type="button" onClick={cancel} className="mt-3 text-xs font-semibold text-ivoire/70 underline underline-offset-4">Annuler</button>
            </div>
          )}

          {error && <p className="rounded-xl bg-alerte/10 px-3 py-2.5 text-sm font-medium text-alerte" role="alert" data-import-erreur>{error}</p>}

          {stage.name === "done" && (
            <div className="rounded-xl bg-sauge-100 p-3 text-sm text-sauge" role="status" data-import-termine>
              <p className="font-semibold">{stage.applied.length ? `Import terminé : ${stage.applied.join(", ")}.` : "Aucune section n'a été importée."}</p>
              {stage.photosFailed > 0 && <p className="mt-1 text-xs">{stage.photosFailed} photo{stage.photosFailed > 1 ? "s" : ""} n&apos;{stage.photosFailed > 1 ? "ont" : "a"} pas pu être copiée{stage.photosFailed > 1 ? "s" : ""} (fichier illisible ou trop lourd).</p>}
              <p className="mt-1 text-xs">Tout reste modifiable dans les sections ci-dessous.</p>
              {before.current && <button type="button" onClick={undo} className="mt-2 text-xs font-semibold underline underline-offset-4" data-import-annuler>Annuler l&apos;import</button>}
            </div>
          )}

          {reviewing && imp && draft && stats && (
            <div className="space-y-4 pb-24 lg:pb-0" data-import-recap>
              <div>
                <p className="text-sm font-semibold text-encre">Contenus récupérés sur {new URL(imp.url).hostname.replace(/^www\./, "")}</p>
                <p className="text-xs text-encre/55">Rien n&apos;est encore modifié : vérifiez, puis validez.{imp.cached && <> Analyse de moins de 24 heures, reprise de la mémoire. <button type="button" className="font-semibold underline underline-offset-4" onClick={() => void analyse(true)} data-import-relancer>Relancer l&apos;analyse</button></>}</p>
              </div>
              <dl className="grid grid-cols-4 gap-2 text-center">
                {[["Pages analysées", stats.pages, "pages"], ["Textes importés", stats.texts, "textes"], ["Images détectées", stats.images, "images"], ["Sections remplies", stats.filled.length, "sections"]].map(([l, v, k]) => (
                  <div key={k} className="rounded-xl bg-white px-1 py-2 ring-1 ring-encre/10"><dd className="text-lg font-semibold text-encre tabular-nums" data-import-chiffre={k}>{v}</dd><dt className="text-[10px] leading-tight text-encre/55">{l}</dt></div>
                ))}
              </dl>
              <p className="flex flex-wrap gap-1.5 text-xs">
                {imp.pages.map((p) => <a key={p.url} href={p.url} target="_blank" rel="noreferrer" title={p.url} className="rounded-full bg-encre/5 px-2 py-0.5 text-encre/70 hover:bg-encre/10">{KIND_LABEL[p.kind]}</a>)}
              </p>
              {imp.problems.length > 0 && <ul className="grid gap-1 rounded-xl bg-cuivre-100 px-3 py-2.5 text-xs text-cuivre-800" data-import-problemes>{imp.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
              {aiNote && <p className="rounded-xl bg-cuivre-100 px-3 py-2.5 text-xs text-cuivre-800" data-import-note-ia>{aiNote}</p>}
              {stats.missing.length > 0 && <p className="text-xs text-encre/60" data-import-manquant><span className="font-semibold text-encre">Introuvable sur le site : </span>{stats.missing.join(", ")}. Ces champs gardent le contenu du modèle, à compléter à la main.</p>}
              {extras && extras.length > 0 && <p className="text-xs text-encre/60"><span className="font-semibold text-encre">Relevé, sans emplacement dans ce modèle : </span>{extras.join(", ")}.</p>}

              {adapted && (
                <div className="grid grid-cols-2 rounded-full bg-ivoire-200 p-0.5 text-xs font-semibold" role="group" aria-label="Version des textes">
                  {(["original", "ia"] as const).map((t) => <button key={t} type="button" aria-pressed={texts === t} onClick={() => switchTexts(t)} className={`rounded-full px-3 py-1.5 ${texts === t ? "bg-white shadow-sm" : "text-encre/60"}`}>{t === "original" ? "Textes d'origine" : "Textes adaptés par l'IA"}</button>)}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button type="button" className={btn.small} onClick={() => setChoices(Object.fromEntries(plan.filter((s) => s.found && !s.noSlot).map((s) => [s.key, "remplacer"])))} data-import-tout>Tout importer</button>
                <button type="button" className={btn.small} aria-pressed={editing} onClick={() => setEditing((e) => !e)} data-import-modifier>{editing ? "Terminer les modifications" : "Modifier avant importation"}</button>
                <button type="button" className={`${btn.small} lg:hidden`} onClick={onShowPreview}>Voir l&apos;aperçu</button>
              </div>

              <ul className="grid gap-3">
                {plan.map((s) => {
                  const v = choiceOf(s);
                  const off = v === "ignorer" || v === "conserver";
                  if (!s.found) return null;
                  return (
                    <li key={s.key} className={`rounded-xl border bg-white p-3 text-sm ${off ? "border-encre/10" : "border-cuivre/50"}`} data-import-section={s.key} data-import-choix={s.noSlot ? "sans-emplacement" : v}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <p className="font-semibold text-encre">{s.label} <span className="font-normal text-encre/50 tabular-nums">· {s.count}</span></p>
                        {!s.noSlot && (v === "ignorer" ? <button type="button" className="text-xs font-semibold text-encre/60 underline underline-offset-4" onClick={() => setChoice(s.key, s.choice === "ignorer" ? "remplacer" : s.choice)}>Rétablir</button> : <button type="button" className="text-xs font-semibold text-encre/60 underline underline-offset-4" onClick={() => setChoice(s.key, "ignorer")} data-import-ignorer>Ignorer cette section</button>)}
                      </div>
                      <p className="text-xs text-encre/50">→ {s.target}</p>
                      {s.noSlot ? (
                        <p className="mt-2 text-xs text-cuivre-800">{s.noSlot} Ce contenu n&apos;est pas importé.</p>
                      ) : v === "ignorer" ? (
                        <p className="mt-2 text-xs text-encre/50">{CHOICE_HELP.ignorer}</p>
                      ) : (
                        <>
                          <div className={`mt-2 grid gap-1 text-encre/80 ${off ? "opacity-60" : ""}`}>{found(s)}</div>
                          {s.hasCurrent && (
                            <div className="mt-3 rounded-lg bg-ivoire-200/70 p-2.5">
                              <p className="text-xs text-encre/60"><span className="font-semibold text-encre">Dans votre modèle{s.manual && s.key !== "couleur" ? " (saisi ou choisi par vous)" : ""} : </span>{s.current || "—"}</p>
                              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Que faire du contenu existant : ${s.label}`}>
                                {(["remplacer", "fusionner", "conserver"] as const).filter((c) => c !== "fusionner" || s.canMerge).map((c) => (
                                  <button key={c} type="button" aria-pressed={v === c} onClick={() => setChoice(s.key, c)} className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${v === c ? "border-encre bg-encre text-ivoire" : "border-encre/15 text-encre/70 hover:border-encre/40"}`} data-import-option={c}>{CHOICE_LABEL[c]}</button>
                                ))}
                              </div>
                              <p className="mt-1.5 text-xs text-encre/55">{CHOICE_HELP[v]}</p>
                            </div>
                          )}
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* Sur téléphone la barre reste en bas de l'écran ; sur ordinateur, en bas du panneau. */}
              <div className="fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center gap-2 border-t border-encre/10 bg-ivoire-50 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:sticky lg:inset-x-auto lg:z-auto lg:-mx-5 lg:pb-3" data-import-barre>
                <button type="button" className={btn.copper} disabled={stage.name === "applying" || active.length === 0} onClick={() => void apply()} data-import-valider>
                  {stage.name === "applying" ? "Importation…" : "Importer dans mon modèle"}
                </button>
                <button type="button" className={btn.small} disabled={stage.name === "applying"} onClick={cancel}>Annuler</button>
                <p className="basis-full truncate text-xs text-encre/55 lg:whitespace-normal" data-import-resume>{active.length ? `${active.length} section${active.length > 1 ? "s" : ""} à importer : ${active.map((s) => s.label).join(", ")}.` : "Aucune section à importer."}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
