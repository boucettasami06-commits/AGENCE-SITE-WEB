/** Données de la carte, sans la bibliothèque de carte : ce fichier peut être lu par le serveur. */
export interface MapPoint {
  id: string;
  name: string;
  sub: string;
  status: string;
  label: string;
  lat: number;
  lng: number;
}

export const STATUS_COLOR: Record<string, string> = { nouveau: "#ffffff", a_contacter: "#a3a3a3", r1: "#9dbcfa", r2: "#3d7bf0", rdv: "#2a63d6", r3: "#1f4fb5", client: "#0a0a0a", pas_interesse: "#dcdcdc", a_relancer: "#c22a1b" };
