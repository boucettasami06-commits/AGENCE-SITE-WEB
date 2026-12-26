import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export function DemoBanner({ text, back = false }: { text: string; back?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#ffffff]/8 bg-[#101114] px-4 py-2 text-xs text-[#cfd3db]">
      <span className="flex min-w-0 items-center gap-2">
        <LogoMark className="h-5 w-5 shrink-0" />
        <span className="truncate">{text}</span>
      </span>
      {back ? (
        <Link href="/#exemples" className="shrink-0 font-semibold text-[#a9c3ff] hover:text-[#fff]">← Retour</Link>
      ) : (
        <span className="hidden shrink-0 text-[#a0a6b1] sm:block">Réalisé avec Websolt</span>
      )}
    </div>
  );
}
