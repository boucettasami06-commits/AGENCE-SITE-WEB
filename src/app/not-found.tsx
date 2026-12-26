import Link from "next/link";
import { Ciel } from "@/components/galactic/Ciel";
import { Logo } from "@/components/ui/Logo";

/** Adresse introuvable : même habillage que le reste de Websolt. */
export default function NotFound() {
  return (
    <main className="dv-cosmos gx grid min-h-dvh content-center justify-items-center px-5 text-center font-ui">
      <title>Page introuvable – Websolt</title>
      <Ciel />
      <Logo light />
      <h1 className="mt-8 text-3xl leading-tight sm:text-4xl">Page introuvable</h1>
      <p className="mt-3 max-w-md text-[#bcc1e0]">Cette adresse n&apos;existe pas ou n&apos;est plus disponible.</p>
      <Link href="/" className="gx-cta mt-8">Accueil</Link>
    </main>
  );
}
