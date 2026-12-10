"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { changeTemplate, publishSite, saveSiteContent } from "@/app/actions";
import { SiteRenderer } from "@/components/templates";
import { btn } from "@/components/ui/styles";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { ACCENTS, checklist, newId, starterTexts, TEMPLATES } from "@/lib/sites/content";
import type { ProspectStatus, Site, SiteContent, TemplateId } from "@/lib/types";
import { Field, PhotoPicker, Section } from "./fields";
import { HoursEditor } from "./HoursEditor";
import { ServicesEditor } from "./ServicesEditor";

type SaveState = "saved" | "dirty" | "saving" | "error";

export function SiteEditor({
  site,
  prospect,
  aiEnabled,
}: {
  site: Site;
  prospect: { id: string; name: string; status: ProspectStatus; notes: string };
  aiEnabled: boolean;
}) {
  const [content, setContent] = useState<SiteContent>(site.content);
  const [template, setTemplate] = useState<TemplateId>(site.template);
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
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(content);

  const persist = useCallback(async () => {
    setSave("saving");
    try {
      await saveSiteContent(site.id, latest.current);
      setSave((s) => (s === "saving" ? "saved" : s));
    } catch {
      setSave("error");
    }
  }, [site.id]);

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
      setShare(`${window.location.origin}/s/${res.slug}`);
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
      setAi({ loading: false, error: (e as Error).message });
    }
  };

  const items = checklist(content);
  const done = items.filter((i) => i.done).length;
  const unpublished = published !== null && published !== JSON.stringify(content);
  const publicUrl = publishedAt ? `/s/${site.slug}` : null;
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const goTo = (section: string) => {
    setOpen((o) => ({ ...o, [section]: true }));
    setTab("modifier");
    requestAnimationFrame(() => document.getElementById(`section-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const saveLabel = { saved: "Enregistré", dirty: "Modifications…", saving: "Enregistrement…", error: "Échec de l'enregistrement" }[save];

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      {/* Barre d'outils */}
      <div className="flex flex-wrap items-center gap-3 border-b border-encre/10 bg-white px-4 py-3 sm:px-5">
        <Link href={`/app/prospects/${prospect.id}`} className="text-sm font-semibold text-encre/60 hover:text-encre">←<span className="hidden sm:inline"> Fiche</span></Link>
        <div className="min-w-0">
          <p className="truncate font-display text-lg leading-tight text-encre">{prospect.name}</p>
          <p className={`text-xs ${save === "error" ? "text-alerte" : "text-encre/50"}`} data-testid="save-state">
            {saveLabel}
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
          <button onClick={doPublish} disabled={publishing || (publishedAt !== null && !unpublished)} className={btn.copper}>
            {publishing ? "Publication…" : publishedAt ? (unpublished ? "Mettre à jour la démo" : "Démo à jour ✓") : "Publier la démo"}
          </button>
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

          <Section id="general" title="Titre et présentation" open={!!open.general} onToggle={() => toggle("general")}>
            {aiEnabled ? (
              <div className="rounded-xl bg-encre p-3 text-ivoire">
                <p className="text-xs text-ivoire/70">Générer l&apos;accroche, la présentation et les prestations à partir du métier, de la ville et de vos notes.</p>
                <button onClick={generate} disabled={ai.loading} className="mt-2 rounded-full bg-cuivre px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60">
                  {ai.loading ? "Rédaction en cours…" : "✦ Rédiger avec l'IA"}
                </button>
                {ai.error && <p className="mt-2 text-xs text-cuivre-300">{ai.error}</p>}
              </div>
            ) : (
              <p className="rounded-xl bg-ivoire-200 p-3 text-xs text-encre/60">
                Textes de départ proposés par Devanto : remplacez-les par les mots du commerçant.
              </p>
            )}
            <Field id="f-name" label="Nom du commerce" value={content.businessName} onChange={(v) => update((c) => { c.businessName = v; })} />
            <Field id="f-activity" label="Activité" value={content.activity} onChange={(v) => update((c) => { c.activity = v; })} />
            <Field id="f-title" label="Titre principal" value={content.title} onChange={(v) => update((c) => { c.title = v; })} />
            <Field id="f-intro" label="Présentation" multiline rows={6} value={content.intro} onChange={(v) => update((c) => { c.intro = v; }, "intro")} />
            <Field id="f-cta" label="Texte du bouton principal" value={content.ctaLabel} onChange={(v) => update((c) => { c.ctaLabel = v; })} />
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
          </Section>

          <Section id="prestations" title="Prestations et prix" open={!!open.prestations} onToggle={() => toggle("prestations")}>
            <ServicesEditor items={content.services} onChange={(s) => update((c) => { c.services = s; }, "services")} />
          </Section>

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

          <Section id="photos" title="Photos" open={!!open.photos} onToggle={() => toggle("photos")}>
            <PhotoPicker title="Photo principale" template={template} value={content.photos.hero} onChange={(v) => update((c) => { c.photos.hero = v; }, "photos")} />
            {content.photos.gallery.map((g, i) => (
              <PhotoPicker key={i} title={`Galerie — photo ${i + 1}`} template={template} value={g} onChange={(v) => update((c) => { c.photos.gallery[i] = v; }, "photos")} />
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

          <Section id="apparence" title="Modèle et couleur" open={!!open.apparence} onToggle={() => toggle("apparence")}>
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Couleur d&apos;accent</p>
              <div className="flex flex-wrap gap-2">
                {ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => update((c) => { c.accent = a.id; })}
                    aria-pressed={content.accent === a.id}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${content.accent === a.id ? "border-encre bg-white" : "border-encre/10"}`}
                  >
                    <span className="h-4 w-4 rounded-full" style={{ background: a.color }} />
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-encre/60 uppercase">Modèle</p>
              <div className="grid grid-cols-3 gap-2">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setTemplate(t.id);
                      void changeTemplate(site.id, t.id);
                      if (published) setPublished(""); // le modèle change : la démo publiée n'est plus à jour
                    }}
                    aria-pressed={template === t.id}
                    className={`rounded-xl border p-2 text-left text-xs ${template === t.id ? "border-cuivre bg-white shadow-sm" : "border-encre/10"}`}
                  >
                    <span className="block font-semibold text-encre">{t.name}</span>
                    <span className="text-encre/50">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </Section>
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
            Aperçu simplifié : les effets liés à la molette (photo qui s&apos;ouvre en plein écran, galerie qui défile) se voient sur la démo publiée.
          </p>
          <div className={`mx-auto p-3 sm:p-6 ${device === "mobile" ? "max-w-[430px]" : ""}`} data-testid="preview" data-device={device}>
            {device === "mobile" ? (
              <div className="overflow-hidden rounded-[38px] border-[10px] border-encre-900 bg-white shadow-2xl">
                <div className="flex justify-center bg-encre-900 pb-1"><span className="h-1.5 w-20 rounded-full bg-encre-700" /></div>
                <ScaledFrame width={390}>
                  <SiteRenderer template={template} content={content} />
                </ScaledFrame>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-encre/10">
                <div className="flex items-center gap-1.5 border-b border-encre/10 bg-ivoire-50 px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-encre/15" />
                  <span className="ml-2 truncate text-[11px] text-encre/45">/s/{site.slug}</span>
                </div>
                <ScaledFrame width={1280}>
                  <SiteRenderer template={template} content={content} />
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
