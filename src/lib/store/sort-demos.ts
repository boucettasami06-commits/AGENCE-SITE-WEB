import type { Site } from "../types";

/**
 * Démos d'un commerce, la principale d'abord : la dernière publiée (c'est elle qui est en ligne),
 * puis les autres de la plus récemment modifiée à la plus ancienne.
 */
export const sortDemos = <T extends Pick<Site, "published" | "publishedAt" | "updatedAt">>(list: T[]) =>
  [...list].sort(
    (a, b) =>
      Number(Boolean(b.published)) - Number(Boolean(a.published)) ||
      (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") ||
      b.updatedAt.localeCompare(a.updatedAt),
  );
