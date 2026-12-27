import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/config";
import { supabasePublic } from "@/lib/supabase/server";

/**
 * Passage quotidien du calendrier, appelé par la tâche planifiée : programme le rappel de la prochaine occurrence
 * des événements récurrents. Les rappels des autres événements sont programmés dès leur enregistrement.
 * La base n'accepte l'appel qu'avec la clé des tâches de fond ; un même rappel n'est jamais créé deux fois.
 */
export async function GET() {
  const key = process.env.DOMAIN_SWEEP_KEY;
  if (!supabaseEnabled() || !key) return NextResponse.json({ skipped: true });
  const { data, error } = await supabasePublic().rpc("calendar_sweep", { p_key: key });
  if (error) {
    console.error("Rappels du calendrier", error.message);
    return NextResponse.json({ error: "indisponible" }, { status: 503 });
  }
  return NextResponse.json({ series: Number(data) || 0 });
}
