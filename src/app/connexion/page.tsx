import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/app/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { btn } from "@/components/ui/styles";
import { supabaseEnabled } from "@/lib/config";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Connexion" };

export default async function Connexion({ searchParams }: PageProps<"/connexion">) {
  const session = await getSession();
  if (session && !session.demo) redirect("/app");
  const { erreur } = await searchParams;
  const enabled = supabaseEnabled();
  return (
    <div className="dv-night grid min-h-screen lg:grid-cols-2">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="m-auto w-full max-w-sm py-12">
          <h1 className="font-display text-4xl text-encre">Bon retour.</h1>
          <p className="mt-2 text-encre/60">Connectez-vous pour retrouver vos prospects et vos démos.</p>
          {erreur === "anonyme" && (
            <p className="mt-6 rounded-xl bg-cuivre-100 p-3 text-sm text-cuivre-800">
              Le mode démo nécessite d&apos;activer les connexions anonymes dans Supabase (Authentication → Sign In / Providers → Anonymous).
            </p>
          )}
          {erreur === "google" && (
            <p role="alert" className="mt-6 rounded-xl bg-alerte/10 p-3 text-sm text-alerte">
              La connexion avec Google n&apos;est pas encore activée sur ce site. Utilisez votre e-mail en attendant.
            </p>
          )}
          {erreur === "lien" && (
            <p role="alert" className="mt-6 rounded-xl bg-alerte/10 p-3 text-sm text-alerte">
              Ce lien n&apos;est plus valable (déjà utilisé ou expiré). Connectez-vous, ou créez de nouveau votre compte pour recevoir un nouveau lien.
            </p>
          )}
          {erreur === "fournisseur" && (
            <p role="alert" className="mt-6 rounded-xl bg-alerte/10 p-3 text-sm text-alerte">
              La connexion avec Google n&apos;a pas abouti de notre côté. Réessayez dans un instant, ou connectez-vous avec votre e-mail.
            </p>
          )}
          {erreur === "trop" && (
            <p role="alert" className="mt-6 rounded-xl bg-alerte/10 p-3 text-sm text-alerte">
              Plusieurs espaces de démonstration ont déjà été ouverts depuis votre connexion. Réessayez dans une heure, ou créez votre compte.
            </p>
          )}
          {erreur === "refus" && (
            <p role="alert" className="mt-6 rounded-xl bg-alerte/10 p-3 text-sm text-alerte">La connexion a été annulée. Vous pouvez réessayer.</p>
          )}
          {enabled ? (
            <LoginForm />
          ) : (
            <div className="mt-8 rounded-2xl border border-encre/10 bg-white p-5 text-sm leading-relaxed text-encre/70">
              <p className="font-semibold text-encre">Comptes désactivés sur cette installation</p>
              <p className="mt-2">
                Les comptes utilisateurs reposent sur Supabase. Renseignez <code className="rounded bg-ivoire-200 px-1">NEXT_PUBLIC_SUPABASE_URL</code> et{" "}
                <code className="rounded bg-ivoire-200 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (voir le README). En attendant, l&apos;espace de démo
                fonctionne avec un stockage local.
              </p>
            </div>
          )}
          <div className="mt-8 border-t border-encre/10 pt-6">
            <a href="/demo" className={`${btn.ghost} w-full`}>Essayer avec des données de démo</a>
          </div>
        </div>
      </div>
      <div className="relative hidden lg:block">
        <img src="/photos/coiffure-salon.jpg" alt="Salon de coiffure" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-encre-900/80 via-encre-900/10" />
        <blockquote className="absolute right-12 bottom-12 left-12 font-display text-3xl leading-snug text-white">
          « Le commerçant ouvre le lien, voit son nom, ses horaires, sa vitrine. La conversation commence autrement. »
        </blockquote>
      </div>
    </div>
  );
}
