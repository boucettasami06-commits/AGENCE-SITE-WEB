import type { ReactNode } from "react";

/**
 * Aperçu légèrement flouté de la page des scripts, derrière un message (« Bientôt disponible » ou offre requise).
 * Tout est écrit pour l'illustration : aucun script de la bibliothèque n'est lu ni envoyé, un flou se retire facilement.
 */
const ROWS = [
  ["Barbier : une première prise de contact", "1 min 20", ["Appel", "Facile", "Rendez-vous obtenu"]],
  ["Restaurant : rappeler au bon moment", "1 min 05", ["Appel", "Moyen", "Rappel fixé"]],
  ["Fleuriste : présenter la page", "2 min 10", ["Présentation de maquette", "Facile", "Accord rapide"]],
  ["Plombier : un client pressé", "55 s", ["Appel", "Difficile", "Refus"]],
  ["Hôtel : ouvrir la conversation", "1 min 45", ["Appel", "Moyen", "Rendez-vous obtenu"]],
] as const;
const SAY = ["Bonjour, je vous appelle au sujet de votre commerce.", "Vous avez deux minutes devant vous ?", "Je vous montre la page, et vous me dites ce que vous en pensez."];

export function ScriptsTeaser({ mode, children }: { mode: "bientot" | "offre"; children: ReactNode }) {
  return (
    <div className="relative mt-6 overflow-hidden rounded-3xl" data-scripts-apercu={mode} {...(mode === "offre" ? { "data-verrouille": "" } : { "data-scripts-bientot": "" })}>
      <div aria-hidden inert className="pointer-events-none grid gap-5 p-1 blur-[2.5px] select-none lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4">
          <div className="flex gap-2">{["Scripts à lire", "Méthodes et réponses"].map((t, i) => <span key={t} className={`rounded-full px-4 py-2 text-sm font-semibold ${i ? "text-encre/80 ring-1 ring-encre/20" : "bg-encre text-ivoire"}`}>{t}</span>)}</div>
          <div className="flex flex-wrap gap-3">{["Métier, objection…", "Tous les métiers", "Tous les résultats"].map((t, i) => <span key={t} className={`rounded-xl border border-encre/15 bg-white px-3.5 py-2.5 text-sm text-encre/60 ${i ? "" : "min-w-44 flex-1"}`}>{t}</span>)}</div>
          <div className="divide-y divide-encre/10 rounded-2xl border border-encre/10 bg-white">
            {ROWS.map(([title, time, tags]) => (
              <div key={title} className="px-4 py-4 sm:px-5">
                <p className="flex items-baseline justify-between gap-4"><span className="text-[17px] font-semibold text-encre">{title}</span><span className="shrink-0 text-sm text-encre/65">{time}</span></p>
                <p className="mt-2 flex flex-wrap gap-1.5">{tags.map((t) => <span key={t} className="rounded-full bg-encre/10 px-2.5 py-0.5 text-sm text-encre/85">{t}</span>)}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="hidden flex-col gap-6 rounded-2xl border border-encre/10 bg-white p-7 lg:flex">
          <div className="h-1.5 overflow-hidden rounded-full bg-encre/10"><div className="h-full w-1/3 rounded-full bg-cuivre" /></div>
          {SAY.map((t, i) => <p key={t} className={`text-2xl leading-snug font-semibold ${i ? "text-encre/45" : "text-encre"}`}>{t}</p>)}
          <div className="mt-auto flex gap-3"><span className="flex-1 rounded-2xl bg-encre/10 py-4 text-center font-semibold text-encre/70">Précédente</span><span className="flex-1 rounded-2xl bg-cuivre py-4 text-center font-semibold text-white">Suivante</span></div>
        </div>
      </div>
      <div className="absolute inset-0 flex items-start justify-center px-4 pt-24 sm:pt-32">
        <section className="w-full max-w-md rounded-3xl p-6 text-center shadow-2xl ring-1 ring-encre/20 [background:#0d1430f2] sm:p-8">{children}</section>
      </div>
    </div>
  );
}
