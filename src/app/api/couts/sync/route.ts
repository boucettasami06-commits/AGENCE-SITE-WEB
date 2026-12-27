import { NextResponse } from "next/server";
import { syncCosts } from "@/lib/costs/sync";
import { allow } from "@/lib/rate-limit";

export const maxDuration = 60;

/**
 * Passage quotidien du module « Coûts », appelé par la tâche planifiée : relevé des dépenses chez les fournisseurs
 * reliés par API, taux de change, puis alertes aux administrateurs. La réponse ne contient ni montant ni clé.
 * Quelques passages par heure au plus : l'adresse est publique, comme les autres tâches planifiées.
 */
export async function GET() {
  if (!(await allow("coutsSync", "tache"))) return NextResponse.json({ skipped: true }, { status: 429 });
  const r = await syncCosts();
  return NextResponse.json({ anthropic: r.anthropic.state, vercel: r.vercel.state, fx: r.fx.state, alerts: r.alerts });
}
