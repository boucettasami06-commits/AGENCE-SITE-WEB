import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export function DemoBanner({ text, back = false }: { text: string; back?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#a3a9dc]/20 bg-[#0c1022] px-4 py-2 text-xs text-[#d5d8f0]">
      <span className="flex min-w-0 items-center gap-2">
        <LogoMark className="h-5 w-5 shrink-0" />
        <span className="truncate">{text}</span>
      </span>
      {back ? (
        <Link href="/#exemples" className="shrink-0 font-semibold text-[#b9adff] hover:text-white">← Retour</Link>
      ) : (
        <span className="hidden shrink-0 text-[#a3a9c9] sm:block">Réalisé avec Websolt</span>
      )}
    </div>
  );
}
