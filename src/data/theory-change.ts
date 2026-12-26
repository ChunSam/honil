import type { Position } from "geojson";
import { activeOverlays, type OverlayFeature } from "./merge";

// Vertices that only one of the two theories draws in this year.
export function changedPoints(
  overlays: OverlayFeature[],
  year: number,
  from: string,
  to: string,
): Position[] {
  const vertices = (theory: string) => {
    const points = new Map<string, Position>();
    for (const { geometry, properties } of activeOverlays(
      overlays,
      year,
      theory,
    )) {
      if (properties.theory !== theory) continue;
      for (const point of geometry?.coordinates.flat() ?? [])
        points.set(point.join(), point);
    }
    return points;
  };
  const before = vertices(from),
    after = vertices(to);
  return [
    ...[...before].filter(([key]) => !after.has(key)),
    ...[...after].filter(([key]) => !before.has(key)),
  ].map(([, point]) => point);
}
