"use client";

import { errorText } from "@/lib/errors";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { publishSite, saveSiteContent } from "@/app/actions";
import { SiteRenderer } from "@/components/templates";
import { btn } from "@/components/ui/styles";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { accentColor, checklist, newId, starterTexts } from "@/lib/sites/content";
import { FONT_LABEL, HERO_LABEL, makeStyle, MOTION_LABEL, PALETTES, STYLE_FONTS } from "@/lib/sites/style";
import type { ProspectStatus, Site, SiteContent, SiteStyle, TemplateId } from "@/lib/types";
import { Field, PhotoPicker, Section } from "./fields";
import { PhotoUploader } from "./PhotoUploader";
import { photosFor } from "@/lib/sites/photos";
import { HoursEditor } from "./HoursEditor";
import { ServicesEditor } from "./ServicesEditor";
import { ModelSections } from "./ModelSections";
import { SiteImport } from "./SiteImport";
import type { Baseline } from "@/lib/sites/import-plan";
import { VARIANTS } from "@/lib/catalog/sectors";
import { UNIVERSES } from "@/lib/catalog/universes";
import { photoAt } from "@/lib/catalog/photos";
import { BackButton } from "@/components/ui/BackButton";

type SaveState = "saved" | "dirty" | "saving" | "error";

export function SiteEditor({
  site,
  prospect,
  aiEnabled,
  model,
  baseline = null,
  importUrl = "",
  importOpen = false,
  mockup = null,
}: {
  /** Maquette du studio de tournage : même éditeur, sans publication, import ni photos envoyées. */
  mockup?: { back: string; preview: string; save: (id: string, content: SiteContent) => Promise<void> } | null;
  site: Site;
  /** `domain` : nom de domaine confirmé du site, qui devient alors son lien public. */
  prospect: { id: string; name: string; status: ProspectStatus; notes: string; domain?: string | null };
  aiEnabled: boolean;
  /** Site issu d'un modèle de la galerie : nom du métier et photos du modèle (proposées à la place de la bibliothèque). */
  model?: { name: string; photos: { src: string; alt: string }[] } | null;
  /** Textes posés par le modèle à la création : un texte différent a été modifié à la main (import d'un site existant). */
  baseline?: Baseline | null;
  /** Site actuel du commerce, proposé dans « Importer le contenu d'un site existant ». */
  importUrl?: string;
  importOpen?: boolean;
}) {
  const [content, setContent] = useState<SiteContent>(site.content);
  const template: TemplateId = site.template;
  const [published, setPublished] = useState<string | null>(site.published ? JSON.stringify(site.published) : null);
  const [publishedAt, setPublishedAt] = useState(site.publishedAt);
  const [save, setSave] = useState<SaveState>("saved");
  const [device, setDevice] = useState<"ordinateur" | "mobile">("ordinateur");
  const [tab, setTab] = useState<"modifier" | "apercu">("modifier");
  const [open, setOpen] = useState<Record<string, boolean>>({ general: true });
  const [publishing, startPublish] = useTransition();
  const [share, setShare] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [ai, setAi] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null });
  // Import d'un site existant : pendant la relecture, l'aperçu montre le site tel qu'il serait après l'import.
  const [importPreview, setImportPreview] = useState<SiteContent | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(content);

  // Style courant ; pour un ancien site, l'équivalent du rendu d'origine.
  const look: SiteStyle = content.style ?? { seed: 0, color: accentColor(content.accent), font: STYLE_FONTS[template][0], paper: 0, shape: "arche", order: 0, mirror: false };

  // Photos de complément : celles du modèle choisi, sinon la bibliothèque du métier.
  const libSrc = model?.photos.length ? model.photos.map((p) => p.src) : photosFor(template).map((p) => p.src);
  const pickerLib = model?.photos.length ? model.photos : undefined;
  const isModel = Boolean(content.model);

  const persist = useCallback(async () => {
    setSave("saving");
    try {
      if (mockup) await mockup.save(site.id, latest.current);
      else await saveSiteContent(site.id, latest.current);
      setSave((s) => (s === "saving" ? "saved" : s));
      setProblem(null);
    } catch (e) {
      setSave("error");
      setProblem(mockup ? errorText(e) : null);
    }
  }, [site.id, mockup]);

  const update = (fn: (c: SiteContent) => void, touch?: string) => {
    setContent((prev) => {
      const next = structuredClone(prev);
      fn(next);
      if (touch && !next.touched.includes(touch)) next.touched.push(touch);
      latest.current = next;
      return next;
    });
    setSave("dirty");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(persist, 700);
  };

  /** Répartit les photos du commerce dans le site : la principale d'abord, puis la galerie ; la bibliothèque comble le reste. */
  const placeOwn = (c: SiteContent, first?: string) => {
    const own = c.photos.own ?? [];
    const hero = first && own.includes(first) ? first : own.includes(c.photos.hero) ? c.photos.hero : own[0];
    if (!hero) return;
    const rest = own.filter((u) => u !== hero);
    const lib = libSrc;
    c.photos.hero = hero;
    c.photos.gallery = c.photos.gallery.map((g, i) => rest[i] ?? (own.includes(g) || !g ? lib[i % lib.length] : g));
  };
  const addOwn = (urls: string[]) => {
    update((c) => {
      c.photos.own = [...new Set([...(c.photos.own ?? []), ...urls])].slice(0, 12);
      placeOwn(c);
    }, "photos");
  };
  const swapOwn = (c: SiteContent, old: string, url: string) => {
    const at = (u: string) => (u === old ? url : u);
    c.photos.own = [...new Set((c.photos.own ?? []).map(at))];
    c.photos.hero = at(c.photos.hero);
    c.photos.gallery = c.photos.gallery.map(at);
  };
  const dropOwn = (c: SiteContent, url: string) => {
    c.photos.own = (c.photos.own ?? []).filter((u) => u !== url);
    const lib = libSrc;
    if (c.photos.hero === url) c.photos.hero = c.photos.own[0] ?? lib[0];
    c.photos.gallery = c.photos.gallery.map((g, i) => (g === url ? lib[(i + 1) % lib.length] : g));
    placeOwn(c);
  };

  // Enregistre avant de quitter la page si nécessaire
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (save === "dirty" || save === "saving") e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  const doPublish = () =>
    startPublish(async () => {
      if (timer.current) clearTimeout(timer.current);
      const res = await publishSite(site.id, latest.current);
      setPublished(JSON.stringify(latest.current));
      setPublishedAt(res.publishedAt);
      setSave("saved");
      setShare(prospect.domain ? `https://${prospect.domain}` : `${window.location.origin}/s/${res.slug}`);
    });

  const generate = async () => {
    setAi({ loading: true, error: null });
    try {
      const res = await fetch("/api/ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: content.businessName, activity: content.activity, city: content.contact.city, template, notes: prospect.notes }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erreur");
      update((c) => {
        c.title = json.title;
        c.intro = json.intro;
        c.services = json.services.map((s: { name: string; description: string; price: string }) => ({ id: newId(), ...s }));
      }, "intro");
      setAi({ loading: false, error: null });
    } catch (e) {
      setAi({ loading: false, error: errorText(e) });
    }
  };

  const items = checklist(content);
  const done = items.filter((i) => i.done).length;
  const unpublished = published !== null && published !== JSON.stringify(content);
  const publicUrl = publishedAt ? (prospect.domain ? `https://${prospect.domain}` : `/s/${site.slug}`) : null;
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const goTo = (section: string) => {
    setOpen((o) => ({ ...o, [section]: true }));
    setTab("modifier");
    requestAnimationFrame(() => document.getElementById(`section-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const saveLabel = { saved: "Enregistré", dirty: "Modifications…", saving: "Enregistrement…", error: "Échec de l'enregistrement" }[save];

  return (
    <div className="flex min-h-screen flex-col lg:h-[calc(100vh-var(--dv-top,3.5rem))] lg:min-h-0">
      {/* Barre d'outils */}
      <div className="flex flex-wrap items-center gap-3 border-b border-encre/10 bg-white px-4 py-3 sm:px-5">
        <BackButton href={mockup?.back ?? `/app/prospects/${prospect.id}`} history={false} hideLabel />
        <div className="min-w-0">
          <p className="truncate font-display text-lg leading-tight text-encre">{prospect.name}</p>
          <p className={`text-xs ${save === "error" ? "text-alerte" : "text-encre/50"}`} data-testid="save-state">
            {problem ?? saveLabel}
            {mockup && !problem && " · maquette fictive, privée"}
            {publishedAt && (unpublished ? " · modifications non publiées" : " · publié")}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden rounded-full bg-ivoire-200 p-0.5 text-xs font-semibold lg:grid lg:grid-cols-2" role="group" aria-label="Appareil d'aperçu">
            {(["ordinateur", "mobile"] as const).map((d) => (
              <button key={d} onClick={() => setDevice(d)} aria-pressed={device === d} className={`rounded-full px-3 py-1.5 capitalize ${device === d ? "bg-white shadow-sm" : "text-encre/60"}`}>
                {d === "ordinateur" ? "🖥 Ordinateur" : "📱 Mobile"}
              </button>
            ))}
          </div>
          {publicUrl && (
            <a href={publicUrl} target="_blank" rel="noreferrer" className={`${btn.ghost} hidden px-4 sm:inline-flex`}>
              Voir la démo ↗
            </a>
          )}
          {mockup ? <a href={mockup.preview} target="_blank" rel="noreferrer" className={btn.copper}>Voir la maquette ↗</a> : <button onClick={doPublish} disabled={publishing || (publishedAt !== null && !unpublished)} className={btn.copper}>
            {publishing ? "Publication…" : publishedAt ? (unpublished ? "Mettre à jour la démo" : "Démo à jour ✓") : "Publier la démo"}
          </button>}
        </div>
      </div>

      {/* Onglets mobile */}
      <div className="grid grid-cols-2 border-b border-encre/10 bg-white text-sm font-semibold lg:hidden">
        {(["modifier", "apercu"] as const).map((t) => (
          <button key={t} onClick={() => { setTab(t); if (t === "apercu" && tab !== "apercu") setDevice("mobile"); }} className={`py-2.5 ${tab === t ? "border-b-2 border-cuivre text-encre" : "text-encre/50"}`}>
            {t === "modifier" ? "Modifier" : "Aperçu"}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[400px_1fr] xl:grid-cols-[440px_1fr]">
        {/* Formulaire */}
        <div className={`min-h-0 overflow-y-auto border-encre/10 bg-ivoire-50 lg:border-r ${tab === "apercu" ? "hidden lg:block" : ""}`}>
          <div className="border-b border-encre/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-encre">À compléter</p>
              <p className="text-xs text-encre/50">{done}/{items.length}</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivoire-300">
              <div className="h-full rounded-full bg-cuivre transition-all" style={{ width: `${(done / items.length) * 100}%` }} />
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
              {items.map((i) => (
                <li key={i.key}>
                  <button onClick={() => goTo(i.section)} className={`text-left hover:underline ${i.done ? "text-sauge" : "text-cuivre-800"}`}>
                    {i.done ? "✓" : "○"} {i.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {!mockup && <SiteImport
            siteId={site.id}
            content={content}
            baseline={baseline ?? (isModel ? null : (() => { const t = starterTexts(template, content.businessName, content.activity, content.contact.city); return { title: t.title, intro: t.intro, tagline: "", cta: t.ctaLabel }; })())}
            library={libSrc}
            defaultUrl={importUrl}
            startOpen={importOpen}
            aiEnabled={aiEnabled}
            onPreview={setImportPreview}
            onApply={(next) => update((c) => { Object.assign(c, next); })}
            onShowPreview={() => { setTab("apercu"); setDevice("mobile"); }}
          />}

          {!mockup && <div className="border-b border-encre/10 p-4" id="photos-commerce">
            <PhotoUploader
              siteId={site.id}
              photos={content.photos.own ?? []}
              hero={content.photos.hero}
              thumb={(u) => photoAt(u, 320)}
              onAdded={addOwn}
              onRemove={(u) => update((c) => { dropOwn(c, u); }, "photos")}
              onReplace={(old, u) => update((c) => { swapOwn(c, old, u); }, "photos")}
              onMain={(u) => update((c) => { placeOwn(c, u); }, "photos")}
            />
          </div>}
          <Section id="general" title="Titre et présentation" open={!!open.general} onToggle={() => toggle("general")}>
            {isModel ? (
              <p className="rounded-xl bg-ivoire-200 p-3 text-xs text-encre/60">
                Textes du modèle {model?.name ?? ""} : remplacez-les par les mots du commerçant.
              </p>
            ) : aiEnabled ? (
              <div className="rounded-xl bg-encre p-3 text-ivoire">
                <p className="text-xs text-ivoire/70">Générer l&apos;accroche, la présentation et les prestations à partir du métier, de la ville et de vos notes.</p>
                <button onClick={generate} disabled={ai.loading} className="mt-2 rounded-full bg-cuivre px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60">
                  {ai.loading ? "Rédaction en cours…" : "✦ Rédiger avec l'IA"}
                </button>
                {ai.error && <p className="mt-2 text-xs text-cuivre-300">{ai.error}</p>}
              </div>
            ) : (
              <p className="rounded-xl bg-ivoire-200 p-3 text-xs text-encre/60">
                Textes de départ proposés par Websolt : remplacez-les par les mots du commerçant.
              </p>
            )}
            <Field id="f-name" label="Nom du commerce" value={content.businessName} onChange={(v) => update((c) => { c.businessName = v; })} />
            <Field id="f-activity" label="Activité" value={content.activity} onChange={(v) => update((c) => { c.activity = v; })} />
            <Field id="f-title" label="Titre principal" value={content.title} onChange={(v) => update((c) => { c.title = v; })} />
            <Field id="f-intro" label="Présentation" multiline rows={6} value={content.intro} onChange={(v) => update((c) => { c.intro = v; }, "intro")} />
            <Field id="f-cta" label="Texte du bouton principal" value={content.ctaLabel} onChange={(v) => update((c) => { c.ctaLabel = v; })} />
            {isModel ? (
              <Field id="f-tagline" label="Sous-titre" value={content.words?.tagline ?? ""} onChange={(v) => update((c) => { c.words = { ...c.words, tagline: v }; })} />
            ) : (
              <button
                type="button"
                onClick={() => {
                  const t = starterTexts(template, content.businessName, content.activity, content.contact.city);
                  update((c) => { c.title = t.title; c.intro = t.intro; c.ctaLabel = t.ctaLabel; });
                }}
                className="text-xs font-semibold text-encre/50 hover:text-encre"
              >
                Rétablir les textes de départ
              </button>
            )}
          </Section>

          <Section id="prestations" title="Prestations et prix" open={!!open.prestations} onToggle={() => toggle("prestations")}>
            <ServicesEditor items={content.services} onChange={(s) => update((c) => { c.services = s; }, "services")} />
          </Section>

          {isModel && (
            <Section id="sections" title="Sections du site" open={!!open.sections} onToggle={() => toggle("sections")}>
              <ModelSections
                blocks={content.blocks ?? []}
                scene={content.scene}
                immersive={content.model?.variant === "immersif"}
                onBlocks={(b) => update((c) => { c.blocks = b; })}
                onScene={(sc) => update((c) => { c.scene = sc; })}
              />
            </Section>
          )}

          <Section
            id="horaires"
            title="Horaires"
            open={!!open.horaires}
            onToggle={() => toggle("horaires")}
            badge={!content.hoursConfirmed && <span className="rounded-full bg-cuivre-100 px-2 py-0.5 text-[10px] font-bold text-cuivre-800">À vérifier</span>}
          >
            {!content.hoursConfirmed && (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-cuivre-100 p-3 text-xs text-cuivre-800">
                <span>Horaires types du métier : vérifiez-les avec le commerce.</span>
                <button onClick={() => update((c) => { c.hoursConfirmed = true; })} className="shrink-0 rounded-full bg-white px-2.5 py-1 font-semibold">Ils sont corrects</button>
              </div>
            )}
            <HoursEditor hours={content.hours} onChange={(h) => update((c) => { c.hours = h; c.hoursConfirmed = true; })} />
          </Section>

          <Section id="photos" title="Emplacements des photos" open={!!open.photos} onToggle={() => toggle("photos")}>
            <p className="text-xs text-encre/60">{content.photos.own?.length ? "Les photos du commerce passent en premier ; la bibliothèque complète les emplacements restants." : "Photos de la bibliothèque, en attendant celles du commerce (bloc « Photos du commerce » en haut)."}</p>
            <PhotoPicker title="Photo principale" template={template} library={pickerLib} value={content.photos.hero} onChange={(v) => update((c) => { c.photos.hero = v; }, "photos")} />
            {content.photos.gallery.map((g, i) => (
              <PhotoPicker key={i} title={`Galerie — photo ${i + 1}`} template={template} library={pickerLib} value={g} onChange={(v) => update((c) => { c.photos.gallery[i] = v; }, "photos")} />
            ))}
            {!content.touched.includes("photos") && (
              <button onClick={() => update(() => {}, "photos")} className="text-xs font-semibold text-encre/50 hover:text-encre">Garder ces photos</button>
            )}
          </Section>

          <Section id="coordonnees" title="Coordonnées" open={!!open.coordonnees} onToggle={() => toggle("coordonnees")}>
            <Field id="f-phone" label="Téléphone" type="tel" value={content.contact.phone} onChange={(v) => update((c) => { c.contact.phone = v; })} placeholder="04 00 00 00 00" />
            <Field id="f-email" label="E-mail" type="email" value={content.contact.email} onChange={(v) => update((c) => { c.contact.email = v; })} placeholder="contact@commerce.fr" />
            <Field id="f-address" label="Adresse" value={content.contact.address} onChange={(v) => update((c) => { c.contact.address = v; })} />
            <div className="grid grid-cols-[110px_1fr] gap-3">
              <Field id="f-cp" label="Code postal" value={content.contact.postalCode} onChange={(v) => update((c) => { c.contact.postalCode = v; })} />
              <Field id="f-city" label="Ville" value={content.contact.city} onChange={(v) => update((c) => { c.contact.city = v; })} />
            </div>
          </Section>

          {isModel && (
            <Section id="apparence" title="Style du modèle" open={open.apparence ?? true} onToggle={() => setOpen((o) => ({ ...o, apparence: !(o.apparence ?? true) }))}>
              <p className="text-xs leading-relaxed text-encre/60">
                Modèle {model?.name ?? ""}. Les univers et les styles gardent le même contenu : seule la mise en page change.
              </p>
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Univers graphique</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Univers graphique">
                  <button
                    type="button"
                    data-univers=""
                    aria-pressed={!content.model?.univers}
                    onClick={() => update((c) => { if (c.model) c.model = { trade: c.model.trade, variant: c.model.variant }; })}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${!content.model?.univers ? "border-encre bg-white" : "border-encre/10"}`}
                  >
                    Styles classiques
                  </button>
                  {/* Un univers compte comme le style Signature : aucun autre style ne reste mémorisé derrière lui. */}
                  {UNIVERSES.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      data-univers={u.id}
                      title={u.pitch}
                      aria-pressed={content.model?.univers === u.id}
                      onClick={() => update((c) => { if (c.model) c.model = { ...c.model, variant: "signature", univers: u.id }; })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${content.model?.univers === u.id ? "border-encre bg-white" : "border-encre/10"}`}
                    >
                      {u.name}
                    </button>
                  ))}
                </div>
                {content.model?.univers && <p className="mt-2 text-xs leading-relaxed text-encre/60">{UNIVERSES.find((u) => u.id === content.model?.univers)?.pitch}</p>}
              </div>
              <div className="grid gap-2" role="group" aria-label="Style du modèle" hidden={Boolean(content.model?.univers)}>
                {VARIANTS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    data-variant={v.id}
                    aria-pressed={content.model?.variant === v.id}
                    onClick={() => update((c) => { if (c.model) c.model = { ...c.model, variant: v.id }; })}
                    className={`rounded-xl border bg-white px-3 py-2.5 text-left ${content.model?.variant === v.id ? "border-encre ring-1 ring-encre" : "border-encre/10 hover:border-encre/30"}`}
                  >
                    <span className="block text-sm font-semibold text-encre">{v.name}</span>
                    <span className="block text-xs leading-relaxed text-encre/60">{v.pitch}</span>
                  </button>
                ))}
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Couleur</p>
                <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full ring-2 ring-encre ring-offset-2" title="Couleur de ce site (cliquez pour en choisir une autre)">
                  <span className="absolute inset-0" style={{ background: look.color }} />
                  <input type="color" aria-label="Choisir une couleur" value={look.color} onChange={(e) => update((c) => { c.style = { ...look, color: e.target.value }; })} className="absolute inset-0 cursor-pointer opacity-0" />
                </label>
              </div>
              {/* Dans un univers graphique, la typographie fait partie de l'univers. */}
              <div hidden={Boolean(content.model?.univers)}>
                <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Police des titres</p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(FONT_LABEL) as (keyof typeof FONT_LABEL)[]).map((f) => (
                    <button key={f} type="button" aria-pressed={look.font === f} onClick={() => update((c) => { c.style = { ...look, font: f }; })} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${look.font === f ? "border-encre bg-white" : "border-encre/10"}`}>
                      {FONT_LABEL[f]}
                    </button>
                  ))}
                </div>
              </div>
              <Link href={`/app/modeles?prospect=${prospect.id}`} className="block text-xs font-semibold text-cuivre-800 hover:underline">Choisir un autre modèle dans la galerie →</Link>
            </Section>
          )}
          {!isModel && (
          <Section id="apparence" title="Style du site" open={!!open.apparence} onToggle={() => toggle("apparence")}>
            <p className="text-xs leading-relaxed text-encre/60">
              Ce site a son propre habillage, composé pour {content.businessName || "ce commerce"} : couleurs, police, formes et ordre des sections ne sont repris sur aucun autre de vos sites.
            </p>
            <button
              type="button"
              onClick={() => update((c) => { c.style = makeStyle(template, Math.floor(Math.random() * 4294967295)); })}
              className="w-full rounded-xl border border-cuivre/40 bg-white px-3 py-2.5 text-sm font-semibold text-cuivre-800 hover:border-cuivre"
            >
              Proposer un autre style
            </button>
            {([["hero", "En-tête", HERO_LABEL], ["motion", "Mouvement", MOTION_LABEL]] as const).map(([key, title, labels]) => (
              <div key={key}>
                <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">{title}</p>
                <div className="flex flex-wrap gap-2">
                  {labels.map((l, i) => (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={(look[key] ?? 0) === i}
                      onClick={() => update((c) => { c.style = { ...look, [key]: i }; })}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${(look[key] ?? 0) === i ? "border-encre bg-white" : "border-encre/10"}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Couleur</p>
              <div className="flex flex-wrap gap-2">
                <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full ring-2 ring-encre ring-offset-2" title="Couleur de ce site (cliquez pour en choisir une autre)">
                  <span className="absolute inset-0" style={{ background: look.color }} />
                  <input type="color" aria-label="Choisir une couleur" value={look.color} onChange={(e) => update((c) => { c.style = { ...look, color: e.target.value }; })} className="absolute inset-0 cursor-pointer opacity-0" />
                </label>
                {PALETTES[template].map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Couleur ${color}`}
                    aria-pressed={look.color === color}
                    onClick={() => update((c) => { c.style = { ...look, color }; })}
                    className={`h-8 w-8 rounded-full ring-offset-2 ${look.color === color ? "ring-2 ring-encre" : ""}`}
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Police des titres</p>
              <div className="flex flex-wrap gap-2">
                {STYLE_FONTS[template].map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={look.font === f}
                    onClick={() => update((c) => { c.style = { ...look, font: f }; })}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${look.font === f ? "border-encre bg-white" : "border-encre/10"}`}
                  >
                    {FONT_LABEL[f]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => update((c) => { c.style = { ...look, order: (look.order + 1) % 4 }; })} className="rounded-full border border-encre/15 px-3 py-1.5 text-xs font-semibold hover:border-encre/40">
                Changer l&apos;ordre des sections
              </button>
              <button type="button" onClick={() => update((c) => { c.style = { ...look, mirror: !look.mirror }; })} className="rounded-full border border-encre/15 px-3 py-1.5 text-xs font-semibold hover:border-encre/40">
                Inverser la mise en page
              </button>
            </div>
          </Section>
          )}
        </div>

        {/* Aperçu */}
        <div className={`min-h-0 overflow-y-auto bg-ivoire-300/50 ${tab === "modifier" ? "hidden lg:block" : ""}`}>
          <div className="flex justify-center pt-3 lg:hidden">
            <div className="grid grid-cols-2 rounded-full bg-white p-0.5 text-xs font-semibold shadow-sm" role="group" aria-label="Appareil d'aperçu (mobile)">
              {(["mobile", "ordinateur"] as const).map((d) => (
                <button key={d} onClick={() => setDevice(d)} aria-pressed={device === d} className={`rounded-full px-3 py-1.5 ${device === d ? "bg-encre text-ivoire" : "text-encre/60"}`}>
                  {d === "ordinateur" ? "Ordinateur" : "Mobile"}
                </button>
              ))}
            </div>
          </div>
          <p className="px-4 pt-3 text-center text-xs text-encre/50">
            {isModel
              ? "Aperçu simplifié : les mouvements et la mise en scène en profondeur se voient sur la démo publiée."
              : "Aperçu simplifié : les effets liés à la molette (photo qui s'ouvre en plein écran, galerie qui défile) se voient sur la démo publiée."}
          </p>
          {importPreview && (
            <p className="mx-4 mt-3 rounded-xl bg-cuivre px-4 py-2.5 text-center text-sm font-semibold text-white" role="status" data-import-apercu>
              Aperçu de l&apos;import : rien n&apos;est encore modifié. Validez avec « Importer dans mon modèle ».
            </p>
          )}
          <div className={`mx-auto p-3 sm:p-6 ${device === "mobile" ? "max-w-[430px]" : ""}`} data-testid="preview" data-device={device}>
            {device === "mobile" ? (
              <div className="overflow-hidden rounded-[38px] border-[10px] border-encre-900 bg-white shadow-2xl">
                <div className="flex justify-center bg-encre-900 pb-1"><span className="h-1.5 w-20 rounded-full bg-encre-700" /></div>
                <ScaledFrame width={390}>
                  <SiteRenderer template={template} content={importPreview ?? content} />
                </ScaledFrame>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-encre/10">
                <div className="flex items-center gap-1.5 border-b border-encre/10 bg-ivoire-50 px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
                  <span className="ml-2 truncate text-[11px] text-encre/45">{mockup ? "Maquette privée" : `/s/${site.slug}`}</span>
                </div>
                <ScaledFrame width={1280}>
                  <SiteRenderer template={template} content={importPreview ?? content} />
                </ScaledFrame>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fenêtre de partage */}
      {share && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-encre-900/50 p-4 backdrop-blur-sm" role="dialog" aria-modal aria-labelledby="share-title">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <p className="text-xs font-semibold tracking-wide text-cuivre uppercase">Démo publiée</p>
            <h2 id="share-title" className="mt-1 font-display text-2xl text-encre">Le lien est prêt à être partagé</h2>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-ivoire-200 p-2 pl-3">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-encre" data-testid="share-url">{share}</span>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(share).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={btn.small}
              >
                {copied ? "Copié ✓" : "Copier"}
              </button>
            </div>
            <p className="mt-3 text-sm text-encre/60">
              La page n&apos;est pas indexée par les moteurs de recherche. Vos prochaines modifications resteront privées jusqu&apos;à la prochaine publication.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={share} target="_blank" rel="noreferrer" className={btn.primary}>Ouvrir la démo ↗</a>
              <Link href={`/app/prospects/${prospect.id}`} className={btn.copper}>Préparer le message</Link>
              <button onClick={() => setShare(null)} className={btn.ghost}>Continuer à modifier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
