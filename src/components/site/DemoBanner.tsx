import Link from "next/link";

export function DemoBanner({ text, back = false }: { text: string; back?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-[#0a0a0a] px-4 py-2 text-xs font-medium text-[#fff] [font-family:var(--font-suisse),Helvetica,Arial,sans-serif]">
      <span className="flex min-w-0 items-center gap-2">
        <span className="size-2.5 shrink-0 bg-[#2a63d6]" aria-hidden />
        <span className="truncate">{text}</span>
      </span>
      {back ? (
        <Link href="/#exemples" className="shrink-0 font-semibold text-[#fff] underline underline-offset-4 hover:text-[#9dbcfa]">← Retour</Link>
      ) : (
        <span className="hidden shrink-0 text-[#fff]/70 sm:block">Réalisé avec Websolt</span>
      )}
    </div>
  );
}
