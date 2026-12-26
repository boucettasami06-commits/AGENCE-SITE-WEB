import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { DEFAULT_SCRIPTS } from "@/lib/crm-scripts";

export const metadata: Metadata = { title: "Scripts par secteur" };

const List = ({ title, items, ordered = false }: { title: string; items: string[]; ordered?: boolean }) => {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div className="border-t border-encre/10 py-3">
      <h4 className="mb-1.5 text-xs font-semibold tracking-wide text-cuivre-800 uppercase">{title}</h4>
      <Tag className={`space-y-1 pl-5 text-sm text-encre/85 ${ordered ? "list-decimal" : "list-disc"}`}>{items.map((t, i) => <li key={i}>{t}</li>)}</Tag>
    </div>
  );
};

export default function ScriptsPage() {
  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Scripts par secteur" sub="La fiche de vente affichée pendant les appels, selon le métier du commerce." />
      <p className="mt-3 max-w-3xl text-sm text-encre/60">
        Les mots entre accolades ({"{nom}"}, {"{ville}"}, {"{contact}"}, {"{prix}"}…) sont remplacés par les informations du commerce dans la page Appels. Les « problèmes » sont des hypothèses à faire confirmer par le commerçant, jamais des affirmations.
      </p>
      <div className="mt-6 space-y-3">
        {DEFAULT_SCRIPTS.map((s, i) => (
          <details key={s.famille} open={i === 0} className="rounded-2xl border border-encre/10 bg-white p-5">
            <summary className="cursor-pointer">
              <span className="font-display text-xl text-encre">{s.famille}</span>
              {s.categories.length > 0 && <span className="ml-3 text-xs text-encre/55">{s.categories.join(" · ")}</span>}
            </summary>
            <div className="mt-4">
              <div className="pb-3"><h4 className="mb-1.5 text-xs font-semibold tracking-wide text-cuivre-800 uppercase">Accroche</h4><p className="text-sm text-encre/85">{s.accroche}</p></div>
              <List title="3 problèmes à faire confirmer" items={s.problemes} ordered />
              <List title="3 arguments" items={s.arguments} ordered />
              <List title="Questions" items={s.questions} />
              <div className="border-t border-encre/10 py-3">
                <h4 className="mb-1.5 text-xs font-semibold tracking-wide text-cuivre-800 uppercase">Objections et réponses</h4>
                <div className="space-y-2">
                  {s.objections.map((o, k) => (
                    <details key={k} className="rounded-xl border border-encre/10 px-3 py-2 text-sm">
                      <summary className="cursor-pointer font-semibold text-encre">{o.objection}</summary>
                      <p className="mt-2 text-encre/80">{o.reponse}</p>
                    </details>
                  ))}
                </div>
              </div>
              <div className="border-t border-encre/10 py-3"><h4 className="mb-1.5 text-xs font-semibold tracking-wide text-cuivre-800 uppercase">Proposition</h4><p className="text-sm text-encre/85">{s.proposition}</p></div>
              <div className="border-t border-encre/10 pt-3"><h4 className="mb-1.5 text-xs font-semibold tracking-wide text-cuivre-800 uppercase">Conclusion</h4><p className="text-sm text-encre/85">{s.conclusion}</p></div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
