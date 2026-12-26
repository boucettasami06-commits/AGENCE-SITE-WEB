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
    <main className="ws-d ws-inverse grid min-h-dvh content-center bg-ivoire px-[var(--marge)] py-10 font-ui text-white">
      <div className="w-full max-w-3xl [&_form]:max-w-md">
        <Logo />
        {team ? (
          <>
            <h1 className="mt-10 text-balance">Rejoindre « {team.name} »</h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              {team.members} membre{team.members > 1 ? "s" : ""} déjà dans l&apos;équipe. Indiquez votre prénom : votre espace de prospection s&apos;ouvre tout de suite.
            </p>
            <JoinForm token={token} />
          </>
        ) : (
          <>
            <h1 className="mt-10 text-balance">Lien d&apos;invitation introuvable</h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">Ce lien n&apos;est plus valable. Demandez-en un nouveau au responsable de votre équipe.</p>
            <Link href="/" className="mt-6 inline-block border border-white px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white hover:text-ivoire">Retour à l&apos;accueil</Link>
          </>
        )}
      </div>
    </main>
  );
}
