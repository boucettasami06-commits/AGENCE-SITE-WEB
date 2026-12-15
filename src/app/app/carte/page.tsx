import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { ProspectMapView } from "@/components/app/ProspectMapView";
import { crmData } from "@/lib/crm-data";
import { STATUS_LABEL, STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Carte" };

export default async function MapPage() {
  const { all } = await crmData();
  const points = all.flatMap((p) => (p.lat != null && p.lng != null ? [{ id: p.id, name: p.name, sub: `${p.activity} · ${p.city}`, status: p.status, label: STATUS_LABEL[p.status], lat: p.lat, lng: p.lng }] : []));
  const missing = all.length - points.length;
  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <PageHead title="Carte" sub={`${points.length} prospect${points.length > 1 ? "s" : ""} placé${points.length > 1 ? "s" : ""} sur ${all.length}${missing ? ` · ${missing} sans position (ajoutés à la main)` : ""}`} />
      <ProspectMapView points={points} statuses={STATUSES.map((s) => ({ id: s.id, label: s.label }))} tilesUrl={process.env.NEXT_PUBLIC_MAP_TILES_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png"} />
    </div>
  );
}
