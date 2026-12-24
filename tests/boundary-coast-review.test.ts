import { expect, it } from "vitest";
import { distance, review } from "../scripts/boundaries/coast-review";
it("checks for a coast between inland endpoints and a parallel inland offset", () => {
  expect(distance([0, 0], [8, 0], [4, 1], [4, -1])).toBe(0);
  expect(distance([0, 0], [8, 0], [4, 0.1], [5, 0.1])).toBeCloseTo(0.1);
  expect(distance([0, 0], [8, 0], [9, 0], [10, 0])).toBe(1);
});
it("retains unresolved edges regardless of dryness, adjacency or parent name", () => {
  expect(review(null, 0, "wet")).toBe("unverified");
  expect(review(null, 0, "dry")).toBe("unverified");
  expect(review("nangnang-peninsula-100", 60, "dry")).toBe("documented-gap");
  expect(review("nangnang-peninsula-100", 62, "dry")).toBe("coast-anchor");
  expect(review("han-110-bce-lantau", 65, "dry")).toBe("island");
  expect(() => review("unknown", 0, "dry")).toThrow();
});
import { reason } from "../scripts/boundaries/coast-review";
it("never clears a historical edge by a distance threshold", () => {
  expect(reason("dry", null, false)).toBe("inland-screen");
  expect(reason("dry", 0, true)).toBe("common-frontier");
  expect(reason("dry", 0, false)).toBe("near-shore");
  expect(reason("wet", null, false)).toBe("ocean-mask");
  expect(reason("mixed", null, false)).toBe("coast-cut");
});
import { evidenceGroup } from "../scripts/boundaries/coast-review";
it("only reuses investigation within the same dated source, geometry and neighbours", () => {
  const base = evidenceGroup(
    "A",
    [42],
    -120,
    -100,
    [
      [1, 2],
      [3, 4],
    ],
    ["B", "A"],
  );
  expect(
    evidenceGroup(
      "A",
      [42],
      -120,
      -100,
      [
        [3, 4],
        [1, 2],
      ],
      ["A", "B"],
    ),
  ).toBe(base);
  expect(
    evidenceGroup(
      "A",
      [42],
      -120,
      -100,
      [
        [1, 2],
        [3, 4],
      ],
      ["A"],
    ),
  ).not.toBe(base);
  expect(
    evidenceGroup(
      "A",
      [43],
      -120,
      -100,
      [
        [1, 2],
        [3, 4],
      ],
      ["B", "A"],
    ),
  ).not.toBe(base);
  expect(
    evidenceGroup(
      "A",
      [42],
      -119,
      -100,
      [
        [1, 2],
        [3, 4],
      ],
      ["B", "A"],
    ),
  ).not.toBe(base);
});
import { coastalQueue } from "../scripts/boundaries/coast-review";
it("keeps every coastal occurrence while separating inland and approved evidence", () => {
  const row = JSON.stringify([
    "Q1",
    [42],
    -110,
    -103,
    [
      [1, 2],
      [3, 4],
    ],
    ["Q1"],
  ]);
  expect(
    coastalQueue(
      [row],
      [
        [0, "near-shore", "pearl"],
        [0, "near-shore", "pearl"],
        [0, "inland-screen", "inland"],
        [null, "island", "approved"],
      ],
    ),
  ).toEqual(["Q1,42,-110,-103,2,1,0,0,2,0,pearl,unverified"]);
});
