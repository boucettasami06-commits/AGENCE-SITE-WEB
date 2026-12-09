import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

export function DemoBanner({ text, back = false }: { text: string; back?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-encre px-4 py-2 text-xs text-ivoire/85">
      <span className="flex min-w-0 items-center gap-2">
        <LogoMark className="h-5 w-5 shrink-0" />
        <span className="truncate">{text}</span>
      </span>
      {back ? (
        <Link href="/#exemples" className="shrink-0 font-semibold text-cuivre-300 hover:text-ivoire">← Retour</Link>
      ) : (
        <span className="hidden shrink-0 text-ivoire/50 sm:block">Réalisé avec Devanto</span>
      )}
    </div>
  );
}
