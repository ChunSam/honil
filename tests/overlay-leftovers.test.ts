import { afterEach, expect, it } from "vitest";
import type { PolityFeature } from "../src/data/loader";
import recipes from "../data-src/overlay-leftovers.json";
import {
  joinLeftovers,
  leftoverVersions,
  setLeftovers,
} from "../src/data/overlay-leftovers";

const box = (w: number, s: number, e: number, n: number) => [
  [w, s],
  [w, n],
  [e, n],
  [e, s],
  [w, s],
];
const feature = (properties: object, coordinates: number[][][][]) =>
  ({
    type: "Feature",
    properties,
    geometry: { type: "MultiPolygon", coordinates },
  }) as unknown as PolityFeature;
const strip = box(1, 0, 1.1, 0.1),
  far = box(3, 0, 3.1, 0.1),
  main = box(0, 1, 9, 9);
const rows = () => [
  feature({ id: "L", source: "cliopatria", baseSegments: [strip, far, main] }, [
    [main],
    [strip],
    [far],
  ]),
  feature({ id: "G", source: "overlay", overlayId: "g-1" }, [
    [box(0, 0, 1, 1)],
  ]),
];
const rule = (reviewed: boolean) => ({
  id: "t",
  overlay: "g-1",
  from: "L",
  max_km2: 400,
  reviewed,
});
afterEach(() => setLeftovers());

it("joins the strips beside an overlay and leaves other pieces", () => {
  setLeftovers([rule(true)]);
  const input = rows();
  const [l, g] = joinLeftovers(input);
  expect(l.geometry.coordinates).toEqual([[main], [far]]);
  expect(l.properties.baseSegments).toEqual([far, main]);
  expect(g.geometry.type).toBe("Polygon");
  const ring = g.geometry.coordinates[0] as number[][];
  expect(Math.max(...ring.map((p) => p[0]))).toBe(1.1);
  let turn = 0;
  for (let i = 1; i < ring.length; i++)
    turn += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1];
  expect(turn).toBeLessThan(0);
  expect(input).toEqual(rows());
});

it("shows drafts only in the preview", () => {
  setLeftovers([rule(false)]);
  const input = rows();
  expect(joinLeftovers(input)).toBe(input);
  expect(leftoverVersions(["g-1"])).toEqual([]);
  setLeftovers([rule(false)], true);
  expect(joinLeftovers(input)).not.toBe(input);
  expect(leftoverVersions(["g-1"])).toEqual(["t"]);
  expect(leftoverVersions(["g-2"])).toEqual([]);
});

it("gives every recipe sources and capped confidence", () => {
  for (const r of recipes) {
    expect(r.sources.length).toBeGreaterThan(0);
    for (const s of r.sources) expect(s.url).toMatch(/^https:/);
    if (!r.reviewed) expect(r.confidence).toBeLessThanOrEqual(2);
  }
});

it("moves the land on the overlay's side of a known line", () => {
  setLeftovers([{ ...rule(true), cut: box(0, 0.5, 2, 3) }]);
  const [l, g] = joinLeftovers(rows());
  // The first piece loses its corner up to the line.
  const [ring] = l.geometry.coordinates[0] as number[][][];
  expect(ring).toContainEqual([2, 3]);
  expect(ring).not.toContainEqual([0, 1]);
  const own = g.geometry.coordinates.flat() as unknown as number[][];
  expect(own).toContainEqual([2, 3]);
  // No border line of the old owner is left inside.
  for (const path of l.properties.baseSegments!)
    for (const [x, y] of path) expect(x < 2 && y > 0.5 && y < 3).toBe(false);
});
