import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnabled } from "@/lib/config";
import { advance } from "@/lib/domain-connect";
import { supabasePublic } from "@/lib/supabase/server";
import type { DomainInfo, DomainStatus } from "@/lib/types";

export const maxDuration = 60;

interface Row {
  id: string;
  domain: string;
  domain_status: DomainStatus;
  domain_info: DomainInfo | null;
  slug: string | null;
  published: boolean | null;
}

/**
 * Vérification des noms de domaine en arrière-plan, sans session d'utilisateur : les demandes en attente
 * (achat, DNS, certificat) sont relues chez l'hébergeur et sur le domaine, puis leur statut est mis à jour.
 * Appelée chaque jour par la tâche planifiée, et par le proxy quand un domaine pas encore confirmé reçoit une visite
 * (`?d=` limite alors le passage à ce domaine). L'appel est sans danger : il ne fait que revérifier, et la base
 * n'accepte un résultat que du serveur, qui seul détient la clé DOMAIN_SWEEP_KEY.
 */
export async function GET(request: NextRequest) {
  const key = process.env.DOMAIN_SWEEP_KEY;
  if (!supabaseEnabled() || !key) return NextResponse.json({ skipped: true });
  const only = request.nextUrl.searchParams.get("d")?.toLowerCase().slice(0, 100) || null;
  const db = supabasePublic();
  const list = await db.rpc("domain_sweep_list", { p_key: key, p_domain: only });
  if (list.error) return NextResponse.json({ error: "indisponible" }, { status: 503 });
  let changed = 0;
  let connected = 0;
  for (const r of (list.data ?? []) as Row[]) {
    const cur = { domain: r.domain, status: r.domain_status, info: r.domain_info ?? {} };
    const next = await advance(cur, r.slug ? { slug: r.slug, published: Boolean(r.published) } : null).catch(() => cur);
    if (next.status === cur.status && JSON.stringify({ ...next.info, checkedAt: 0 }) === JSON.stringify({ ...cur.info, checkedAt: 0 })) continue;
    const saved = await db.rpc("domain_sweep_set", { p_key: key, p_id: r.id, p_status: next.status, p_info: next.info });
    if (saved.error) continue;
    changed++;
    if (next.status === "connecte") connected++;
    if (r.slug && next.status !== cur.status) revalidatePath(`/s/${r.slug}`);
  }
  return NextResponse.json({ checked: list.data?.length ?? 0, changed, connected });
}
