import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="dv-clean dv-public grid min-h-dvh place-items-center px-6 text-center font-ui">
      <div>
        <Link href="/" aria-label="Websolt" className="inline-block"><Logo light={false} /></Link>
        <p className="mt-10 text-sm font-medium text-encre-500">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-encre">Page introuvable</h1>
        <Link href="/" className="mt-7 inline-flex rounded-lg bg-cuivre px-4 py-2.5 text-sm font-semibold text-white">Accueil</Link>
      </div>
    </main>
  );
}
