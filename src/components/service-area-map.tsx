"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MapLibreMap } from "maplibre-gl";
import { business } from "@/lib/business";
import { serviceAreaCirclePolygon } from "@/lib/map";
import { PinIcon } from "./icons";

/**
 * Free, token-less map rendered with MapLibre GL and OpenFreeMap vector tiles
 * (OpenStreetMap data). Draws the 15-mile service radius around the home base.
 */
const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const LOAD_TIMEOUT_MS = 15000;
/**
 * MapLibre resolves its worker relative to the bundle URL, which Turbopack
 * doesn't emit. We serve a copy of node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs
 * from public/maplibre and point MapLibre at it explicitly. Keep the copy in
 * sync when upgrading maplibre-gl (see README).
 */
const WORKER_URL = "/maplibre/maplibre-gl-worker.mjs";

type MapStatus = "loading" | "ready" | "error";

export function ServiceAreaMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<MapStatus>("loading");
  const { baseLng, baseLat, baseZip, city, state, radiusMiles } = business.serviceArea;

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;
    const timeout = window.setTimeout(() => {
      if (!cancelled) {
        setStatus((current) => (current === "loading" ? "error" : current));
      }
    }, LOAD_TIMEOUT_MS);

    (async () => {
      try {
        const maplibregl = await import("maplibre-gl");
        if (cancelled || !containerRef.current) return;

        maplibregl.setWorkerUrl(WORKER_URL);

        map = new maplibregl.Map({
          container: containerRef.current,
          style: MAP_STYLE_URL,
          center: [baseLng, baseLat],
          zoom: 9.2,
          minZoom: 8,
          maxZoom: 13,
          scrollZoom: false,
          cooperativeGestures: true,
          attributionControl: { compact: true },
        });

        map.addControl(
          new maplibregl.NavigationControl({ showCompass: false }),
          "top-right",
        );

        const markerElement = document.createElement("div");
        markerElement.style.cssText =
          "width:16px;height:16px;border-radius:9999px;background:#1c1917;border:3px solid #fbf8f3;box-shadow:0 0 0 2px rgba(28,25,23,0.35);";
        new maplibregl.Marker({ element: markerElement })
          .setLngLat([baseLng, baseLat])
          .addTo(map);

        map.on("load", () => {
          if (cancelled || !map) return;
          map.addSource("service-area", {
            type: "geojson",
            data: serviceAreaCirclePolygon(),
          });
          map.addLayer({
            id: "service-area-fill",
            type: "fill",
            source: "service-area",
            paint: { "fill-color": "#c8302b", "fill-opacity": 0.16 },
          });
          map.addLayer({
            id: "service-area-outline",
            type: "line",
            source: "service-area",
            paint: { "line-color": "#b02420", "line-width": 2 },
          });
          window.clearTimeout(timeout);
          setStatus("ready");
        });

        map.on("error", (event) => {
          console.error("MapLibre error:", event.error);
        });
      } catch (error) {
        console.error("Failed to initialize the service area map:", error);
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      map?.remove();
    };
  }, [baseLat, baseLng]);

  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-[1.35rem] bg-cream-100 sm:h-[430px]">
      {/*
        MapLibre adds .maplibregl-map { position: relative } to this element,
        which overrides Tailwind's `absolute` (same specificity, later in the
        cascade) and collapses an inset-0 box to zero height. Give it explicit
        full height instead so the canvas can size itself.
      */}
      <div
        ref={containerRef}
        role="img"
        aria-label={`Map showing the ${radiusMiles}-mile service area around ${baseZip} in ${city}, ${state}`}
        className="h-full w-full"
      />

      {status === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-cream-100">
          <span className="text-sm font-medium text-ink-500">Loading map…</span>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-cream-100 p-6 text-center">
          <PinIcon className="h-6 w-6 text-brand-600" />
          <p className="text-sm font-semibold text-ink-900">
            Serving a {radiusMiles}-mile radius around {baseZip}
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-ink-500">
            The interactive map couldn&apos;t load. We cover {city}, {state} and
            nearby communities within {radiusMiles} miles of {baseZip}.
          </p>
        </div>
      ) : null}

      {status === "ready" ? (
        <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink-900/85 px-3 py-1.5 text-xs font-medium text-cream-50 backdrop-blur">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-brand-500 align-middle" />
          {radiusMiles}-mile radius from {baseZip}
        </div>
      ) : null}
    </div>
  );
}
