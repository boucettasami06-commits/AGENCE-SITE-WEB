import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

/** Adresse inconnue : la même information que la page d'origine, en français et dans l'habillage de Websolt. */
export default function NotFound() {
  return (
    <main className="ws-d flex min-h-dvh flex-col bg-ivoire px-[var(--marge)] py-5 font-ui text-encre">
      <title>Page introuvable</title>
      <Logo className="h-7" />
      <h1 className="ws-libre mt-auto text-[clamp(7rem,30vw,26rem)] leading-[0.8] font-semibold tracking-[-0.07em]">404</h1>
      <div className="mt-8 mb-6 flex flex-wrap items-baseline justify-between gap-4 border-t border-encre pt-4 text-xl font-semibold tracking-[-0.02em]">
        <p>Page introuvable.</p>
        <Link href="/" className="text-cuivre-800 underline-offset-4 hover:underline">Accueil</Link>
      </div>
    </main>
  );
}
