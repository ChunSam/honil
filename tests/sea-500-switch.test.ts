import { expect, it } from "vitest";
import { checkTangSwitch } from "../scripts/boundaries/regional-islands";
import type { MultiPolygon } from "polygon-clipping";
const shape = (y: number): MultiPolygon => [
  [
    [
      [125, y],
      [126, y],
      [126, y + 1],
      [125, y],
    ],
  ],
];
it("requires a real peninsula-only Tang change in 676–681", () => {
  expect(() => checkTangSwitch(676, shape(38), shape(39))).not.toThrow();
  expect(() => checkTangSwitch(682, shape(38), shape(39))).toThrow();
  expect(() => checkTangSwitch(676, shape(38), shape(38))).toThrow();
  expect(() => checkTangSwitch(676, shape(38), shape(18))).toThrow();
});
