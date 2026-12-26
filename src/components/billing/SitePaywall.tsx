"use client";

import { useEffect } from "react";
import { OfferCards } from "@/components/billing/OfferCards";
import { SiteRenderer } from "@/components/templates";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import type { Plan } from "@/lib/billing/plans";
import type { Promo } from "@/lib/billing/promo";
import type { SiteContent, TemplateId } from "@/lib/types";
import { BackButton } from "@/components/ui/BackButton";

/** Clé du site en attente d'abonnement, gardée dans le navigateur pour y revenir après l'inscription, la connexion ou le paiement. */
export const PENDING_SITE_KEY = "websolt:site-en-attente";

export interface PaywallOffers {
  plans: Plan[];
  ready: boolean;
  promo: Promo | null;
}

/**
 * Site prêt, compte sans abonnement : l'aperçu (déjà illisible, envoyé ainsi par le serveur) est flouté en arrière-plan
 * et les offres s'ouvrent au premier plan, sur le même écran.
 */
export function SitePaywall({
  offers,
  siteId,
  name,
  template,
  content,
  message = null,
  backHref = "/app/modeles",
}: {
  offers: PaywallOffers;
  siteId: string;
  name: string;
  template: TemplateId;
  /** Contenu illisible (faux textes, miniatures) ; null : fond d'ambiance seul. */
  content: SiteContent | null;
  message?: string | null;
  backHref?: string;
}) {
  useEffect(() => {
    try {
      localStorage.setItem(PENDING_SITE_KEY, siteId);
    } catch {
      /* navigation privée : le site reste retrouvable depuis l'application */
    }
  }, [siteId]);
  const model = content?.model;
  const demoHref = model ? `/modeles/${model.trade}/${model.variant}` : "/exemples";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ivoire-200" role="dialog" aria-modal="true" aria-labelledby="paywall-title" data-paywall={siteId}>
      {/* L'aperçu flouté du site généré, en arrière-plan */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" data-apercu-floute>
        {content ? (
          <div className="absolute inset-[-4%] scale-105 opacity-70 blur-[18px] saturate-125">
            <ScaledFrame width={1280} interactive={false}>
              <SiteRenderer template={template} content={content} hd={false} />
            </ScaledFrame>
          </div>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,#a9c4ff88,transparent_60%),radial-gradient(ellipse_at_80%_80%,#ffd3b588,transparent_55%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ivoire-200/75 via-ivoire-200/85 to-ivoire-200/95" />
        <div className="pw-stars absolute inset-0 opacity-60" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 sm:pt-12">
        <BackButton href={backHref} />
        <header className="mx-auto mt-6 max-w-2xl text-center">
          <p className="mx-auto mb-4 w-fit rounded-full bg-sauge-100 px-3 py-1 text-xs font-semibold text-sauge">✓ Site généré · <span className="inline-block blur-[4px] select-none" aria-label="le commerce choisi">{name}</span></p>
          <h1 id="paywall-title" className="text-[clamp(2rem,5vw,3.1rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-encre">Votre site est prêt</h1>
          <p className="mt-4 text-base leading-relaxed text-encre-700 sm:text-lg">
            Choisissez votre abonnement pour afficher votre site et accéder à la génération de sites, aux prospects et au CRM selon votre formule.
          </p>
          {message && <p className="mt-5 rounded-2xl bg-amber-100 px-4 py-3 text-sm text-amber-900" role="status" data-paywall-message>{message}</p>}
        </header>

        <div className="mt-12">
          <OfferCards plans={offers.plans} ready={offers.ready} promo={offers.promo} context="paywall" demoHref={demoHref} siteId={siteId} />
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-encre-600">
          Prix TTC. Votre site reste enregistré : vous le retrouverez tel quel après votre abonnement, sans nouvelle génération.{" "}
          {!offers.ready && "Les abonnements ouvrent prochainement. "}
          <a href="/conditions#credits" className="underline underline-offset-4 hover:text-encre">Conditions d&apos;utilisation</a>
        </p>
      </div>
    </div>
  );
}
