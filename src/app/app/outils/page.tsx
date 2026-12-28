import type { Metadata } from "next";
import { Glossary } from "@/components/app/Glossary";
import { PageHead } from "@/components/app/CrmUi";
import { HOSTING, TOOL_GROUPS } from "@/lib/tools-guide";

export const metadata: Metadata = { title: "Outils" };

export default function ToolsPage() {
  return (
    <div className="space-y-12 px-4 py-6 sm:px-8 sm:py-8" data-outils>
      <PageHead title="Outils" sub="Ce qu'il faut à côté de Websolt pour livrer un site, et quand s'en servir." />
      <section>
        <h2 className="text-xl font-semibold text-encre">Où héberger un site ?</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {HOSTING.map((h) => (
            <article key={h.title} className="flex flex-col rounded-2xl border border-encre/10 bg-white p-5">
              <h3 className="text-lg font-semibold text-encre">{h.title}</h3>
              <p className="text-encre/65">{h.good}</p>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-encre/85">{h.steps.map((s) => <li key={s}>{s}</li>)}</ol>
              <p className="mt-4 rounded-xl bg-[#f5b94a]/12 px-4 py-3 text-sm text-[#ffe3ae] ring-1 ring-[#f5b94a]/30">{h.care}</p>
            </article>
          ))}
        </div>
      </section>
      {TOOL_GROUPS.map((g) => (
        <section key={g.id}>
          <h2 className="text-xl font-semibold text-encre">{g.title}</h2>
          <p className="mt-1 max-w-2xl text-encre/65">{g.intro}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {g.tools.map((t) => (
              <li key={t.name} className="rounded-2xl border border-encre/10 bg-white p-5" data-outil>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold"><a href={t.url} target="_blank" rel="noreferrer" className="text-encre underline decoration-encre/30 underline-offset-4 hover:decoration-current">{t.name}<span className="sr-only"> (nouvel onglet)</span></a></h3>
                  <span className="shrink-0 text-xs text-encre/60">{t.cost}</span>
                </div>
                <p className="mt-2 text-encre/85">{t.use}</p>
                <p className="mt-1 text-sm text-encre/65"><strong className="font-semibold text-encre/80">Quand :</strong> {t.when}</p>
                {t.note && <p className="mt-2 text-sm text-encre/65">{t.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-encre/60">Les offres et les prix de ces services changent : vérifiez-les sur leur site. Websolt n&apos;est pas affilié à ces outils.</p>
      <section>
        <h2 className="mb-4 text-xl font-semibold text-encre">Vocabulaire</h2>
        <Glossary />
      </section>
    </div>
  );
}
