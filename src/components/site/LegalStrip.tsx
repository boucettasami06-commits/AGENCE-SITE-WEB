/** Liens légaux d'un site en ligne, sous le site : mentions légales et confidentialité. */
export function LegalStrip({ base, name }: { base: string; name: string }) {
  return (
    <nav aria-label="Informations légales" data-liens-legaux className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-[#0f1115] px-5 py-3 text-xs text-white/55">
      <span>© {new Date().getFullYear()} {name}</span>
      <a href={`${base}/mentions-legales`} className="underline-offset-4 hover:text-white hover:underline">Mentions légales</a>
      <a href={`${base}/confidentialite`} className="underline-offset-4 hover:text-white hover:underline">Confidentialité</a>
    </nav>
  );
}
