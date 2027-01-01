import { expect, it } from "vitest";
import type { Polygon } from "polygon-clipping";
import {
  alongBorder,
  divideStrip,
  meetsSea,
} from "../scripts/boundaries/divide-strip";
import { area, bounds, intersect } from "../scripts/remaining/measure";

const box = (w: number, s: number, e: number, n: number): Polygon => [
  [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ],
];
// Two countries meet at x = 1 and both stop at y = 0.1, short of the shore.
const west = { id: "W", poly: box(0, 0.1, 1, 1) },
  east = { id: "E", poly: box(1, 0.1, 2, 1) };
const strip: Polygon = [
  [
    [0, 0],
    [2, 0],
    [2, 0.1],
    [1, 0.1],
    [0, 0.1],
    [0, 0],
  ],
];

it("runs the border on to the shore from where the outlines stop", () => {
  const shares = divideStrip(strip, [west, east]);
  expect(shares.map((s) => s.id).sort()).toEqual(["E", "W"]);
  const share = (id: string) => bounds([shares.find((s) => s.id === id)!.poly]);
  expect(share("W")[2]).toBeCloseTo(1, 2);
  expect(share("E")[0]).toBeCloseTo(1, 2);
});
it("covers the ground once and leaves none", () => {
  const shares = divideStrip(strip, [west, east]);
  const sum = shares.reduce((v, s) => v + area([s.poly]), 0);
  expect(sum).toBeCloseTo(area([strip]), 3);
  expect(area(intersect([shares[0].poly], [shares[1].poly]))).toBeLessThan(
    1e-6,
  );
});
it("halves a slit between two countries", () => {
  const shares = divideStrip(box(1, 0, 1.1, 1), [
    { id: "W", poly: box(0, 0, 1, 1) },
    { id: "E", poly: box(1.1, 0, 2, 1) },
  ]);
  const w = bounds(shares.filter((s) => s.id === "W").map((s) => s.poly));
  expect(w[0]).toBeCloseTo(1, 6);
  expect(w[2]).toBeCloseTo(1.05, 2);
});
it("gives the whole strip to its only neighbour", () => {
  expect(divideStrip(strip, [west])).toEqual([{ id: "W", poly: strip }]);
});

it("only an edge that is no outline and no tile line meets the sea", () => {
  const gap: Polygon = [
    [
      [3, 1],
      [4, 1],
      [4, 2],
      [3, 2],
      [3, 1],
    ],
  ];
  // Countries below, above and on the left. A tile line closes the right.
  const round: Polygon = [
    [
      [2, 0],
      [5, 0],
      [5, 1],
      [3, 1],
      [3, 2],
      [5, 2],
      [5, 3],
      [2, 3],
      [2, 0],
    ],
  ];
  expect(meetsSea(gap, [{ poly: round }])).toBe(false);
  const below: Polygon = [
    [
      [2, 0],
      [5, 0],
      [5, 1],
      [2, 1],
      [2, 0],
    ],
  ];
  expect(meetsSea(gap, [{ poly: below }])).toBe(true);
});

it("follows the border of today where it parts the same two countries", () => {
  const gap = box(0, 0, 1, 0.1);
  const shares = [
    { id: "a", poly: box(0, 0, 0.5, 0.1) },
    { id: "b", poly: box(0.5, 0, 1, 0.1) },
  ];
  const sizes = (list: typeof shares) =>
    ["a", "b"].map(
      (id) =>
        area(list.filter((s) => s.id === id).map((s) => s.poly)) / area([gap]),
    );
  const east = { id: "y", land: [box(0.3, -1, 2, 1)] };
  const today = [{ id: "x", land: [box(-1, -1, 0.3, 1)] }, east];
  const [a, b] = sizes(alongBorder(gap, shares, today));
  expect(a).toBeCloseTo(0.3, 3);
  expect(b).toBeCloseTo(0.7, 3);
  // The ID decides, even where the other side is nearer to most of it.
  const moved = [
    { id: "a", land: [box(-1, -1, 0.9, 1)] },
    { id: "y", land: [box(0.9, -1, 2, 1)] },
  ];
  expect(sizes(alongBorder(gap, shares, moved))[0]).toBeCloseTo(0.9, 3);
  // One country holds all of it today, or a third one takes part.
  const all = [{ id: "a", land: [box(-1, -1, 2, 1)] }];
  expect(alongBorder(gap, shares, all)).toBe(shares);
  const three = [
    { id: "x", land: [box(-1, -1, 0.2, 1)] },
    { id: "z", land: [box(0.2, -1, 0.3, 1)] },
    east,
  ];
  expect(alongBorder(gap, shares, three)).toBe(shares);
});
