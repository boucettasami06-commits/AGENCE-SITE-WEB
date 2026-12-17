/** Un commerce est « nouveau » pendant un an après son ouverture au registre. */
export const NEW_DAYS = 365;

export const isNew = (openedAt: string | undefined, now = Date.now()) =>
  Boolean(openedAt && /^\d{4}-\d{2}-\d{2}$/.test(openedAt) && now - new Date(`${openedAt}T12:00:00Z`).getTime() < NEW_DAYS * 864e5);

/** « novembre 2026 » à partir de « 2026-11-03 ». */
export const openedLabel = (openedAt: string) => new Date(`${openedAt}T12:00:00Z`).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
