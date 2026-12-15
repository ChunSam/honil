import { geoLength } from "d3-geo";
import type { PolityFeature } from "../data/loader";
import type { Position } from "geojson";

export type BorderPath = { points: Position[]; dashed: boolean };

export function borderPaths({
  geometry,
  properties: p,
}: PolityFeature): BorderPath[] {
  if (p.source !== "overlay") return [];
  if (
    p.confidence === 1 &&
    !p.clipOnly &&
    !p.relabel &&
    geometry.type === "Polygon"
  )
    return [{ points: geometry.coordinates[0], dashed: true }];
  if (!p.unsupportedSegments) return [];
  return [
    ...(p.supportedSegments ?? []).map((points) => ({ points, dashed: false })),
    ...p.unsupportedSegments.map((points) => ({ points, dashed: true })),
  ];
}

// globe.gl measures dash and gap as fractions of the whole path.
export function dashCount(points: Position[]) {
  const radians = geoLength({ type: "LineString", coordinates: points });
  return Math.max(3, Math.round((radians * 180) / Math.PI / 0.6));
}
