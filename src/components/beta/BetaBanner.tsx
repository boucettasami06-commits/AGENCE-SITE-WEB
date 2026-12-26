import Link from "next/link";
import { ReturnButton } from "./BetaPanel";

const NAME = { starter: "Starter", pro: "Pro", business: "Business" } as const;

/** Bandeau permanent d'un compte de test : on sait toujours qu'on n'est pas dans un vrai compte, et comment en sortir. */
export function BetaBanner({ profile, canReturn }: { profile: keyof typeof NAME; canReturn: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#9580ff]/40 bg-[#211d4e] px-5 py-2.5 text-sm text-white" data-beta-bandeau={profile}>
      <p>
        <strong>Compte de test {NAME[profile]}</strong>
        <span className="text-white/75"> · environnement bêta : données fictives, paiements simulés, aucun e-mail réel.</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/app/beta" className="rounded-full px-3 py-1 font-semibold ring-1 ring-white/40 transition hover:bg-white/10">Panneau bêta</Link>
        {canReturn && <ReturnButton className="rounded-full bg-[#7657ff] px-3 py-1 font-semibold text-white transition hover:bg-[#8569ff] disabled:opacity-60" />}
      </div>
    </div>
  );
}
