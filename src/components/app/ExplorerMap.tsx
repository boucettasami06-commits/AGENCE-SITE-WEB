"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { Circle, MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { Business } from "@/lib/types";

function pin(n: number, status: Business["siteStatus"], active: boolean) {
  return L.divIcon({
    className: "",
    html: `<div class="dv-pin is-${status} ${active ? "is-active" : ""}"><span>${n}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [4, 30],
  });
}

function Fit({ results, center, radiusKm }: { results: Business[]; center: { lat: number; lng: number }; radiusKm: number }) {
  const map = useMap();
  useEffect(() => {
    if (results.length) {
      // Sur grand écran, la liste flotte à gauche : on décale le cadrage.
      const left = map.getContainer().clientWidth >= 900 ? 440 : 30;
      map.fitBounds(L.latLngBounds(results.map((r) => [r.lat, r.lng] as [number, number])), { maxZoom: 15, animate: false, paddingTopLeft: [left, 60], paddingBottomRight: [40, 60] });
    } else {
      map.setView([center.lat, center.lng], radiusKm > 10 ? 10 : 12, { animate: false });
    }
  }, [map, results, center, radiusKm]);
  return null;
}

function Focus({ target }: { target: Business | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 16), { duration: 1.1 });
  }, [map, target]);
  return null;
}

function Resize() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    let alive = true;
    const ro = new ResizeObserver(() => {
      // La carte peut être démontée entre la mesure et le rappel.
      if (alive && el.isConnected && el.clientWidth > 0) map.invalidateSize({ animate: false });
    });
    ro.observe(el);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [map]);
  return null;
}

export default function ExplorerMap({
  results,
  center,
  radiusKm,
  activeId,
  focusId,
  tilesUrl,
  onSelect,
  onHover,
}: {
  results: Business[];
  center: { lat: number; lng: number };
  radiusKm: number;
  activeId: string | null;
  focusId: string | null;
  tilesUrl: string;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const focus = useMemo(() => results.find((r) => r.externalId === focusId) ?? null, [results, focusId]);
  return (
    <MapContainer center={[center.lat, center.lng]} zoom={12} scrollWheelZoom zoomControl={false} className="dv-map-dark h-full w-full">
      <TileLayer url={tilesUrl} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      {radiusKm > 0 && <Circle center={[center.lat, center.lng]} radius={radiusKm * 1000} pathOptions={{ color: "#7fb0ff", weight: 1.5, dashArray: "6 6", fillOpacity: 0.05 }} />}
      {results.map((r, i) => (
        <Marker
          key={r.externalId}
          position={[r.lat, r.lng]}
          icon={pin(i + 1, r.siteStatus, r.externalId === activeId)}
          zIndexOffset={r.externalId === activeId ? 1000 : 0}
          eventHandlers={{
            click: () => onSelect(r.externalId),
            mouseover: () => onHover(r.externalId),
            mouseout: () => onHover(null),
          }}
        >
          <Tooltip direction="top" offset={[10, -28]}>{r.name}</Tooltip>
        </Marker>
      ))}
      <Fit results={results} center={center} radiusKm={radiusKm} />
      <Focus target={focus} />
      <Resize />
    </MapContainer>
  );
}
