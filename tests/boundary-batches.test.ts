import { expect, it } from "vitest";
import { eraSlices, region, assign } from "../scripts/boundaries/batches";
import { graph } from "../scripts/boundaries/graph";
it("splits frames at era boundaries without a year zero", () => {
  expect(eraSlices(-5, 510)).toEqual([
    [0, -5, -1],
    [1, 1, 499],
    [2, 500, 510],
  ]);
  expect(eraSlices(1913, 1946)).toEqual([
    [5, 1913, 1913],
    [6, 1914, 1945],
    [7, 1946, 1946],
  ]);
  expect(eraSlices(-3000, 2024).reduce((n, [, a, b]) => n + b - a + 1, 0)).toBe(
    5024,
  );
});
it("routes eleven work regions and the Pacific seam", () => {
  const points = [
    [127, 38],
    [105, 12],
    [79, 21],
    [85, 51],
    [41, 31],
    [7, 48],
    [20, 1],
    [-95, 30],
    [-55, -10],
    [140, -27],
    [0, -79],
  ];
  expect(points.map((p) => region(p, p))).toEqual(points.map((_, i) => i));
  expect(region([179.9, -16], [-179.9, -16])).toBe(9);
  expect(region([105, 20], [105, 24])).toEqual(region([105, 24], [105, 20]));
});
it("assigns a shared arc once and preserves both references and offshore components", () => {
  const g = graph([
    [
      [
        [
          [125, 32],
          [125, 33],
          [126, 33],
          [125, 32],
        ],
      ],
      [
        [
          [-65, -19],
          [-65, -20],
          [-64, -20],
          [-65, -19],
        ],
      ],
    ],
    [
      [
        [
          [125, 33],
          [125, 32],
          [124, 32],
          [125, 33],
        ],
      ],
    ],
  ]);
  const a = assign(g);
  expect(a.owners).toHaveLength(8);
  expect(a.refs[0]).toBe(6);
  expect(a.refs[8]).toBe(3);
  expect(a.owners[g.paths[0][0][0][0]]).toBe(0);
  expect(() => assign({ ...g, paths: g.paths.slice(1) })).toThrow();
});
