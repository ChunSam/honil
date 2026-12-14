import { assert, expect, test } from "vitest";
import { computeEpochs, findEpoch, isActive } from "../src/data/epochs";

test("activity includes both endpoints and year zero", () => {
  expect(isActive(-5, 5, -6)).toBe(false);
  expect(isActive(-5, 5, -5)).toBe(true);
  expect(isActive(-5, 5, 0)).toBe(true);
  expect(isActive(-5, 5, 5)).toBe(true);
  expect(isActive(-5, 5, 6)).toBe(false);
  expect(isActive(-2, -2, -2)).toBe(true);
});

test("empty input has no epochs", () => {
  expect(computeEpochs([])).toEqual([]);
  expect(findEpoch([], 0)).toBeNull();
});

const ranges = [
  { from: 1, to: 1 },
  { from: -5, to: 5 },
  { from: -2, to: 0 },
  { from: 9, to: 10 },
];

test("overlaps and adjacent ranges split epochs, including inactive spans", () => {
  expect(computeEpochs(ranges)).toEqual([
    { start: -5, end: -3 },
    { start: -2, end: 0 },
    { start: 1, end: 1 },
    { start: 2, end: 5 },
    { start: 6, end: 8 },
    { start: 9, end: 10 },
  ]);
});

test("lookup includes both boundary years and switches at the next year", () => {
  const epochs = computeEpochs(ranges);
  expect(findEpoch(epochs, -6)).toBeNull();
  expect(findEpoch(epochs, -2)).toEqual({ start: -2, end: 0 });
  expect(findEpoch(epochs, 0)).toEqual({ start: -2, end: 0 });
  expect(findEpoch(epochs, 1)).toEqual({ start: 1, end: 1 });
  expect(findEpoch(epochs, 11)).toBeNull();
});

test("each year has the same active ranges as its epoch's start", () => {
  const epochs = computeEpochs(ranges);
  const activeAt = (year: number) =>
    ranges.filter(({ from, to }) => from <= year && year <= to);

  for (let year = -5; year <= 10; year++) {
    const epoch = findEpoch(epochs, year);
    assert(epoch);
    expect(epoch.start).toBeLessThanOrEqual(year);
    expect(epoch.end).toBeGreaterThanOrEqual(year);
    expect(activeAt(year)).toEqual(activeAt(epoch.start));
  }
});

test("lookup preserves the epoch file from the index", () => {
  const entry = { start: 1, end: 5, file: "1.topojson" };
  expect(findEpoch([entry], 3)?.file).toBe(entry.file);
});
