import { expect, test } from "vitest";
import type { Polygon } from "polygon-clipping";
import { joinTiles } from "../scripts/boundaries/join-tiles";

const box = (w: number, s: number, e: number, n: number): Polygon => [
  [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ],
];
test("joins ground on both sides of a tile line", () => {
  const list = [
    { poly: box(3, 1, 4, 1.1), wide: 5 },
    { poly: box(4, 1, 5, 1.1), wide: 6 },
    { poly: box(4, 2, 5, 2.1), wide: 6 },
  ];
  const joined = joinTiles(list, 12);
  expect(joined.map(({ parts }) => parts)).toEqual([
    [list[0], list[1]],
    [list[2]],
  ]);
  expect(joined[0].poly[0]).toContainEqual([3, 1]);
  expect(joined[0].poly[0]).toContainEqual([5, 1]);
});
test("leaves out a narrow corner of a broad area, but not ground that only touches it", () => {
  const broad = { poly: box(4, 0, 8, 2), wide: 40 };
  const corner = { poly: box(3.9, 1, 4, 2), wide: 5 };
  const touching = { poly: box(3.9, 2, 4, 3), wide: 5 };
  expect(
    joinTiles([broad, corner, touching], 12).map(({ parts }) => parts),
  ).toEqual([[touching]]);
});
