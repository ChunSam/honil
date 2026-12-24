import { it, expect } from "vitest";
import { centralKey } from "../scripts/boundaries/central";
it("distinguishes the Caucasus, Bactria, Ili, Tarim and northern steppe", () => {
  expect(
    [
      [46, 42],
      [67, 37],
      [81, 44],
      [81, 38],
      [116, 55],
    ].map(([x, y]) => centralKey("id", 0, [], x, y)),
  ).toEqual(["id-caucasus", "id-oxus", "id-ili", "id-tarim", "id-north"]);
});
import { isMapSeam } from "../scripts/boundaries/regional";
it("separates dateline closure from nearby coast in both hemispheres", () => {
  expect(isMapSeam([180, 68], [180, 67])).toBe(true);
  expect(isMapSeam([-180, 68], [-180, 67])).toBe(true);
  expect(isMapSeam([180, 68], [179.999, 67])).toBe(false);
});
import { contactCamera } from "../scripts/boundaries/central-camera";
it("replays only affected states in the three contact groups", () => {
  expect(
    [23, 24, 25, 30, 31, 35, 36, 39, 40].map((x) => contactCamera(x)?.[0]),
  ).toEqual([
    undefined,
    38.781813,
    undefined,
    undefined,
    47.203167,
    47.203167,
    45.112686,
    45.112686,
    undefined,
  ]);
});
