import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { NewPasswordForm } from "@/components/app/PasswordForms";
import { Logo } from "@/components/ui/Logo";
import { recentRecovery } from "@/lib/account";
import { supabaseEnabled } from "@/lib/config";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

/** Arrivée depuis le lien « mot de passe oublié » : la session est ouverte, il reste à choisir le nouveau mot de passe. */
export default async function NewPassword() {
  if (!supabaseEnabled()) redirect("/connexion");
  const db = await supabaseServer();
  const { data } = await db.auth.getUser();
  if (!data.user || data.user.is_anonymous) redirect("/connexion?erreur=lien");
  // Sans lien récent, le changement se fait depuis « Mon compte », avec l'ancien mot de passe.
  if (!(await recentRecovery(db))) redirect("/app/entreprise#mot-de-passe");
  return (
    <div className="dv-night grid min-h-screen">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="m-auto w-full max-w-md py-12">
          <h1 className="font-display text-4xl text-encre">Nouveau mot de passe</h1>
          <p className="mt-2 mb-8 text-encre/60">Choisissez le mot de passe que vous utiliserez désormais pour {data.user.email}.</p>
          <NewPasswordForm askCurrent={false} then="app" />
        </div>
      </div>
    </div>
  );
}
