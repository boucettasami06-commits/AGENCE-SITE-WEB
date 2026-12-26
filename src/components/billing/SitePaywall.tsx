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
    <div className="ws-inverse fixed inset-0 z-50 overflow-y-auto bg-ivoire" role="dialog" aria-modal="true" aria-labelledby="paywall-title" data-paywall={siteId}>
      {/* L'aperçu flouté du site généré, en arrière-plan */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" data-apercu-floute>
        {content ? (
          <div className="absolute inset-[-4%] scale-105 opacity-70 blur-[18px] saturate-125">
            <ScaledFrame width={1280} interactive={false}>
              <SiteRenderer template={template} content={content} hd={false} />
            </ScaledFrame>
          </div>
        ) : (
          <div className="absolute inset-0 bg-ivoire-200" />
        )}
        <div className="absolute inset-0 bg-ivoire/90" />
      </div>

      <div className="relative w-full px-[var(--marge)] pt-6 pb-20">
        <BackButton href={backHref} tone="clair" />
        <header className="mt-10 max-w-3xl">
          <p className="mb-4 w-fit py-1 text-sm font-semibold text-emerald-200">✓ Site généré · <span className="inline-block blur-[4px] select-none" aria-label="le commerce choisi">{name}</span></p>
          <h1 id="paywall-title" className="text-white">Votre site est prêt</h1>
          <p className="mt-6 max-w-2xl text-xl leading-snug text-white/85">
            Choisissez votre abonnement pour afficher votre site et accéder à la génération de sites, aux prospects et au CRM selon votre formule.
          </p>
          {message && <p className="mt-5 border-l-4 border-ciel pl-4 text-[15px] text-white" role="status" data-paywall-message>{message}</p>}
        </header>

        <div className="mt-12">
          <OfferCards plans={offers.plans} ready={offers.ready} promo={offers.promo} context="paywall" demoHref={demoHref} siteId={siteId} />
        </div>

        <p className="mt-8 max-w-3xl text-[13px] leading-relaxed text-white/75">
          Prix TTC. Votre site reste enregistré : vous le retrouverez tel quel après votre abonnement, sans nouvelle génération.{" "}
          {!offers.ready && "Les abonnements ouvrent prochainement. "}
          <a href="/conditions#credits" className="underline underline-offset-4 hover:text-white">Conditions d&apos;utilisation</a>
        </p>
      </div>
    </div>
  );
}
