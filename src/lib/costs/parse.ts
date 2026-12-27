/** Lecture des réponses des fournisseurs (taux de la BCE, relevé de facturation Vercel). Aucun accès au réseau ici. */

/**
 * Taux de référence quotidien de la Banque centrale européenne : la BCE donne le nombre de dollars pour un euro ;
 * on renvoie l'inverse (euros pour un dollar) et la date du taux. null si le document n'est pas lisible.
 */
export function parseEcb(xml: string): { usdEur: number; at: string } | null {
  const at = /<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]/.exec(xml)?.[1];
  const usd = Number(/<Cube\s+currency=['"]USD['"]\s+rate=['"]([0-9.]+)['"]/.exec(xml)?.[1]);
  if (!at || !Number.isFinite(usd) || usd < 0.3 || usd > 3) return null;
  return { usdEur: Math.round((1 / usd) * 10000) / 10000, at };
}

/** Une ligne du relevé de facturation Vercel (format FOCUS) : seuls ces champs sont lus. */
export interface VercelCharge {
  BilledCost?: number | string;
  BillingCurrency?: string;
  ChargePeriodStart?: string;
  Tags?: { ProjectId?: string } | null;
}

/** Le relevé arrive en lignes JSON (une charge par ligne), parfois en tableau : les deux sont acceptés. */
export function parseCharges(body: string): VercelCharge[] {
  const text = body.trim();
  if (!text) return [];
  if (text.startsWith("[")) {
    try {
      const all = JSON.parse(text) as unknown;
      return Array.isArray(all) ? (all as VercelCharge[]) : [];
    } catch {
      return [];
    }
  }
  const out: VercelCharge[] = [];
  for (const line of text.split("\n")) {
    const l = line.trim();
    if (!l.startsWith("{")) continue;
    try {
      out.push(JSON.parse(l) as VercelCharge);
    } catch {}
  }
  return out;
}

/**
 * Part de Websolt dans les charges d'une équipe Vercel partagée avec d'autres projets :
 * les charges du projet Websolt en entier, plus `teamShare` % des charges sans projet (abonnement de l'équipe).
 * Les charges des autres projets ne sont jamais comptées.
 */
export function websoltShare(charges: VercelCharge[], projectId: string, teamShare: number): { project: number; team: number; total: number; currency: "USD" | "EUR" | null } {
  let project = 0;
  let team = 0;
  let currency: "USD" | "EUR" | null = null;
  for (const c of charges) {
    const cost = Number(c.BilledCost);
    if (!Number.isFinite(cost) || cost === 0) continue;
    const cur = c.BillingCurrency === "EUR" ? "EUR" : c.BillingCurrency === "USD" ? "USD" : null;
    if (!cur) continue;
    const pid = c.Tags?.ProjectId;
    if (pid && pid !== projectId) continue;
    currency ??= cur;
    if (cur !== currency) continue;
    if (pid) project += cost;
    else team += cost;
  }
  const share = Math.min(100, Math.max(0, teamShare)) / 100;
  const r = (n: number) => Math.round(n * 10000) / 10000;
  return { project: r(project), team: r(team * share), total: r(project + team * share), currency };
}
