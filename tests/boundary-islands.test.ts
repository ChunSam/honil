import { it, expect } from "vitest";
import {
  islandStatus,
  assertTheory,
  overlapArea,
} from "../scripts/boundaries/islands";
import type { Polygon } from "polygon-clipping";
it("never grants an unverified island by proximity or present fill", () => {
  expect(islandStatus(1048, -100, 0, 100, [])).toBe("no-record");
  expect(islandStatus(1048, -100, 100, 100, ["Q7209"])).toBe("inherited");
  expect(islandStatus(1371, -111, 40, 100, ["Q827040"])).toBe("partial");
  expect(islandStatus(1371, -110, 100, 100, ["Q7209"])).toBe("approved");
  expect(() => islandStatus(1371, -110, 100, 100, ["Q827040"])).toThrow();
  expect(() => islandStatus(1050, -210, 99, 100, ["Q7183"])).toThrow();
});
it("fails on residual selection after switching", () => {
  assertTheory(["nangnang-liaodong"], []);
  expect(() =>
    assertTheory(["nangnang-liaodong"], ["nangnang-peninsula-100"]),
  ).toThrow();
  expect(() => assertTheory(["nangnang-peninsula"], ["Q28405"])).toThrow();
});
it("detects positive slivers below the former one percent cutoff", () => {
  const box = (x: number): Polygon => [
    [
      [x, 0],
      [x + 1, 0],
      [x + 1, 1],
      [x, 1],
      [x, 0],
    ],
  ];
  expect(overlapArea(box(0), box(0.99999))).toBeGreaterThan(0);
  expect(overlapArea(box(0), box(1))).toBe(0);
});
import { sharedT } from "../scripts/boundaries/islands";
it("requires the source vertex on the interior of the neighbour and a common endpoint", () => {
  const edge = [
    [0, 0],
    [10, 0],
    [10, 1],
    [0, 0],
  ];
  expect(
    sharedT(edge, [
      [10, 0],
      [8, 0],
      [8, -2],
      [10, 0],
    ]),
  ).toBe(true);
  expect(
    sharedT(edge, [
      [10, 0],
      [8, 0.001],
      [8, -2],
      [10, 0],
    ]),
  ).toBe(false);
  expect(
    sharedT(edge, [
      [10, 0],
      [11, 0],
      [11, -2],
      [10, 0],
    ]),
  ).toBe(false);
});
