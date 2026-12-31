import { expect, it } from "vitest";
import { sameCoordinates } from "../src/data/ring-box";

const ring = (x: number) => [
  [x, 0],
  [x, 1],
  [x + 1, 1],
  [x, 0],
];
it("compares outlines of one and of several parts", () => {
  expect(sameCoordinates([ring(0)], [ring(0)])).toBe(true);
  expect(sameCoordinates([ring(0)], [ring(1)])).toBe(false);
  expect(sameCoordinates([ring(0)], [ring(0), ring(1)])).toBe(false);
  expect(sameCoordinates([[ring(0)], [ring(2)]], [[ring(0)], [ring(2)]])).toBe(
    true,
  );
  expect(sameCoordinates([[ring(0)], [ring(2)]], [[ring(0)], [ring(3)]])).toBe(
    false,
  );
  expect(sameCoordinates([ring(0)], [[ring(0)]])).toBe(false);
  expect(sameCoordinates([], [])).toBe(true);
  expect(sameCoordinates(undefined, undefined)).toBe(true);
  expect(sameCoordinates([ring(0)], undefined)).toBe(false);
});
