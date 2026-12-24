import type { PolityFeature } from "../data/loader";
import { booleanPointInPolygon } from "./point-in-polygon.ts";

// The polity that paints a point, or none.
export function ownerAt(rows: PolityFeature[], point: number[]) {
  return rows.find(({ geometry: g }) =>
    (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some(
      (coordinates) =>
        booleanPointInPolygon(point, { type: "Polygon", coordinates }),
    ),
  );
}
