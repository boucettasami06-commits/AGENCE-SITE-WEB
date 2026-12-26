import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export function DemoBanner({ text, back = false }: { text: string; back?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#16181d]/8 bg-[#fafaf9] px-4 py-2 font-ui text-xs text-[#4a4e59]">
      <span className="flex min-w-0 items-center gap-2">
        <LogoMark className="h-5 w-5 shrink-0" />
        <span className="truncate">{text}</span>
      </span>
      {back ? (
        <Link href="/#exemples" className="shrink-0 font-semibold text-[#2450ad] hover:underline">← Retour</Link>
      ) : (
        <span className="hidden shrink-0 text-[#686c76] sm:block">Réalisé avec Websolt</span>
      )}
    </div>
  );
}
