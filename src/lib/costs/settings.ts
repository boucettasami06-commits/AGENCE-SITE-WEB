/** Réglages du module « Coûts » : formes et valeurs par défaut (aucun accès à la base ici). */

export interface GoogleSettings {
  /** Activé par un administrateur (jamais d'office, même si une clé existe). */
  enabled: boolean;
  /** Recherches payantes permises par mois, tous comptes confondus. */
  globalMonthlyCap: number;
  /** Recherches payantes permises par mois et par compte. */
  userMonthlyCap: number;
  /** Durée pendant laquelle un numéro trouvé est gardé en mémoire partagée (0 : seul l'identifiant du lieu est gardé). */
  cacheDays: number;
  /** Photos de la fiche Google dans les sites créés (payant, éteint par défaut). */
  photos: boolean;
}

export interface CostSettings {
  google: GoogleSettings;
  fx: { usdEur: number | null; at: string | null; source: "bce" | "manuel" | null };
  alerts: { budgetPct: number; dueDays: number; monthlyBudget: number | null };
  vercel: { teamShare: number };
}

export const DEFAULT_SETTINGS: CostSettings = {
  google: { enabled: false, globalMonthlyCap: 1000, userMonthlyCap: 50, cacheDays: 30, photos: false },
  fx: { usdEur: null, at: null, source: null },
  alerts: { budgetPct: 80, dueDays: 7, monthlyBudget: null },
  vercel: { teamShare: 100 },
};

const int = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

/** Réglages remis en forme : une valeur absente ou aberrante retombe sur la valeur prudente par défaut. */
export function parseSettings(raw: unknown): CostSettings {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, Record<string, unknown> | undefined>;
  const g = o.google ?? {};
  const fx = o.fx ?? {};
  const al = o.alerts ?? {};
  const rate = Number(fx.usdEur);
  const budget = Number(al.monthlyBudget);
  return {
    google: {
      enabled: g.enabled === true,
      globalMonthlyCap: int(g.globalMonthlyCap, DEFAULT_SETTINGS.google.globalMonthlyCap, 0, 1_000_000),
      userMonthlyCap: int(g.userMonthlyCap, DEFAULT_SETTINGS.google.userMonthlyCap, 0, 100_000),
      cacheDays: int(g.cacheDays, DEFAULT_SETTINGS.google.cacheDays, 0, 365),
      photos: g.photos === true,
    },
    fx: {
      usdEur: fx.usdEur != null && Number.isFinite(rate) && rate > 0.3 && rate < 3 ? rate : null,
      at: typeof fx.at === "string" ? fx.at : null,
      source: fx.source === "bce" || fx.source === "manuel" ? fx.source : null,
    },
    alerts: {
      budgetPct: int(al.budgetPct, 80, 10, 100),
      dueDays: int(al.dueDays, 7, 0, 60),
      monthlyBudget: al.monthlyBudget != null && Number.isFinite(budget) && budget > 0 ? budget : null,
    },
    vercel: { teamShare: int(o.vercel?.teamShare, 100, 0, 100) },
  };
}
