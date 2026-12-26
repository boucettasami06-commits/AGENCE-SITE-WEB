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

export const STATUS_COLOR: Record<string, string> = { nouveau: "#ffffff", a_contacter: "#a3a3a3", r1: "#9dbcfa", r2: "#3d7bf0", rdv: "#2a63d6", r3: "#1f4fb5", client: "#0a0a0a", pas_interesse: "#dcdcdc", a_relancer: "#c22a1b" };

const icon = (color: string) =>
  L.divIcon({ className: "", html: `<span style="display:block;width:18px;height:18px;background:${color};border:2px solid #fff;outline:1px solid #0a0a0a"></span>`, iconSize: [18, 18], iconAnchor: [9, 9] });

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
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(STATUS_COLOR[p.status] ?? "#2a63d6")}>
          <Popup>
            <strong>{p.name}</strong><br />{p.sub}<br />{p.label}<br />
            <Link href={`/app/prospects/${p.id}`}>Ouvrir la fiche</Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
