"use client";

import Link from "next/link";
import { useEffect } from "react";
import { OfferCards } from "@/components/billing/OfferCards";
import { SiteRenderer } from "@/components/templates";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import type { Plan } from "@/lib/billing/plans";
import type { Promo } from "@/lib/billing/promo";
import type { SiteContent, TemplateId } from "@/lib/types";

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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#04050c]" role="dialog" aria-modal="true" aria-labelledby="paywall-title" data-paywall={siteId}>
      {/* L'aperçu flouté du site généré, en arrière-plan */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" data-apercu-floute>
        {content ? (
          <div className="absolute inset-[-4%] scale-105 opacity-70 blur-[18px] saturate-125">
            <ScaledFrame width={1280} interactive={false}>
              <SiteRenderer template={template} content={content} hd={false} />
            </ScaledFrame>
          </div>
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#3b4cff55,transparent_60%),radial-gradient(ellipse_at_70%_80%,#8b5cff44,transparent_55%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#04050c]/30 via-[#060a1f]/70 to-[#04050c]/95" />
        <div className="pw-stars absolute inset-0 opacity-60" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 sm:pt-12">
        <Link href={backHref} className="text-sm font-semibold text-white/60 hover:text-white">← Retour</Link>
        <header className="mx-auto mt-6 max-w-2xl text-center">
          <p className="mx-auto mb-4 w-fit rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-300/40">✓ Site généré · <span className="inline-block blur-[4px] select-none" aria-label="le commerce choisi">{name}</span></p>
          <h1 id="paywall-title" className="text-[clamp(2rem,5vw,3.1rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance text-white">Votre site est prêt</h1>
          <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
            Choisissez votre abonnement pour afficher votre site et accéder à la génération de sites, aux prospects et au CRM selon votre formule.
          </p>
          {message && <p className="mt-5 rounded-2xl bg-amber-300/15 px-4 py-3 text-sm text-amber-100 ring-1 ring-amber-200/40" role="status" data-paywall-message>{message}</p>}
        </header>

        <div className="mt-12">
          <OfferCards plans={offers.plans} ready={offers.ready} promo={offers.promo} context="paywall" demoHref={demoHref} siteId={siteId} />
        </div>

        <p className="mt-8 text-center text-xs leading-relaxed text-white/55">
          Prix TTC. Votre site reste enregistré : vous le retrouverez tel quel après votre abonnement, sans nouvelle génération.{" "}
          {!offers.ready && "Les abonnements ouvrent prochainement. "}
          <a href="/conditions#credits" className="underline underline-offset-4 hover:text-white">Conditions d&apos;utilisation</a>
        </p>
      </div>
    </div>
  );
}
