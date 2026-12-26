import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { btn } from "@/components/ui/styles";
import { lockedFeature } from "@/lib/billing/server";
import type { Feature } from "@/lib/billing/plans";
import { getRepo } from "@/lib/session";

type Lock = NonNullable<Awaited<ReturnType<typeof lockedFeature>>>;

/** Fonctionnalité non incluse dans l'offre du compte (null si accessible, offres non lancées ou démo). */
export async function pageLock(feature: Feature): Promise<Lock | null> {
  const { session, repo } = await getRepo();
  return lockedFeature(repo, session, feature);
}

/**
 * Écran d'une fonctionnalité verrouillée : à quoi elle sert, quelle offre l'ouvre, et un lien vers les offres.
 * L'aperçu est une illustration neutre (aucune donnée réelle ni fonction simulée).
 */
export function LockedFeature({ label, what, plan, required, subscribed }: Lock) {
  return (
    <main className="mx-auto max-w-4xl px-5 py-8 lg:px-10" data-verrouille>
      <h1 className="font-display text-3xl text-encre">{label}</h1>
      <div className="relative mt-6 overflow-hidden rounded-2xl border border-encre/10 bg-white">
        <div aria-hidden className="pointer-events-none grid gap-3 p-6 opacity-60 blur-[3px] select-none">
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-20 rounded-xl bg-encre/8" />)}
          </div>
          <div className="h-40 rounded-xl bg-encre/6" />
          {[0, 1, 2].map((i) => <div key={i} className="h-6 rounded-lg bg-encre/6" />)}
        </div>
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="max-w-md rounded-2xl border border-encre/10 bg-white/95 p-6 text-center shadow-lg">
            <p className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-encre/[0.05] text-encre-600" aria-hidden><Icon name="lock" className="h-5 w-5" /></p>
            <p className="mt-2 text-sm text-encre/75">{what}</p>
            <p className="mt-3 font-semibold text-encre" data-offre-requise>
              {required ? `Inclus à partir de l'offre ${required}.` : "Non disponible dans les offres actuelles."}
              {subscribed && <span className="block text-sm font-normal text-encre/60">Votre offre actuelle : {plan}.</span>}
            </p>
            <Link href="/offres" className={`${btn.copper} mt-4`}>{subscribed ? "Changer d'offre" : "Voir les offres"}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
