import { expect, it } from "vitest";
import { excludesZone } from "../scripts/boundaries/empty-batch";
it("rejects an envelope straddling the South America partition", () => {
  expect(
    excludesZone(
      [
        [-80, 7.99],
        [-79, 8.01],
      ],
      8,
    ),
  ).toBe(false);
  expect(
    excludesZone(
      [
        [-80, 8.01],
        [-79, 9],
      ],
      8,
    ),
  ).toBe(true);
  expect(
    excludesZone(
      [
        [-80, 9],
        [-75, 10],
      ],
      8,
    ),
  ).toBe(false);
});
import { emptyPeriod } from "../scripts/boundaries/empty-batch";
it("isolates the four initial periods without year zero", () => {
  expect(emptyPeriod(undefined)).toEqual([0, -3000, -1, 106]);
  expect(emptyPeriod("1")).toEqual([1, 1, 499, 82]);
  expect(emptyPeriod("2")).toEqual([2, 500, 999, 105]);
  expect(emptyPeriod("3")).toEqual([3, 1000, 1499, 69]);
  expect(() => emptyPeriod("4")).toThrow();
});
it("keeps samples within the true latitude range near the Arctic cut", () => {
  const points = [
    [16.774, 69.0035],
    [18.085, 69.5978],
  ];
  expect(excludesZone(points, 10)).toBe(true);
  expect(excludesZone([...points, [18, 70]], 10)).toBe(false);
  expect(
    excludesZone(
      [
        [-79.1, -56],
        [-79, -55.99],
      ],
      10,
    ),
  ).toBe(true);
  expect(
    excludesZone(
      [
        [-79.1, -56.001],
        [-79, -55.99],
      ],
      10,
    ),
  ).toBe(false);
});
import {
  ringExcludesZone,
  periodSpan,
} from "../scripts/boundaries/empty-batch";
it("checks Pacific edges when only the envelope projects over the ocean", () => {
  const ring = [
    [120, 20],
    [120, 45],
    [142, 45],
    [120, 20],
  ];
  expect(excludesZone(ring, 9)).toBe(false);
  expect(ringExcludesZone(ring, 9)).toBe(true);
  expect(
    ringExcludesZone(
      [
        [140, 20],
        [142, 20],
        [142, 22],
        [140, 20],
      ],
      9,
    ),
  ).toBe(false);
  expect(
    ringExcludesZone(
      [
        [140, 19],
        [144, 22],
        [140, 23],
        [140, 19],
      ],
      9,
    ),
  ).toBe(false);
  expect(periodSpan(1497, 1501, 1000, 1499)).toEqual([1497, 1499]);
  expect(() => periodSpan(1500, 1501, 1000, 1499)).toThrow();
});
