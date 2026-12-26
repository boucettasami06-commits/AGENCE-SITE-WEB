"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createSite } from "@/app/actions";
import { SiteRenderer } from "@/components/templates";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { btn } from "@/components/ui/styles";
import { GENERATING_MS, GeneratingScreen } from "@/components/app/Discovery";
import { FONT_LABEL } from "@/lib/sites/style";
import type { SiteContent, TemplateId } from "@/lib/types";
import { BackButton } from "@/components/ui/BackButton";

/** Quatre formats du même site, composés pour ce commerce : on en choisit un. */
export function FormatChooser({ prospectId, name, template, contents, ai = false, generating = false, step = false }: { prospectId: string; name: string; template: TemplateId; contents: SiteContent[]; ai?: boolean; /** Écran « Nous générons votre site » avant les offres (compte sans abonnement). */ generating?: boolean; /** Première étape du parcours : le format choisi mène au choix du style (Signature, Studio, Immersif), sans créer le site tout de suite. */ step?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (zoom === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const choose = (i: number) => {
    setBusy(i);
    setError(false);
    if (step) {
      router.push(`/app/prospects/${prospectId}/demo?format=${i}`);
      return;
    }
    const wait = generating ? new Promise((r) => setTimeout(r, GENERATING_MS)) : Promise.resolve();
    Promise.all([createSite(prospectId, i), wait])
      .then(([r]) => router.replace(`/app/sites/${r.siteId}?nouvelle=1`))
      .catch(() => {
        setBusy(null);
        setError(true);
      });
  };

  if (generating && !step && busy !== null && !error) return <GeneratingScreen name={name} />;
  const label = (i: number) => (busy === i ? (step ? "Un instant…" : "Création…") : "Choisir ce format");

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <BackButton href={step ? `/app/prospects/${prospectId}` : `/app/prospects/${prospectId}/demo`} />
      {step ? (
        <p className="mt-4 flex items-center gap-2.5 text-sm font-semibold text-encre" data-etape="1">
          <span className="grid size-6 place-items-center rounded-full bg-encre text-xs font-bold text-ivoire">1</span>
          Choisissez le format du site
          <span className="font-normal text-encre/50">· étape 2 : Signature, Studio ou Immersif</span>
        </p>
      ) : (
        <p className="mt-4 text-sm font-semibold text-cuivre-800">Site sur mesure</p>
      )}
      <h1 className="mt-1 font-display text-3xl text-encre sm:text-4xl">Quatre formats pour {name}</h1>
      <p className="mt-2 max-w-2xl text-encre/60">
        {step
          ? "Quatre habillages composés pour ce commerce : couleur, typographie et accroche. Choisissez celui qui lui ressemble ; vous choisirez ensuite le style du site. Tout reste modifiable."
          : "Même niveau de finition, quatre mises en page différentes, composées pour ce commerce. Choisissez celle qui lui ressemble : tout reste modifiable ensuite."}
      </p>
      {!step && (
        <Link href={`/app/prospects/${prospectId}/demo`} data-to-gallery className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cuivre/30 bg-cuivre/10 px-4 py-3 text-sm">
          <span className="text-encre/80"><strong className="font-semibold text-encre">Parcours en deux étapes :</strong> le format, puis le style du site (Signature, Studio, Immersif).</span>
          <span className="font-semibold text-cuivre-800">Y revenir →</span>
        </Link>
      )}
      {ai && (
        <p className="mt-3 text-sm text-encre/60">
          Pour un site entièrement dessiné pour ce commerce :{" "}
          <Link href={`/app/prospects/${prospectId}/demo`} className="font-semibold text-cuivre-800 underline underline-offset-2">le faire concevoir de zéro</Link>
        </p>
      )}
      {error && <p className="mt-4 rounded-xl border border-alerte/30 bg-white px-4 py-3 text-sm font-semibold text-alerte">La création n&apos;a pas abouti. Réessayez.</p>}

      <ul className="mt-6 grid gap-5 lg:grid-cols-2" data-formats data-formats-etape={step ? "" : undefined}>
        {contents.map((c, i) => (
          <li key={i} className="overflow-hidden rounded-3xl border border-encre/10 bg-white shadow-[0_1px_2px_rgb(20_33_61/0.06)]">
            <button onClick={() => setZoom(i)} aria-label={`Voir le format ${i + 1} en grand`} className="group relative block w-full cursor-zoom-in text-left">
              <ScaledFrame width={1280} maxHeight={380} interactive={false}>
                <SiteRenderer template={template} content={c} hd={false} />
              </ScaledFrame>
              <span className="absolute right-3 bottom-3 rounded-full bg-encre/85 px-3 py-1.5 text-xs font-semibold text-ivoire opacity-0 transition group-hover:opacity-100">Voir en grand</span>
            </button>
            <div className="flex items-center gap-3 border-t border-encre/10 px-4 py-3.5">
              <span className="size-5 shrink-0 rounded-full ring-2 ring-white ring-offset-1 ring-offset-encre/15" style={{ background: c.style?.color }} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-encre">Format {i + 1}</p>
                <p className="truncate text-xs text-encre/55">{c.style ? FONT_LABEL[c.style.font] : ""} · « {c.title} »</p>
              </div>
              <button onClick={() => choose(i)} disabled={busy !== null} className={`${btn.copper} shrink-0 whitespace-nowrap`}>
                {label(i)}
              </button>
            </div>
          </li>
        ))}
      </ul>

      {zoom !== null && (
        <div className="fixed inset-0 z-50 flex flex-col bg-encre/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Format ${zoom + 1}`}>
          <div className="flex flex-wrap items-center gap-3 bg-white px-4 py-3 sm:px-6">
            <p className="grow font-semibold text-encre">Format {zoom + 1} · {name}</p>
            <div className="flex rounded-full border border-encre/15 p-0.5 text-xs font-semibold">
              {contents.map((_, i) => (
                <button key={i} aria-pressed={zoom === i} onClick={() => setZoom(i)} className={`rounded-full px-3 py-1.5 ${zoom === i ? "bg-encre text-ivoire" : "text-encre/60 hover:text-encre"}`}>{i + 1}</button>
              ))}
            </div>
            <button onClick={() => choose(zoom)} disabled={busy !== null} className={btn.copper}>{label(zoom)}</button>
            <button onClick={() => setZoom(null)} className={btn.ghost}>Fermer</button>
          </div>
          <div className="grow overflow-y-auto p-3 sm:p-6">
            <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <ScaledFrame key={zoom} width={1280}>
                <SiteRenderer template={template} content={contents[zoom]} />
              </ScaledFrame>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
