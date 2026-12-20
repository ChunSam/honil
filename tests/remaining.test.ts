import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { area, width, years, qualifies } from "../scripts/remaining/measure";
import { cause } from "../scripts/remaining/classify";
import { fingerprint } from "../scripts/remaining/fingerprint";
import slivers from "../src/data/slivers.json";

it("uses strict thresholds and skips year zero", () => {
  expect(qualifies(5000, 500000)).toBe(false);
  expect(qualifies(5001, 1000000)).toBe(true);
  expect(qualifies(1, 99)).toBe(true);
  expect([years(-2, 0), years(-1, 1), years(1, 1)]).toEqual([2, 2, 1]);
});

it("measures equal-area km² and effective width in km", () => {
  expect(
    area([
      [
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
          [0, 0],
        ],
      ],
    ]),
  ).toBeCloseTo(12308.46, 1);
  expect(
    width([
      [
        [
          [0, 0],
          [1, 0],
          [1, 0.001],
          [0, 0.001],
          [0, 0],
        ],
      ],
    ]),
  ).toBeCloseTo(0.1105, 3);
});

it("requires a review for unknown source overlaps", () => {
  expect(cause("Danish India", "British East India Company", 0)).toBe("i");
  expect(cause("British East India Company", "Danish India", 218)).toBe("iv");
  expect(() => cause("Unknown", "New polity", 1e-6)).toThrow();
});

it.skipIf(!existsSync("public/data/base/epochs.json"))(
  "matches the epochs verified by npm run audit:slivers",
  () => {
    expect(fingerprint(slivers)).toBe(
      readFileSync("scripts/remaining/slivers.sha256", "utf8").trim(),
    );
  },
);
it("records newly visible source intersections without choosing an owner", () => {
  expect(cause("French India", "Mughal Empire", 326)).toBe("v");
  expect(cause("German Democratic Republic", "British Empire", 129)).toBe("v");
});
