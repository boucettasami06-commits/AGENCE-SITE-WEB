import { NextResponse, type NextRequest } from "next/server";
import { getRepo } from "@/lib/session";
import { STATUS_LABEL, type Prospect } from "@/lib/types";

/** Une cellule CSV : guillemets échappés, et pas de formule exécutée par le tableur (=, +, -, @). */
function cell(v: unknown) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const COLUMNS: [string, (p: Prospect) => unknown][] = [
  ["Nom", (p) => p.name],
  ["Activité", (p) => p.activity],
  ["Statut", (p) => STATUS_LABEL[p.status] ?? p.status],
  ["Priorité", (p) => p.priority],
  ["Contact", (p) => p.contactName],
  ["Téléphone", (p) => p.phone],
  ["E-mail", (p) => p.email],
  ["Site internet", (p) => p.website],
  ["Adresse", (p) => p.address],
  ["Code postal", (p) => p.postalCode],
  ["Ville", (p) => p.city],
  ["SIRET", (p) => p.siret],
  ["Prochaine étape", (p) => [p.nextType, p.followUpDate, p.nextTime].filter(Boolean).join(" ")],
  ["Appels", (p) => p.calls.length],
  ["Notes", (p) => p.notes],
  ["Nom de domaine", (p) => p.domain],
  ["Source", (p) => p.source],
  ["Ajouté le", (p) => p.createdAt.slice(0, 10)],
  ["Modifié le", (p) => p.updatedAt.slice(0, 10)],
];

/**
 * Export des données de l'espace (droit à la portabilité) : tous les prospects en CSV, ou l'ensemble
 * de l'espace en JSON (prospects et appels, démos, devis et factures, rappels, objectifs, réglages).
 * Seules les données que la session peut lire sont exportées.
 */
export async function GET(request: NextRequest) {
  const { repo } = await getRepo();
  const format = request.nextUrl.searchParams.get("format") === "csv" ? "csv" : "json";
  const day = new Date().toISOString().slice(0, 10);
  const prospects = await repo.listProspects();
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (format === "csv") {
    const lines = [COLUMNS.map(([h]) => cell(h)).join(";"), ...prospects.map((p) => COLUMNS.map(([, f]) => cell(f(p))).join(";"))];
    return new NextResponse("\uFEFF" + lines.join("\r\n") + "\r\n", {
      headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="websolt-prospects-${day}.csv"` },
    });
  }
  const [sites, documents, reminders, goals, settings, issuer, watches] = await Promise.all([
    repo.listSites(),
    repo.listDocuments(),
    repo.listReminders(),
    repo.getGoals().catch(() => null),
    repo.getSettings().catch(() => ({})),
    repo.getIssuer().catch(() => null),
    repo.listWatches().catch(() => []),
  ]);
  const ids = new Set(prospects.map((p) => p.id));
  const body = {
    format: "websolt-export",
    version: 1,
    exportedAt: new Date().toISOString(),
    prospects,
    demos: sites.filter((s) => ids.has(s.prospectId)),
    documents,
    reminders,
    goals,
    settings,
    issuer,
    watches,
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="websolt-export-${day}.json"` },
  });
}
