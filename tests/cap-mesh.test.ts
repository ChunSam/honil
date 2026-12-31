import { expect, it, vi } from "vitest";
import type { BufferGeometry } from "three";
import { geoBounds } from "d3-geo";
import CapMesh, { extent } from "../src/globe/cap-mesh";
import CapStroke from "../src/globe/cap-stroke";
import { capGeometry } from "../src/globe/surface";
import type { Polygon } from "geojson";

// The packages look for a global copy of three.js in the browser.
vi.hoisted(() => vi.stubGlobal("window", {}));

const square = (x: number, size: number): Polygon => ({
  type: "Polygon",
  coordinates: [
    [
      [x, 0],
      [x, size],
      [x + size, size],
      [x + size, 0],
      [x, 0],
    ],
  ],
});
const cap = (g: Polygon): BufferGeometry =>
  CapMesh(g.coordinates, 0, 100, false, true, false, 1);
const area = (mesh: BufferGeometry) => {
  // Texture positions span the outline, so their faces add up to one square.
  const uv = mesh.getAttribute("uv"),
    index = mesh.getIndex()!;
  let sum = 0;
  for (let i = 0; i < index.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => index.getX(i + k));
    sum +=
      Math.abs(
        (uv.getX(b) - uv.getX(a)) * (uv.getY(c) - uv.getY(a)) -
          (uv.getY(b) - uv.getY(a)) * (uv.getX(c) - uv.getX(a)),
      ) / 2;
  }
  return sum;
};

it("covers an outline with and without inner samples", () => {
  for (const size of [0.5, 6])
    expect(area(cap(capGeometry(square(20, size)) as Polygon))).toBeCloseTo(1);
});

it("keeps the mesh of an equal outline and builds a new one otherwise", () => {
  const first = capGeometry(square(30, 3)) as Polygon,
    again = capGeometry(square(30, 3)) as Polygon,
    other = capGeometry(square(30, 3.1)) as Polygon;
  expect(again.coordinates).toBe(first.coordinates);
  expect(cap(again)).toBe(cap(first));
  expect(cap(other)).not.toBe(cap(first));
  const line = CapStroke(first, 100, 1);
  expect(CapStroke(again, 100, 1)).toBe(line);
  const n = first.coordinates[0].length;
  expect(line.getIndex()!.count).toBe(2 * (n - 1));
  expect(line.getAttribute("position").count).toBe(n);
});

it("leaves long edges to the package", () => {
  const line = CapStroke(square(40, 10), 100, 1);
  expect(line.getAttribute("position").count).toBeGreaterThan(30);
});

it("draws no line where the data stops at 180 degrees", () => {
  const { coordinates } = square(179.5, 0.5);
  const line = CapStroke({ type: "Polygon", coordinates }, 100, 1);
  const index = [...line.getIndex()!.array];
  expect(index).toEqual([0, 1, 1, 2, 3, 4]);
  expect(line.groups).toEqual([{ start: 0, count: 6, materialIndex: 0 }]);
});

it("measures an outline as d3 does, apart from the bulge of its edges", () => {
  const ring = (west: number, south: number, size: number) =>
    (capGeometry(square(west, size)) as Polygon).coordinates.map((r) =>
      r.map(([x, y]) => [x, y + south]),
    );
  for (const [west, south, size] of [
    [20, 30, 0.5],
    [20, 30, 0.995],
    [-170, -60, 25],
    [100, 60, 20],
    [100, 70, 19.5],
  ]) {
    const rings = ring(west, south, size);
    const [[w, s], [e, n]] = geoBounds({ type: "Polygon", coordinates: rings });
    extent(rings).forEach((v, i) =>
      expect(Math.abs(v - [w, s, e, n][i])).toBeLessThan(0.001),
    );
  }
  // An outline wound the wrong way is the rest of the globe.
  const back = ring(20, 30, 5).map((r) => r.slice().reverse());
  expect(extent(back)).toEqual([-180, -90, 180, 90]);
});
