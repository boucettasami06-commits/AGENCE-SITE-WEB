"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import maplibregl, { type GeoJSONSource, type LayerSpecification, type MapLayerMouseEvent, type StyleSpecification } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type { Business } from "@/lib/types";

/**
 * Le plan détaillé de l'explorateur, en 3D : vue inclinée, immeubles en volume, photo satellite quand on prend
 * de la hauteur, et la Terre entière (un globe, pas une bande répétée) quand on dézoome à fond.
 *
 * Fonds de carte libres, sans clé : carte vectorielle OpenFreeMap (données OpenStreetMap) et image satellite
 * Sentinel-2 « cloudless » 2016 d'EOX (CC BY 4.0).
 */

const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const SAT_TILES = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg";
const SAT_CREDIT =
  '<a href="https://s2maps.eu" target="_blank" rel="noreferrer">Sentinel-2 cloudless</a> par EOX (données Copernicus Sentinel 2016 modifiées)';

const COLOR = { aucun: "#16a34a", faible: "#e11d48", correct: "#64748b" } as const;

/** Le style de base, retouché : globe, ciel, photo satellite en altitude, immeubles plus présents. */
async function buildStyle(): Promise<StyleSpecification> {
  const res = await fetch(STYLE_URL);
  if (!res.ok) throw new Error("style");
  const style = (await res.json()) as StyleSpecification;
  style.projection = { type: "globe" };
  style.sky = {
    "sky-color": "#7fb1ee",
    "horizon-color": "#e6eef8",
    "fog-color": "#dfe8f2",
    "sky-horizon-blend": 0.6,
    "horizon-fog-blend": 0.7,
    "fog-ground-blend": 0.25,
    // Vu de très haut, la Terre garde son halo d'atmosphère ; il s'efface en se rapprochant.
    "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 4, 1, 6.5, 0],
  };
  style.light = { anchor: "viewport", color: "#ffffff", intensity: 0.38, position: [1.4, 215, 38] };
  style.sources = {
    ...style.sources,
    sat: { type: "raster", tiles: [SAT_TILES], tileSize: 256, maxzoom: 14, attribution: SAT_CREDIT },
  };
  // La photo satellite passe au-dessus des aplats (parcs, eau, quartiers) et sous les routes et les noms :
  // de haut on voit la vraie Terre, puis elle s'efface pour laisser la carte et ses immeubles en volume.
  const sat: LayerSpecification = {
    id: "sat",
    type: "raster",
    source: "sat",
    paint: { "raster-opacity": ["interpolate", ["linear"], ["zoom"], 0, 1, 13, 1, 14.6, 0], "raster-fade-duration": 200 },
  };
  const layers = style.layers.filter((l) => l.id !== "natural_earth");
  const firstRoad = layers.findIndex((l) => l.type === "line" && "source-layer" in l && l["source-layer"] === "transportation");
  layers.splice(firstRoad < 0 ? 1 : firstRoad, 0, sat);
  for (const l of layers) {
    if (l.id === "building-3d" && l.type === "fill-extrusion") {
      l.minzoom = 13.4;
      l.paint = {
        ...l.paint,
        "fill-extrusion-color": ["interpolate", ["linear"], ["get", "render_height"], 0, "#ece7df", 40, "#e1dcd4", 150, "#cfd6e2"],
        "fill-extrusion-opacity": ["interpolate", ["linear"], ["zoom"], 13.4, 0, 14.4, 0.96],
        "fill-extrusion-vertical-gradient": true,
      };
    }
    // Les petits commerces de la carte de base feraient double emploi avec nos repères.
    if (l.id.startsWith("poi_") && l.id !== "poi_transit") l.layout = { ...l.layout, visibility: "none" };
  }
  style.layers = layers;
  return style;
}

const toData = (results: Business[]) => ({
  type: "FeatureCollection" as const,
  features: results.map((r, i) => ({
    type: "Feature" as const,
    geometry: { type: "Point" as const, coordinates: [r.lng, r.lat] },
    properties: { id: r.externalId, n: String(i + 1), s: r.siteStatus, name: r.name },
  })),
});

export default function ExplorerMap({
  results,
  center,
  activeId,
  focusId,
  onSelect,
  onHover,
}: {
  results: Business[];
  center: { lat: number; lng: number };
  activeId: string | null;
  focusId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const handlers = useRef({ onSelect, onHover });
  useEffect(() => {
    handlers.current = { onSelect, onHover };
  });
  const first = useRef({ center });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let map: maplibregl.Map | null = null;
    let alive = true;
    const ro = new ResizeObserver(() => {
      if (alive && map && el.isConnected && el.clientWidth > 0) map.resize();
    });
    buildStyle()
      .then((style) => {
        if (!alive) return;
        const c = first.current.center;
        map = new maplibregl.Map({
          container: el,
          style,
          center: [c.lng, c.lat],
          zoom: 12.5,
          pitch: 55,
          bearing: -15,
          minZoom: 1.4,
          maxZoom: 19,
          maxPitch: 75,
          attributionControl: { compact: true },
        });
        mapRef.current = map;
        map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
        ro.observe(el);
        const tip = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 16, className: "dv-map-tip" });

        map.on("load", () => {
          if (!alive || !map) return;
          map.addSource("pts", { type: "geojson", data: toData([]), cluster: true, clusterRadius: 46, clusterMaxZoom: 15 });
          map.addLayer({
            id: "clusters",
            type: "circle",
            source: "pts",
            filter: ["has", "point_count"],
            paint: {
              "circle-color": "#0b1030",
              "circle-radius": ["step", ["get", "point_count"], 15, 20, 19, 100, 24, 500, 29],
              "circle-stroke-color": "#7fb0ff",
              "circle-stroke-width": 2,
              "circle-opacity": 0.92,
            },
          });
          map.addLayer({
            id: "clusters-n",
            type: "symbol",
            source: "pts",
            filter: ["has", "point_count"],
            layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 12, "text-allow-overlap": true },
            paint: { "text-color": "#ffffff" },
          });
          map.addLayer({
            id: "points",
            type: "circle",
            source: "pts",
            filter: ["!", ["has", "point_count"]],
            paint: {
              "circle-color": ["match", ["get", "s"], "aucun", COLOR.aucun, "faible", COLOR.faible, COLOR.correct],
              "circle-radius": 11,
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 2,
            },
          });
          map.addLayer({
            id: "active",
            type: "circle",
            source: "pts",
            filter: ["==", ["get", "id"], ""],
            paint: {
              "circle-color": ["match", ["get", "s"], "aucun", COLOR.aucun, "faible", COLOR.faible, COLOR.correct],
              "circle-radius": 16,
              "circle-stroke-color": "#ffffff",
              "circle-stroke-width": 3,
            },
          });
          map.addLayer({
            id: "points-n",
            type: "symbol",
            source: "pts",
            filter: ["!", ["has", "point_count"]],
            layout: { "text-field": ["get", "n"], "text-font": ["Noto Sans Bold"], "text-size": 10, "text-allow-overlap": true, "text-ignore-placement": true },
            paint: { "text-color": "#ffffff" },
          });

          const idOf = (e: MapLayerMouseEvent) => String(e.features?.[0]?.properties?.id ?? "");
          map.on("click", "points", (e) => {
            const id = idOf(e);
            if (id) handlers.current.onSelect(id);
          });
          map.on("mousemove", "points", (e) => {
            const f = e.features?.[0];
            if (!f || !map) return;
            map.getCanvas().style.cursor = "pointer";
            handlers.current.onHover(String(f.properties?.id ?? ""));
            const [lng, lat] = (f.geometry as GeoJSON.Point).coordinates;
            tip.setLngLat([lng, lat]).setText(String(f.properties?.name ?? "")).addTo(map);
          });
          map.on("mouseleave", "points", () => {
            if (!map) return;
            map.getCanvas().style.cursor = "";
            handlers.current.onHover(null);
            tip.remove();
          });
          // Un groupe : la liste de ses commerces s'ouvre, un clic sur un nom ouvre directement sa fiche.
          let group: maplibregl.Popup | null = null;
          map.on("click", "clusters", async (e) => {
            const f = e.features?.[0];
            if (!f || !map) return;
            tip.remove();
            const src = map.getSource("pts") as GeoJSONSource;
            const clusterId = Number(f.properties?.cluster_id);
            const count = Number(f.properties?.point_count ?? 0);
            const [lng, lat] = (f.geometry as GeoJSON.Point).coordinates;
            const leaves = (await src.getClusterLeaves(clusterId, 12, 0)) as GeoJSON.Feature[];
            // Sur grand écran, la liste des résultats flotte à gauche : près d'elle, la liste s'ouvre à droite du groupe.
            const wide = map.getContainer().clientWidth >= 900;
            const nearPanel = wide && map.project([lng, lat]).x < 800;
            group?.remove();
            group = new maplibregl.Popup({ closeButton: false, offset: 20, maxWidth: "300px", className: "dv-map-list", ...(nearPanel ? { anchor: "left" as const } : {}) });
            const box = document.createElement("div");
            box.setAttribute("data-groupe", "");
            const head = document.createElement("p");
            head.className = "dv-map-list-head";
            head.textContent = `${count} commerces ici`;
            box.append(head);
            const list = document.createElement("ul");
            for (const leaf of leaves.sort((a, b) => Number(a.properties?.n) - Number(b.properties?.n))) {
              const li = document.createElement("li");
              const b = document.createElement("button");
              b.type = "button";
              const dot = document.createElement("span");
              dot.className = "dv-map-list-dot";
              dot.style.background = COLOR[(leaf.properties?.s as keyof typeof COLOR) ?? "correct"] ?? COLOR.correct;
              const name = document.createElement("span");
              name.className = "dv-map-list-name";
              name.textContent = String(leaf.properties?.name ?? "");
              const n = document.createElement("span");
              n.className = "dv-map-list-n";
              n.textContent = `n° ${leaf.properties?.n ?? ""}`;
              b.append(dot, name, n);
              b.addEventListener("click", () => {
                group?.remove();
                handlers.current.onSelect(String(leaf.properties?.id ?? ""));
              });
              li.append(b);
              list.append(li);
            }
            box.append(list);
            {
              const zoom = document.createElement("button");
              zoom.type = "button";
              zoom.className = "dv-map-list-zoom";
              zoom.textContent = count > leaves.length ? `Zoomer pour voir les ${count}` : "Zoomer sur ce groupe";
              zoom.addEventListener("click", async () => {
                group?.remove();
                const z = await src.getClusterExpansionZoom(clusterId);
                map?.easeTo({ center: [lng, lat], zoom: z + 0.4, duration: 700 });
              });
              box.append(zoom);
            }
            group.setLngLat([lng, lat]).setDOMContent(box).addTo(map);
          });
          map.on("mouseenter", "clusters", () => map && (map.getCanvas().style.cursor = "pointer"));
          map.on("mouseleave", "clusters", () => map && (map.getCanvas().style.cursor = ""));
          // Les crédits des fonds de carte restent repliés (un clic sur « i » les déplie).
          el.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          el.querySelector(".maplibregl-ctrl-attrib")?.removeAttribute("open");
          setReady(true);
        });
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      ro.disconnect();
      mapRef.current = null;
      map?.remove();
    };
  }, []);

  // Les commerces : mise à jour des repères et cadrage (la liste flotte à gauche sur grand écran).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource("pts") as GeoJSONSource | undefined)?.setData(toData(results));
    if (results.length) {
      const b = new maplibregl.LngLatBounds();
      results.forEach((r) => b.extend([r.lng, r.lat]));
      const wide = map.getContainer().clientWidth >= 900;
      map.fitBounds(b, { padding: { left: wide ? 470 : 40, top: 80, right: 60, bottom: 80 }, maxZoom: 15.6, pitch: 55, bearing: -15, duration: 0 });
    } else {
      map.jumpTo({ center: [center.lng, center.lat], zoom: 12.5 });
    }
  }, [results, center, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (map && ready) map.setFilter("active", ["==", ["get", "id"], activeId ?? ""]);
  }, [activeId, ready]);

  // Fiche ouverte : on descend au niveau de la rue, vue inclinée sur les immeubles.
  useEffect(() => {
    const map = mapRef.current;
    const target = focusId ? results.find((r) => r.externalId === focusId) : null;
    if (map && ready && target) map.flyTo({ center: [target.lng, target.lat], zoom: Math.max(map.getZoom(), 16.6), pitch: 62, speed: 1.1, essential: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on ne revole que lorsque la fiche change, pas quand la liste se complète
  }, [focusId, ready]);

  return (
    <div className="dv-map3d relative h-full w-full">
      <div ref={box} className="h-full w-full" data-carte3d />
      {failed && <p className="absolute inset-0 grid lg:pl-[29rem] place-items-center px-6 text-center text-sm text-encre-500">Le fond de carte ne répond pas pour l&apos;instant. Réessayez dans un moment, ou restez sur la planète.</p>}
    </div>
  );
}
