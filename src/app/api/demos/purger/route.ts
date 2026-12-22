import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/config";
import { supabasePublic } from "@/lib/supabase/server";

export const maxDuration = 60;

/** Durée d'inactivité après laquelle un espace de démo est effacé (annoncée dans la politique de confidentialité). */
const RETENTION_DAYS = 30;

/**
 * Effacement des espaces de démo inactifs, appelé chaque jour par la tâche planifiée.
 * Seuls les comptes de démo (anonymes ou créés par le serveur) sans abonnement ni achat sont visés ; la base
 * n'accepte l'appel qu'avec la clé des tâches de fond, que seul le serveur détient. Sans danger si appelé à la main.
 */
export async function GET() {
  const key = process.env.DOMAIN_SWEEP_KEY;
  if (!supabaseEnabled() || !key) return NextResponse.json({ skipped: true });
  const days = RETENTION_DAYS;
  let removed = 0;
  for (let round = 0; round < 5; round++) {
    const { data, error } = await supabasePublic().rpc("purge_inactive_demos", { p_key: key, p_days: days, p_limit: 500 });
    if (error) {
      console.error("Effacement des démos", error.message);
      return NextResponse.json({ error: "indisponible", removed }, { status: 503 });
    }
    removed += Number(data) || 0;
    if (Number(data) < 500) break;
  }
  return NextResponse.json({ removed, days });
}
