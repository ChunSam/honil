import { expect, it } from "vitest";
import clip from "polygon-clipping";
import type { PolityFeature } from "../src/data/loader";
import { displayBorders } from "../src/globe/border-display";
import { createPolityReuse } from "../src/globe/reuse";

function shape(id: string, points: number[][]): PolityFeature {
  return {
    type: "Feature",
    properties: {
      id,
      name: id,
      from: 1,
      to: 2,
      polityFrom: 1,
      polityTo: 2,
      wikipedia: "",
      wikidata: "",
      source: "cliopatria",
    },
    geometry: { type: "Polygon", coordinates: [[...points, points[0]]] },
  };
}
const a = shape("a", [
  [0, 0],
  [0.1, 0],
  [0.1, 0.1],
  [0, 0.1],
]);
const b = shape("b", [
  [0.1, 0.1],
  [0.1, 0],
  [0, 0],
  [0, -1],
  [1, -1],
  [1, 0.1],
]);
const ring = (f: PolityFeature) => f.geometry.coordinates[0] as clip.Ring;
it("rounds a shared stair identically in both directions, preserving the union and source", () => {
  const [x, y] = displayBorders([a, b]);
  expect(ring(x).length).toBeGreaterThan(5);
  expect(ring(x).slice(0, -2)).toEqual(ring(y).slice(0, -4).reverse());
  expect(clip.intersection([ring(x)], [ring(y)])).toEqual([]);
  expect(
    clip.xor(
      clip.union([ring(x)], [ring(y)]),
      clip.union([ring(a)], [ring(b)]),
    ),
  ).toEqual([]);
  expect(ring(a)).toHaveLength(5);
});
it("pins junctions, narrow channels, unmatched edges and styled overlays", () => {
  const third = shape("c", [
    [0.1, 0],
    [0.2, 0.01],
    [0.2, 0.02],
  ]);
  const close = shape("d", [
    [0.099, -0.1],
    [0.099, 0.2],
    [0.098, 0.2],
  ]);
  for (const rows of [
    [a],
    [a, b, third],
    [a, b, close],
    [a, { ...b, properties: { ...b.properties, source: "overlay" as const } }],
  ])
    expect(displayBorders(rows)[0]).toBe(a);
});
it("invalidates a mesh if the adjacent owner disappears", () => {
  const reuse = createPolityReuse();
  const [x] = reuse(displayBorders([a, b]));
  expect(reuse(displayBorders([a, b]))[0]).toBe(x);
  expect(reuse(displayBorders([a]))[0]).toBe(a);
});
it("restores the source T junction only for the two simultaneous Xia and Shang rows", () => {
  const u = [115.30020810723681, 34.441473179267],
    t = [115.2036807957403, 34.407698600185704],
    v = [114.84145181688626, 34.280954570713426];
  const x = shape("Q169705", [u, v, [115, 35]]);
  const s = shape("Q128938", [t, u, [115.4, 34]]);
  x.properties.row = 52;
  s.properties.row = 56;
  const before = structuredClone([x, s]);
  function overlap([a, b]: PolityFeature[]) {
    if (a.geometry.type !== "Polygon" || b.geometry.type !== "Polygon")
      throw Error();
    return clip.intersection(
      a.geometry.coordinates as clip.Polygon,
      b.geometry.coordinates as clip.Polygon,
    );
  }
  expect(overlap([x, s])).toHaveLength(1);
  const after = displayBorders([x, s]);
  expect(overlap(after)).toHaveLength(0);
  expect([x, s]).toEqual(before);
  expect(displayBorders([x])[0]).toBe(x);
  expect(displayBorders(after)).toEqual(after);
  const reuse = createPolityReuse();
  reuse([x, s]);
  expect(reuse(after)[0]).not.toBe(x);
  s.properties.row = 55;
  expect(displayBorders([x, s])[0]).toBe(x);
});
it("preserves the original shared corner when subdividing the T", () => {
  const u = [115.30020810723681, 34.441473179267],
    t = [115.2036807957403, 34.407698600185704],
    v = [114.84145181688626, 34.280954570713426],
    w = [115.2143718, 35.25856];
  const x = shape("Q169705", [w, u, v, [114.8, 35]]);
  const s = shape("Q128938", [t, u, w, [116, 35], [116, 34]]);
  x.properties.row = 52;
  s.properties.row = 56;
  const after = displayBorders([x, s]);
  expect(after[1]).toBe(s);
  expect(after[0].geometry.coordinates[0]).toEqual([
    w,
    u,
    t,
    v,
    [114.8, 35],
    w,
  ]);
  expect(displayBorders(after)).toEqual(after);
});
