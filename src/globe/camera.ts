import { geoArea, geoCentroid } from "d3-geo";
import type { MultiPolygon, Polygon } from "geojson";

// Above the surface, in globe radii.
export const minAltitude = 0.08;
export const maxAltitude = 3;

// Older shared links can hold any altitude parseCamera accepts.
export function clampCamera({
  lat,
  lng,
  altitude,
}: Location & { altitude: number }) {
  return {
    lat,
    lng,
    altitude: Math.max(minAltitude, Math.min(maxAltitude, altitude)),
  };
}

export function parseCamera(raw: string | null) {
  const fields = raw?.split(",");
  if (
    fields?.length !== 3 ||
    !fields.every((field) => /^-?(?:\d+\.?\d*|\.\d+)$/.test(field.trim()))
  )
    return;
  const [lat, lng, altitude] = fields.map(Number);
  // globe.gl limits camera distance to 100 radii, including the globe itself.
  if (
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    altitude > 0 &&
    altitude <= 99
  )
    return { lat, lng, altitude };
}

type Location = { lat: number; lng: number };

export function eventCamera({ lat, lng }: Location, altitude: number) {
  return clampCamera({ lat, lng, altitude });
}

// Show the region around an event when arriving from a country history.
export function historyCamera(location: Location) {
  return formatCamera(eventCamera(location, 0.2));
}

export function formatCamera({
  lat,
  lng,
  altitude,
}: Location & { altitude: number }) {
  // Keep tiny coordinates in decimal notation for parseCamera.
  return [lat, lng, altitude].map((value) => value.toFixed(6)).join(",");
}

// Perspective projection normally scales with height. Keep the same field of
// view across the shorter dimension on phones, independent of saved altitude.
export function viewportZoom(width: number, height: number) {
  return width <= 640 ? Math.min(1, width / height) : 1;
}

// Aim at the largest part, since the center of scattered land can be open sea.
export function featureCenter(geometry: Polygon | MultiPolygon) {
  const parts =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  const [largest] = parts
    .map((coordinates) => ({ type: "Polygon" as const, coordinates }))
    .sort((a, b) => geoArea(b) - geoArea(a));
  const [lng, lat] = geoCentroid(largest);
  return { lat, lng };
}
