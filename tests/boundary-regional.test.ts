import { expect, it } from "vitest";
import { owned, coastline, periodsFor } from "../scripts/boundaries/regional";
it("splits epochs and ignores adjacent eras", () => {
  expect(periodsFor(0, -2, 1)).toEqual([-2, -1]);
  expect(periodsFor(1, -2, 1)).toEqual([1, 1]);
  expect(periodsFor(2, -2, 1)).toBeUndefined();
});
it("keeps both directions and holes under a single segment owner", () => {
  expect(owned([[[[0, 1], [-1]]], [[[-1]]]], [1, 0], 1)).toEqual([
    [0, 0, 0, 0, 0],
    [0, 0, 1, 0, -1],
    [1, 0, 0, 0, -1],
  ]);
});
it("uses geographic priority and omits degenerate edges", () => {
  const land: [number, number][][][] = [
    [
      [
        [110, 21],
        [110, 20],
        [110, 20],
        [111, 21],
        [110, 21],
      ],
    ],
  ];
  expect(coastline(land, 1)).toEqual([
    [0, 0, 0],
    [0, 0, 2],
  ]);
  expect(coastline(land, 0)).toEqual([[0, 0, 3]]);
});
import { researchKey } from "../scripts/boundaries/regional";
it("keeps the Han withdrawal dispute distinct from the mainland and rejects a straddling interval", () => {
  expect(researchKey("Q7209", 0, [-47, -47], 110, 19)).toBe("H1");
  expect(researchKey("Q7209", 0, [-46, -45], 110, 19)).toBe("H2");
  expect(() => researchKey("Q7209", 0, [-47, -46], 110, 19)).toThrow();
  expect(researchKey("Q7209", 2, [-46, -45], 110, 20.5)).toBe("HanGulf");
  expect(researchKey("Q827040", 0, [-206, -205], 107, 17)).toBe("NSouth");
});
