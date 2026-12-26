"use client";

import { SiteRenderer } from "@/components/templates";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import type { SiteContent, TemplateId } from "@/lib/types";

export interface GenPreview {
  locked: boolean;
  template: TemplateId;
  content: SiteContent | null;
  name: string;
}

/** Étapes réelles : création du site par le serveur, réception de son aperçu, chargement de ses photos. */
export const GEN_STEPS = ["Préparation de la structure", "Création du design", "Finalisation du site"] as const;

/**
 * Écran d'attente de la génération. Chaque étape ne se coche qu'à l'événement réel correspondant.
 * Avant la réponse du serveur, l'image montrée est la vignette du modèle choisi, présentée comme une illustration ;
 * ensuite, c'est l'aperçu du site généré (flouté s'il est réservé aux abonnés).
 */
export function GenerationScreen({
  step,
  trade,
  variant,
  modelLabel,
  preview,
  error,
  onRetry,
  onClose,
}: {
  /** Nombre d'étapes terminées (0 à 3). */
  step: number;
  trade: string;
  variant: string;
  modelLabel: string;
  preview: GenPreview | null;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
}) {
  const sharp = step >= 3 && preview && !preview.locked;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="gen-title" data-generation>
      <div className="pw-stars pointer-events-none fixed inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-5 py-10">
        <h2 id="gen-title" className="text-center text-2xl font-semibold text-encre sm:text-3xl">
          {error ? "La génération n'a pas abouti" : step >= 3 ? "Votre site est prêt" : "Génération de votre site…"}
        </h2>

        <figure className="mx-auto mt-7 w-full max-w-xl">
          <div className={`relative aspect-[16/10] overflow-hidden rounded-2xl bg-ivoire-200 ring-1 ring-encre/12 ${!preview && !error ? "gen-scan" : ""}`}>
            {preview?.content ? (
              <div className={`transition-[filter] duration-700 ${sharp ? "" : step >= 2 ? "blur-[10px]" : "blur-[16px]"}`} data-gen-apercu>
                <ScaledFrame width={1280} maxHeight={520} interactive={false}>
                  <SiteRenderer template={preview.template} content={preview.content} hd={false} />
                </ScaledFrame>
              </div>
            ) : (
              <img src={`/modeles/vignettes/${trade}-${variant}.webp`} alt="" className="h-full w-full object-cover object-top opacity-80" data-gen-illustration />
            )}
          </div>
          <figcaption className="mt-2 text-center text-xs text-encre-500">
            {preview?.content
              ? preview.locked
                ? "Aperçu de votre site, flouté jusqu'à l'abonnement"
                : "Aperçu de votre site"
              : `Illustration : le modèle ${modelLabel}, avec son commerce fictif de démonstration`}
          </figcaption>
        </figure>

        <ol className="mx-auto mt-7 w-full max-w-sm space-y-2.5" data-gen-etapes>
          {GEN_STEPS.map((label, i) => {
            const done = step > i;
            const current = step === i && !error;
            return (
              <li key={label} className={`flex items-center gap-3 text-sm ${done ? "text-encre" : current ? "text-encre" : "text-encre-500"}`} data-etape={i} data-faite={done ? "" : undefined}>
                <span
                  aria-hidden
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    done ? "bg-sauge text-white" : current ? "animate-pulse bg-cuivre text-white" : error && step === i ? "bg-rose-500 text-white" : "bg-encre/[0.05]"
                  }`}
                >
                  {done ? "✓" : error && step === i ? "!" : i + 1}
                </span>
                {label}
                {current && <span className="sr-only"> (en cours)</span>}
              </li>
            );
          })}
        </ol>

        {error && (
          <div className="mx-auto mt-7 w-full max-w-md text-center" data-gen-erreur>
            <p role="alert" className="rounded-2xl bg-alerte/8 px-4 py-3 text-sm text-alerte ring-1 ring-alerte/20">{error}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={onRetry} className="rounded-lg bg-cuivre px-5 py-2.5 text-sm font-semibold text-white" data-gen-reessayer>Réessayer</button>
              <button type="button" onClick={onClose} className="rounded-lg px-5 py-2.5 text-sm font-semibold text-encre ring-1 ring-encre/12">Modifier les informations</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
