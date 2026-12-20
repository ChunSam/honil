import type { Polygon } from "geojson";
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { booleanPointInPolygon } from "../src/globe/point-in-polygon";

// Load the real package. The build alias would compare the copy with itself.
const library = createRequire(import.meta.url)(
  "@turf/boolean-point-in-polygon",
);
const turf: typeof booleanPointInPolygon =
  library.booleanPointInPolygon ?? library.default ?? library;

// Deterministic samples keep a failure reproducible.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

it("matches the library on irregular outlines, holes and edges", () => {
  for (let k = 0; k < 60; k++) {
    const ring = (radius: number, n: number) => {
      const points = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 2 * Math.PI,
          r = radius * (0.5 + random() / 2);
        return [30 + r * Math.cos(a), 10 + r * Math.sin(a)];
      });
      return [...points, points[0]];
    };
    const polygon: Polygon = {
      type: "Polygon",
      coordinates: [ring(20, 5 + k * 4), ring(4, 12)],
    };
    const points = Array.from({ length: 400 }, () => [
      8 + random() * 44,
      -12 + random() * 44,
    ]);
    points.push(...polygon.coordinates.flat());
    for (const p of points)
      expect(booleanPointInPolygon(p, polygon), String(p)).toBe(
        turf(p, polygon),
      );
  }
});

it("accepts horizontal, vertical and repeated edges", () => {
  const polygon: Polygon = {
    type: "Polygon",
    coordinates: [
      [
        [0, 0],
        [4, 0],
        [4, 4],
        [4, 4],
        [2, 4],
        [2, 2],
        [0, 2],
        [0, 0],
      ],
    ],
  };
  for (let x = -1; x <= 5; x += 0.5)
    for (let y = -1; y <= 5; y += 0.5)
      expect(booleanPointInPolygon([x, y], polygon), [x, y].join()).toBe(
        turf([x, y], polygon),
      );
});
