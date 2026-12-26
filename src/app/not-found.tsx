import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

/** Adresse inconnue : même habillage que le reste de Websolt. */
export default function NotFound() {
  return (
    <main className="dv-cosmos grid min-h-dvh place-items-center px-5 py-10 font-ui">
      <div className="w-full max-w-md">
        <Logo />
        <h1 className="mt-8 text-3xl tracking-tight text-white">Page introuvable</h1>
        <p className="mt-3 text-[#a0a6b1]">Cette adresse n&apos;existe pas ou n&apos;est plus disponible.</p>
        <Link href="/" className="mt-6 inline-block rounded-lg border border-[#ffffff]/12 bg-[#15171a] px-4 py-2 text-sm font-medium hover:border-[#ffffff]/25">Retour à l&apos;accueil</Link>
      </div>
    </main>
  );
}
