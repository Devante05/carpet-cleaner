import { business } from "./business";

type CircleFeature = {
  type: "Feature";
  properties: Record<string, never>;
  geometry: {
    type: "Polygon";
    coordinates: [number, number][][];
  };
};

/**
 * Builds a GeoJSON polygon approximating the service radius around the home
 * base (flat-earth approximation, accurate to a fraction of a mile at 15 mi).
 */
export function serviceAreaCirclePolygon(steps = 72): CircleFeature {
  const { baseLat, baseLng, radiusMiles } = business.serviceArea;
  const latRadians = (baseLat * Math.PI) / 180;
  const deltaLat = radiusMiles / 69.0;
  const deltaLng = radiusMiles / (69.172 * Math.cos(latRadians));

  const ring: [number, number][] = [];
  for (let index = 0; index <= steps; index += 1) {
    const angle = ((index % steps) / steps) * 2 * Math.PI;
    const lng = baseLng + deltaLng * Math.cos(angle);
    const lat = baseLat + deltaLat * Math.sin(angle);
    ring.push([Number(lng.toFixed(5)), Number(lat.toFixed(5))]);
  }

  return {
    type: "Feature",
    properties: {},
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}
