import { it, expect } from "vitest";
import { africaKey } from "../scripts/boundaries/africa";
it("separates delta, Nile, Red Sea and offshore study keys", () => {
  expect(
    [
      [31, 31],
      [31, 22],
      [33, 27],
      [14.4, 35.9],
      [10, 35],
      [44, 9],
      [-6, 35],
    ].map(([x, y]) => africaKey("q", 0, [], x, y)),
  ).toEqual([
    "q-delta",
    "q-nile",
    "q-red",
    "q-malta",
    "q-punic",
    "q-horn",
    "q-west",
  ]);
});
