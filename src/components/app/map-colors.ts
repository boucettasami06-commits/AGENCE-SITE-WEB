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

export const STATUS_COLOR: Record<string, string> = { nouveau: "#0ea5e9", a_contacter: "#2f6fe8", r1: "#f59e0b", r2: "#f97316", rdv: "#8b5cf6", r3: "#db2777", client: "#16a34a", pas_interesse: "#94a3b8", a_relancer: "#d97706" };
