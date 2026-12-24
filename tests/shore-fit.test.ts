import { capGeometry } from "../src/globe/surface";
import { expect, it } from "vitest";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import type { PolityFeature } from "../src/data/loader";
import type { CoastAtlas } from "../src/globe/world-coast";
const shape = (points: number[][]) =>
  ({
    type: "Feature",
    geometry: { type: "Polygon", coordinates: [points] },
    properties: { source: "cliopatria" },
  }) as PolityFeature;
const mainland = shape([
  [0, 0],
  [1, 0],
  [1, -1],
  [0, -1],
  [0, 0],
]);
const coast = (x: number, y: number) => y < 0.06 && x > 0.25 && x < 0.75;
it("fits an isolated coastal cut while leaving the source and endpoints intact", () => {
  const [f] = shoreFit([mainland], coast);
  const ring = f.geometry.coordinates[0] as number[][];
  expect(ring.some(([x, y]) => x > 0.25 && x < 0.75 && y > 0.06)).toBe(true);
  expect(ring[0]).toEqual([0, 0]);
  expect(mainland.geometry.coordinates[0]).toHaveLength(5);
});
it("leaves shared edges, conflicts, dry boundaries and separate islands alone", () => {
  const other = shape([
    [0.45, 0.04],
    [0.55, 0.04],
    [0.55, 0.02],
    [0.45, 0.02],
    [0.45, 0.04],
  ]);
  for (const land of [() => true, () => false])
    expect(shoreFit([mainland], land)[0]).toBe(mainland);
  expect(shoreFit([mainland, other], coast)[0]).toBe(mainland);
});
it("queries actual coast triangles and uniform cells", () => {
  const atlas: CoastAtlas = { overview: Array(648).fill(0), detail: [] };
  const tile = (atlas.overview[9 * 36 + 18] = Array(400).fill(0));
  tile[0] = [[0, 0, 500000, 0, 0, 500000], [0, 1, 2], []];
  tile[1] = 1;
  expect(isLand(atlas, 0.1, 0.1)).toBe(true);
  expect(isLand(atlas, 0.4, 0.4)).toBe(false);
  expect(isLand(atlas, 0.7, 0.4)).toBe(true);
});
it("subdivides long edges and protects nonadjacent peninsulas from bridging", () => {
  const g = capGeometry({
    type: "Polygon",
    coordinates: [
      [
        [0, 0],
        [0, 0.1],
        [0.09, 0.1],
        [0.09, 0.02],
        [0.11, 0.02],
        [0.11, 0.1],
        [0.2, 0.1],
        [0.2, 0],
        [0, 0],
      ],
    ],
  });
  expect(
    (g.coordinates[0] as number[][]).some(
      ([x, y]) => x > 0.08 && x < 0.12 && y === 0,
    ),
  ).toBe(true);
  const long = capGeometry({
    type: "Polygon",
    coordinates: [
      [
        [0, 0],
        [0, 1],
        [5, 1],
        [5, 0],
        [0, 0],
      ],
    ],
  });
  expect(
    (long.coordinates[0] as number[][]).some(
      ([x, y]) => x > 2 && x < 3 && y === 0,
    ),
  ).toBe(true);
});

it("connects consecutive dry endpoints to a shore for parented and ordinary land", () => {
  const wide = shape([
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
    [3, -2],
    [0, -2],
    [0, 0],
  ]);
  const land = (x: number, y: number) =>
    x >= 0 && x <= 3 && y <= 0.12 && y >= -2;
  for (const f of [
    wide,
    { ...wide, properties: { ...wide.properties, parents: [mainland] } },
  ]) {
    const [result] = shoreFit([f], land, true);
    const r = result.geometry.coordinates[0] as number[][];
    expect(r.some(([x, y]) => Math.abs(x - 1) < 0.01 && y > 0.12)).toBe(true);
    expect(r.some(([x, y]) => Math.abs(x - 2) < 0.01 && y > 0.12)).toBe(true);
  }
});
it("protects a dry front shared by another country even with nearby water", () => {
  const other = shape([
    [0, 0],
    [0, 0.04],
    [1, 0.04],
    [1, 0],
    [0, 0],
  ]);
  const [result] = shoreFit([mainland, other], (_x, y) => y < 0.09, true);
  const ring = result.geometry.coordinates[0] as number[][];
  expect(ring.some(([x, y]) => x >= 0 && x <= 1 && y > 0)).toBe(false);
});
import { existsSync, readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { displayBorders } from "../src/globe/border-display";
import { checkGraph, graph } from "../scripts/boundaries/graph";
it.skipIf(!existsSync("public/data/base/1815.topojson"))(
  "keeps sampled coastal runs simple across the 1818 world",
  () => {
    const read = (p: string) =>
      JSON.parse(readFileSync("public/data/base/" + p, "utf8"));
    const atlas = read("coast.json");
    const rows = displayBorders(toPolities(read("1815.topojson")));
    const updated = shoreFit(rows, (x, y) => isLand(atlas, x, y), true);
    for (const [i, f] of updated.entries()) {
      if (rows[i] === f) continue;
      const g = f.geometry;
      const parts = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      for (const part of parts) {
        const data = [[[part[0]]]];
        checkGraph(graph(data), data);
      }
    }
  },
);
it("keeps the original display by default and allows a shore with a nearby inland neighbour in the pilot", () => {
  const strip = shape([
    [0, 0],
    [1, 0],
    [1, -0.1],
    [0, -0.1],
    [0, 0],
  ]);
  const inland = shape([
    [0, -0.1],
    [1, -0.1],
    [1, -1],
    [0, -1],
    [0, -0.1],
  ]);
  const land = (_x: number, y: number) => y < 0.1;
  expect(shoreFit([strip, inland], land)[0]).toBe(strip);
  const [result] = shoreFit([strip, inland], land, true);
  const ring = result.geometry.coordinates[0] as number[][];
  expect(ring.some(([x, y]) => x > 0.4 && x < 0.6 && y > 0.1)).toBe(true);
  expect(ring.filter(([, y]) => y <= -0.1)).toEqual([
    [1, -0.1],
    [0, -0.1],
  ]);
});
import { firstCrossing } from "../src/globe/ring-check";
it("locates intersecting segments for local shore fallback", () => {
  const a = [0, 0],
    b = [1, 1],
    c = [0, 1],
    d = [1, 0];
  expect(firstCrossing([a, b, c, d, a])).toEqual([a, b, c, d]);
  expect(firstCrossing([a, c, b, d, a])).toBeUndefined();
});

import { mergeYear } from "../src/data/merge";
import type { OverlayFeature } from "../src/data/merge";
it("does not freeze the whole mainland when supplementing one island of the same polity", () => {
  const base = {
    ...mainland,
    properties: { ...mainland.properties, id: "Q1", wikidata: "Q1" },
  };
  const island = {
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [0.3, 0.1],
          [0.4, 0.1],
          [0.4, -0.1],
          [0.3, -0.1],
          [0.3, 0.1],
        ],
      ],
    },
    properties: {
      id: "island",
      wikidata: "Q1",
      from: 1815,
      to: 1819,
      anchors: [{ kind: "island" }, { kind: "coast" }],
      replaces: [],
      theory: null,
      confidence: 2,
      unsupportedSegments: [],
    },
  } as unknown as OverlayFeature;
  const merged = mergeYear([base], [island], 1818, new Set());
  expect(merged).toHaveLength(2);
  expect(merged[0].properties.baseSegments).toBeUndefined();
});

it("keeps a coast ending at the date line within its original hemisphere", () => {
  const east = shape([
    [179, 0],
    [180, 0],
    [180, -1],
    [179, -1],
    [179, 0],
  ]);
  const west = shape([
    [-180, 0],
    [-179, 0],
    [-179, -1],
    [-180, -1],
    [-180, 0],
  ]);
  for (const f of [east, west]) {
    const [updated] = shoreFit(
      [f],
      (x, y) => x >= -180 && x < 180 && y < 0.05,
      true,
    );
    const ring = updated.geometry.coordinates[0] as number[][];
    expect(ring.every(([x]) => Math.abs(x) <= 180)).toBe(true);
  }
});
import { geoArea } from "d3-geo";
it.skipIf(!existsSync("public/data/base/2024.topojson"))(
  "never inverts or discards an island in a concave turn (Canada 2024)",
  () => {
    const read = (p: string) =>
      JSON.parse(readFileSync("public/data/base/" + p, "utf8"));
    const atlas = read("coast.json");
    const rows = displayBorders(toPolities(read("2024.topojson")));
    const updated = shoreFit(rows, (x, y) => isLand(atlas, x, y), true);
    const parts = (f: PolityFeature) =>
      f.geometry.type === "Polygon"
        ? [f.geometry.coordinates]
        : f.geometry.coordinates;
    for (const [i, f] of updated.entries()) {
      const before = parts(rows[i]);
      for (const [j, [ring]] of parts(f).entries()) {
        const area = geoArea({ type: "Polygon", coordinates: [ring] });
        if (
          area > 2 * Math.PI ||
          area <
            0.99 * geoArea({ type: "Polygon", coordinates: [before[j][0]] })
        )
          throw Error(f.properties.name + " " + j + " " + area);
      }
    }
  },
);

import { area, intersect } from "../scripts/remaining/measure";
import type { MultiPolygon } from "polygon-clipping";
it.skipIf(!existsSync("public/data/base/536.topojson"))(
  "does not add overlap near the Pallava coast in 538",
  () => {
    const read = (p: string) =>
      JSON.parse(readFileSync("public/data/base/" + p, "utf8"));
    const atlas = read("coast.json");
    const rows = displayBorders(toPolities(read("536.topojson")));
    const overlap = (pilot: boolean) => {
      const updated = shoreFit(rows, (x, y) => isLand(atlas, x, y), pilot);
      const [a, b] = ["Q1501306", "Q466803"].map((id) => {
        const g = updated.find((f) => f.properties.id === id)!.geometry;
        return (
          g.type === "Polygon" ? [g.coordinates] : g.coordinates
        ) as MultiPolygon;
      });
      return area(intersect(a, b));
    };
    expect(overlap(true)).toBeLessThanOrEqual(overlap(false) + 1e-6);
  },
);
it("does not grow a claim into ground another country already holds", () => {
  // The strip lies inside the other claim, whose own edges are far away.
  const strip = shape([
    [0.5, 0.6],
    [1.5, 0.6],
    [1.5, 0.4],
    [0.5, 0.4],
    [0.5, 0.6],
  ]);
  const wide = shape([
    [0, 1.5],
    [2, 1.5],
    [2, -1],
    [0, -1],
    [0, 1.5],
  ]);
  const land = (_x: number, y: number) => y < 0.7;
  const top = (f: PolityFeature) =>
    Math.max(...(f.geometry.coordinates[0] as number[][]).map(([, y]) => y));
  expect(top(shoreFit([strip], land, true)[0])).toBeGreaterThan(0.69);
  expect(top(shoreFit([strip, wide], land, true)[0])).toBe(0.6);
  // Ground in a hole of the other claim is free.
  const hole = structuredClone(wide);
  (hole.geometry.coordinates as number[][][]).push([
    [0.2, 1.2],
    [0.2, 0],
    [1.8, 0],
    [1.8, 1.2],
    [0.2, 1.2],
  ]);
  expect(top(shoreFit([strip, hole], land, true)[0])).toBeGreaterThan(0.69);
});
it("checks a claim again after a bank crosses water", () => {
  const strip = shape([
    [0.3, 0.6],
    [3.5, 0.6],
    [3.5, 0.4],
    [0.3, 0.4],
    [0.3, 0.6],
  ]);
  // The rival starts in the strait, so its edge is far from both shores.
  const rival = shape([
    [1.5, 2],
    [5, 2],
    [5, -1.5],
    [1.5, -1.5],
    [1.5, 2],
  ]);
  const land = (x: number, y: number) => y < 0.7 && !(x > 1.1 && x < 1.9);
  const ring = shoreFit([strip, rival], land, true)[0].geometry
    .coordinates[0] as number[][];
  const top = (from: number, to: number) =>
    Math.max(...ring.filter(([x]) => x > from && x < to).map(([, y]) => y));
  expect(top(0, 1)).toBeGreaterThan(0.69);
  expect(top(2, 4)).toBe(0.6);
});
it("fits a mainland that a small piece of the same country already overlaps", () => {
  const part = (points: number[][]) => [points];
  const mainland = part([
    [0, 0.6],
    [4, 0.6],
    [4, -1],
    [0, -1],
    [0, 0.6],
  ]);
  // The source draws this piece across the southern edge.
  const piece = part([
    [1.9, -0.9],
    [2.1, -0.9],
    [2.1, -1.1],
    [1.9, -1.1],
    [1.9, -0.9],
  ]);
  const both = {
    ...shape([]),
    geometry: { type: "MultiPolygon", coordinates: [mainland, piece] },
  } as PolityFeature;
  const land = (_x: number, y: number) => y < 0.7;
  const top = () =>
    Math.max(
      ...(
        shoreFit([both], land, true)[0].geometry.coordinates[0] as number[][][]
      )[0].map(([, y]) => y),
    );
  expect(top()).toBeGreaterThan(0.69);
});
