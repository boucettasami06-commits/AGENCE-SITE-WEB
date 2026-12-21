/** Téléchargement des données de l'espace (droit à la portabilité), avant une éventuelle suppression. */
export function DataExport() {
  const link = "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold ring-1 ring-encre/20 text-encre hover:bg-encre/5";
  return (
    <section className="mt-12 rounded-2xl border border-encre/10 p-5" data-export>
      <h2 className="text-lg font-semibold text-encre">Exporter mes données</h2>
      <p className="mt-1 text-sm leading-relaxed text-encre/65">
        Téléchargez à tout moment une copie de votre espace. Le fichier CSV s&apos;ouvre dans Excel, Numbers ou Google Sheets. Le fichier JSON contient tout : prospects et appels, démos, devis et factures, rappels, objectifs et réglages.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href="/api/export?format=csv" download className={link} data-export-csv>Prospects (CSV)</a>
        <a href="/api/export?format=json" download className={link} data-export-json>Tout mon espace (JSON)</a>
      </div>
      <p className="mt-3 text-xs text-encre/50">Les photos importées restent accessibles par leur adresse, indiquée dans le fichier JSON.</p>
    </section>
  );
}
