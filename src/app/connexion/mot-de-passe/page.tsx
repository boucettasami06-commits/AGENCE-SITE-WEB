import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/components/app/PasswordForms";
import { Logo } from "@/components/ui/Logo";
import { supabaseEnabled } from "@/lib/config";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPassword() {
  if (!supabaseEnabled()) redirect("/connexion");
  return (
    <div className="ws-d grid min-h-dvh bg-ivoire font-ui">
      <div className="flex flex-col px-[var(--marge)] py-5">
        <Logo className="h-7" />
        <div className="my-auto w-full max-w-3xl [&_form]:max-w-md py-12">
          <h1 className="text-encre">Mot de passe oublié</h1>
          <p className="mt-6 max-w-xl text-xl leading-snug text-encre/80">Indiquez l&apos;e-mail de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.</p>
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}
