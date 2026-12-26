import type { ReactNode } from "react";

/** Page légale d'un site en ligne : sobre, lisible, avec retour au site. */
export function LegalPage({ title, name, home, sections, updated }: { title: string; name: string; home: string; sections: { title: string; body: ReactNode }[]; updated: string }) {
  return (
    <main className="min-h-dvh bg-[#fafaf8] text-[#1a1d23]" data-page-legale>
      <div className="mx-auto max-w-2xl px-5 py-12">
        <a href={home} className="text-sm font-semibold text-[#1a1d23]/60 underline-offset-4 hover:underline">← Retour au site de {name}</a>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-[#1a1d23]/55">{name} · mise à jour le {updated}</p>
        <div className="mt-8 space-y-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg font-semibold">{s.title}</h2>
              <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-[#1a1d23]/80">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
