"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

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

const icon = (color: string) =>
  L.divIcon({ className: "", html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgb(0 0 0 / .35)"></span>`, iconSize: [18, 18], iconAnchor: [9, 9] });

function Fit({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { maxZoom: 15, padding: [40, 40], animate: false });
  }, [map, points]);
  return null;
}

export default function ProspectMap({ points, tilesUrl }: { points: MapPoint[]; tilesUrl: string }) {
  return (
    <MapContainer center={[46.6, 2.4]} zoom={6} scrollWheelZoom className="h-full w-full">
      <TileLayer url={tilesUrl} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      <Fit points={points} />
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(STATUS_COLOR[p.status] ?? "#2f6fe8")}>
          <Popup>
            <strong>{p.name}</strong><br />{p.sub}<br />{p.label}<br />
            <Link href={`/app/prospects/${p.id}`}>Ouvrir la fiche</Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
