import { expect, it } from "vitest";
import { coastWindows } from "../scripts/boundaries/patches";
import { isMapSeam, mainlands } from "../scripts/boundaries/regional";
import type { MultiPolygon } from "polygon-clipping";
it("separates polar continents and keeps island identifiers", () => {
  const land: MultiPolygon = Array.from({ length: 5 }, () => [
    [
      [0.1, 71.1],
      [0.3, 71.1],
      [0.1, 71.2],
      [0.1, 71.1],
    ],
  ]);
  expect([
    ...coastWindows(
      land.map((_, i) => [i, 0, 0]),
      land,
      mainlands(10),
    ).keys(),
  ]).toEqual(["0,0,142", "1,0,142", "2", "3", "4,0,142"]);
  expect(mainlands(7)).toEqual([1]);
  expect(mainlands(5)).toEqual([4]);
  expect(isMapSeam([-180, -90], [180, -90])).toBe(true);
  expect(isMapSeam([-179, 70], [-178, 70])).toBe(false);
});
