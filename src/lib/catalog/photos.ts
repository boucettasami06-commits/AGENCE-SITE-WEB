/** Adresse d'une photo Pexels à partir de son identifiant (le serveur d'images la redimensionne à la demande). */
export const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`;

const PEXELS = /^https:\/\/images\.pexels\.com\/photos\/(\d+)\/[^?]+/;
const WIDTHS = [480, 768, 1080, 1440, 1920, 2560, 3200, 3840];

/**
 * Tailles adaptées à l'écran pour une photo Pexels : du mobile à la 4K. Le serveur d'images choisit
 * lui-même AVIF ou WebP selon le navigateur. Rien pour une photo d'une autre origine.
 */
export function photoSet(src: string, max = 3840): { src: string; srcSet: string } | null {
  const m = PEXELS.exec(src);
  if (!m) return null;
  const url = (w: number) => `${m[0]}?auto=compress&cs=tinysrgb&w=${w}`;
  return { src: url(Math.min(1440, max)), srcSet: WIDTHS.filter((w) => w <= max).map((w) => `${url(w)} ${w}w`).join(", ") };
}

/** Version légère d'une photo (vignettes, fonds flous). */
export const photoAt = (src: string, width: number) => {
  const m = PEXELS.exec(src);
  return m ? `${m[0]}?auto=compress&cs=tinysrgb&w=${width}` : src;
};

/** Carte de profondeur d'une photo, quand elle a été calculée (scènes de la version Immersive). */
export function depthFor(src: string): string | null {
  const m = PEXELS.exec(src);
  if (m) return `/modeles/depth/${m[1]}.jpg`;
  const lib = /^\/photos\/([\w-]+\.jpg)$/.exec(src);
  return lib ? `/photos/depth/${lib[1]}` : null;
}
