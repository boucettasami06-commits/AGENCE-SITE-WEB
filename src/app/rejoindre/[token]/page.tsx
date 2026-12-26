import { Decor } from "@/components/verre/Decor";
import type { Metadata } from "next";
import Link from "next/link";
import { JoinForm } from "@/components/app/JoinForm";
import { Logo } from "@/components/ui/Logo";
import { supabaseEnabled } from "@/lib/config";
import { supabasePublic } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Rejoindre une équipe", robots: { index: false } };

export default async function JoinPage({ params }: PageProps<"/rejoindre/[token]">) {
  const { token } = await params;
  let team: { name: string; members: number } | null = null;
  if (supabaseEnabled() && /^[a-f0-9]{32}$/.test(token)) {
    const { data } = await supabasePublic().rpc("team_preview", { p_token: token });
    team = (data as { name: string; members: number }[] | null)?.[0] ?? null;
  }
  return (
    <main className="wc vr-jour grid min-h-dvh place-items-center px-5 py-10 text-white">
      <Decor />
      <div className="w-full max-w-md">
        <Logo clair />
        {team ? (
          <>
            <h1 className="mt-8 text-3xl leading-tight font-bold tracking-tight">Rejoindre « {team.name} »</h1>
            <p className="mt-3 text-white/60">
              {team.members} membre{team.members > 1 ? "s" : ""} déjà dans l&apos;équipe. Indiquez votre prénom : votre espace de prospection s&apos;ouvre tout de suite.
            </p>
            <JoinForm token={token} />
          </>
        ) : (
          <>
            <h1 className="mt-8 text-3xl font-bold tracking-tight">Lien d&apos;invitation introuvable</h1>
            <p className="mt-3 text-white/60">Ce lien n&apos;est plus valable. Demandez-en un nouveau au responsable de votre équipe.</p>
            <Link href="/" className="mt-6 inline-block rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold hover:border-white/50">Retour à l&apos;accueil</Link>
          </>
        )}
      </div>
    </main>
  );
}
