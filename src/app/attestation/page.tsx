import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PrintButton } from "@/components/formation/PrintButton";
import { cleanProgress, LESSONS, MODULES, totalMinutes } from "@/lib/formation";
import { getRepo } from "@/lib/session";

export const metadata: Metadata = { title: "Attestation de formation", robots: { index: false, follow: false } };

/** Attestation de réussite de la personne connectée, à imprimer ou à enregistrer en PDF. */
export default async function CertificatePage() {
  const { repo } = await getRepo();
  const { exam } = cleanProgress(await repo.getTraining().catch(() => null));
  if (!exam) redirect("/app/formation");
  const day = new Date(exam.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
  return (
    <main className="min-h-dvh bg-[#e9edf6] px-4 py-6 text-[#0b1230] print:bg-white print:p-0">
      <style>{"@media print { @page { size: A4 landscape; margin: 0; } }"}</style>
      <div className="no-print mx-auto mb-5 flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/app/formation" className="font-semibold text-[#0b1230] underline underline-offset-4">← Formation</Link>
        <PrintButton />
      </div>
      <article className="mx-auto flex max-w-5xl flex-col justify-between gap-10 border-[10px] border-[#0b1230] bg-white p-7 [print-color-adjust:exact] sm:aspect-[297/210] sm:p-14 print:max-w-none print:h-[209mm] print:p-14" data-attestation>
        <header className="flex items-baseline justify-between gap-4">
          <p className="font-display text-2xl">Websolt</p>
          <p className="text-sm text-[#0b1230]/70">Le {day}</p>
        </header>
        <div>
          <h1 className="text-lg text-[#0b1230]/75">Attestation de réussite</h1>
          <p className="mt-3 font-display text-4xl leading-tight break-words sm:text-6xl">{exam.name || "Titulaire du compte"}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed">a suivi la formation « Maîtriser la prospection et la vente » et réussi son examen final avec <strong>{exam.score} %</strong> de bonnes réponses.</p>
        </div>
        <footer className="flex flex-wrap items-end justify-between gap-4 border-t border-[#0b1230]/20 pt-5 text-sm text-[#0b1230]/75">
          <p>{MODULES.length} modules, {LESSONS.length} leçons, {Math.round(totalMinutes / 60)} heures de lecture environ</p>
          <p>Attestation interne à Websolt, sans valeur de diplôme ni de certification professionnelle.</p>
        </footer>
      </article>
    </main>
  );
}
