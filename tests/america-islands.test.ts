import { it, expect } from "vitest";
import { physicalIslands } from "../scripts/boundaries/regional-islands";
it("excludes only mainland keys with subwindows", () => {
  expect([
    ...physicalIslands([
      ["1,-190,36", []],
      ["1,-190,35", []],
      ["22", []],
    ]),
  ]).toEqual([22]);
});
