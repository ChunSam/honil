import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { toPolities } from "../src/data/loader";
import { displayBorders } from "../src/globe/border-display";
import { touchesFitPeriod } from "../src/data/fit-periods";
import { fitsWholeCoast, isLand, shoreFit } from "../src/globe/shore-fit";

it("applies the general coast fit to every year on the slider", () => {
  expect(
    [-3001, -3000, -1, 1, 1499, 1500, 1800, 1914, 1946, 2024, 2025].map(
      fitsWholeCoast,
    ),
  ).toEqual([
    false,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
  ]);
});

it("tells whether an epoch reaches a fitted period", () => {
  expect(
    [
      [-3200, -3001],
      [-3100, -3000],
      [1400, 1400],
      [1940, 1950],
      [2024, 2030],
    ].map(([a, b]) => touchesFitPeriod(a, b)),
  ).toEqual([false, true, true, true, true]);
});

it("does not move a shore into another piece of the same country", () => {
  const box = (w: number, s: number, e: number, n: number) => [
    [
      [w, n],
      [e, n],
      [e, s],
      [w, s],
      [w, n],
    ],
  ];
  const f = {
    type: "Feature",
    geometry: {
      type: "MultiPolygon",
      coordinates: [box(0, 0, 1, 1), box(0, 1.1, 1, 2)],
    },
    properties: { source: "cliopatria" },
  } as unknown as Parameters<typeof shoreFit>[0][number];
  const land = (x: number, y: number) =>
    x > -0.1 && x < 1.1 && y > -0.1 && y < 2.1;
  const g = shoreFit([f], land, true)[0].geometry;
  const [lower, upper] = (g.coordinates as number[][][][]).map(([r]) => r);
  const top = Math.max(...lower.map(([, y]) => y));
  expect(Math.min(...upper.map(([, y]) => y))).toBeGreaterThanOrEqual(top);
});

it.skipIf(!existsSync("public/data/base/1815.topojson"))(
  "covers the reported 1818 Mediterranean shores",
  () => {
    const read = (p: string) =>
      JSON.parse(readFileSync("public/data/base/" + p, "utf8"));
    const atlas = read("coast.json");
    const rows = displayBorders(toPolities(read("1815.topojson")));
    const land = (x: number, y: number) => isLand(atlas, x, y);
    const inside = (x: number, y: number, ring: number[][]) =>
      ring.reduce((odd, [u, v], i) => {
        const [a, b] = ring.at(i - 1)!;
        return v > y !== b > y && x < ((a - u) * (y - v)) / (b - v) + u
          ? !odd
          : odd;
      }, false);
    const owners = (fit: boolean, x: number, y: number) =>
      shoreFit(rows, land, fit)
        .filter((f) => {
          const g = f.geometry;
          return (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some(
            ([outer]) => inside(x, y, outer),
          );
        })
        .map((f) => f.properties.name);
    // Western Sicily and Calabria lie in the former neutral strips.
    for (const [x, y] of [
      [12.64, 38.1],
      [16.06, 39.2],
    ]) {
      expect(land(x, y)).toBe(true);
      expect(owners(false, x, y)).toEqual([]);
      expect(owners(true, x, y)).toHaveLength(1);
    }
  },
);
