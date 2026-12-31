import clip, { type MultiPolygon, type Ring } from "polygon-clipping";
import { expect, it } from "vitest";
import { holds, innerPoint, pinched } from "../src/data/inner-point";
import { origins } from "../src/data/source-fragments";

const box = (w: number, s: number, e: number, n: number): Ring => [
  [w, s],
  [w, n],
  [e, n],
  [e, s],
  [w, s],
];
// What origins() must answer, by a full sweep of each pair.
const swept = (near: MultiPolygon, grown: MultiPolygon) =>
  grown.map((g) => near.findIndex((p) => clip.intersection(p, g).length));

it("finds a point on the land and not in a hole", () => {
  const rings = [box(0, 0, 9, 9), box(1, 1, 8, 8).slice().reverse()];
  const point = innerPoint(rings)!;
  expect(holds(rings, point)).toBe(true);
  expect(holds([box(1, 1, 8, 8)], point)).toBe(false);
  expect(holds([box(0, 0, 9, 9)], [9, 4])).toBe(false);
  expect(innerPoint([box(0, 0, 0, 5)])).toBeUndefined();
});

it("notices an outline that touches itself", () => {
  expect(pinched([box(0, 0, 1, 1)])).toBe(false);
  expect(pinched([[...box(0, 0, 1, 1), ...box(-1, -1, 0, 0).slice(1)]])).toBe(
    true,
  );
});

it("matches grown pieces to old ones as a full sweep does", () => {
  const near: MultiPolygon = [
    [box(0, 0, 2, 2)],
    [box(3, 0, 5, 2)],
    [box(10, 0, 12, 2)],
  ];
  const join = clip.union(near, [[box(2, 0, 3, 2)], [box(20, 0, 21, 1)]]);
  expect(origins(near, join)).toEqual(swept(near, join));
  expect(origins(near, join).sort()).toEqual([-1, 0, 2]);
});

it("matches the parts that a cut or a pinch leaves", () => {
  const cut = box(4, -1, 5, 3);
  const near: MultiPolygon = [[box(0, 0, 9, 2)], [box(12, 0, 13, 1)]];
  const halves = clip.difference(near, [cut]);
  expect(halves).toHaveLength(3);
  expect(origins(near, halves, cut)).toEqual(swept(near, halves));
  // Two squares that meet in one point come back as two pieces.
  const bow: Ring = [
    [0, 0],
    [1, 1],
    [2, 1],
    [2, 2],
    [1, 2],
    [1, 1],
    [0, 1],
    [0, 0],
  ];
  const pieces = clip.union([bow]);
  expect(origins([[bow]], pieces)).toEqual(swept([[bow]], pieces));
});
