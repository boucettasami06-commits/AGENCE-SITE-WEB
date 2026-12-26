import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GalaxyBackdrop } from "@/components/landing/GalaxyBackdrop";
import { ForgotPasswordForm } from "@/components/app/PasswordForms";
import { Logo } from "@/components/ui/Logo";
import { supabaseEnabled } from "@/lib/config";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPassword() {
  if (!supabaseEnabled()) redirect("/connexion");
  return (
    <div className="dv-night grid min-h-screen">
      <GalaxyBackdrop fixed dim className="z-[-1]" />
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="m-auto w-full max-w-sm py-12">
          <h1 className="font-display text-4xl text-encre">Mot de passe oublié</h1>
          <p className="mt-2 text-encre/60">Indiquez l&apos;e-mail de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.</p>
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}
