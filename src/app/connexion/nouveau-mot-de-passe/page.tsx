import type { Metadata } from "next";
import { redirect } from "next/navigation";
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
    <div className="ws-d grid min-h-dvh bg-ivoire font-ui">
      <div className="flex flex-col px-[var(--marge)] py-5">
        <Logo className="h-7" />
        <div className="my-auto w-full max-w-3xl [&_form]:max-w-xl py-12">
          <h1 className="text-encre">Nouveau mot de passe</h1>
          <p className="mt-6 mb-10 max-w-xl text-xl leading-snug text-encre/80">Choisissez le mot de passe que vous utiliserez désormais pour {data.user.email}.</p>
          <NewPasswordForm askCurrent={false} then="app" />
        </div>
      </div>
    </div>
  );
}
