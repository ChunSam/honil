import { geoArea, geoCentroid, geoDistance } from "d3-geo";
import type { MultiPolygon, Polygon, Position } from "geojson";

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

// Where to look for a change on the map, or nothing while most of it is already
// on screen. Never zooms in, and zooms out only as far as the change needs.
export function changeCamera(
  points: Position[],
  view: Location & { altitude: number },
  onScreen: (location: Location) => boolean,
) {
  const shown = points.filter(([lng, lat]) => onScreen({ lat, lng })).length;
  if (!points.length || shown * 2 >= points.length) return;
  const [lng, lat] = geoCentroid({ type: "MultiPoint", coordinates: points });
  const radius = Math.max(
    ...points.map(([x, y]) => geoDistance([lng, lat], [x, y])),
  );
  // globe.gl's camera sees 25 degrees to each side of its center.
  const fit = (1.2 * radius) / Math.tan((25 * Math.PI) / 180);
  return clampCamera({ lat, lng, altitude: Math.max(view.altitude, fit) });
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
