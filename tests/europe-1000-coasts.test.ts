import { expect, it } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("limits European coast additions to the source states outside transitions", () => {
  const active = (y: number) =>
    islandVersions(y, true)
      .filter((k) => k.startsWith("island:eucoast-"))
      .map((k) => Number(k.split("-")[1]))
      .sort((a, b) => a - b);
  expect(active(999)).toEqual([]);
  expect(active(1139)).toEqual([25, 3913]);
  expect(active(1260)).toEqual([903, 3698, 3913]);
  expect(active(1279)).toEqual([25]);
  expect(active(1395)).toEqual([903, 3698, 3699]);
  expect(active(1450)).toEqual([903, 3698, 3699]);
  expect(active(1499)).toEqual([25, 903, 3698, 3699, 3914]);
  expect(active(1500)).toEqual([]);
});
