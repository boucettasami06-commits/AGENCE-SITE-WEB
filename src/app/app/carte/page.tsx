import type { Metadata } from "next";
import { PageHead } from "@/components/app/CrmUi";
import { ProspectMapView } from "@/components/app/ProspectMapView";
import { crmData } from "@/lib/crm-data";

export const metadata: Metadata = { title: "Carte" };

export default async function MapPage() {
  const { all, stages, stageLabel } = await crmData();
  const points = all.flatMap((p) => (p.lat != null && p.lng != null ? [{ id: p.id, name: p.name, sub: `${p.activity} · ${p.city}`, status: p.status, label: stageLabel[p.status], lat: p.lat, lng: p.lng }] : []));
  const missing = all.length - points.length;
  return (
    <div className="cp-page mx-auto max-w-[84rem] px-4 py-6 sm:px-8 sm:py-9">
      <PageHead title="Carte" sub={`${points.length} prospect${points.length > 1 ? "s" : ""} placé${points.length > 1 ? "s" : ""} sur ${all.length}${missing ? ` · ${missing} sans position (ajoutés à la main)` : ""}`} />
      <ProspectMapView points={points} statuses={stages.map((s) => ({ id: s.id, label: s.label }))} tilesUrl={process.env.NEXT_PUBLIC_MAP_TILES_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png"} />
    </div>
  );
}
