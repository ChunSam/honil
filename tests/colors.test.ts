import { expect, test } from "vitest";
import { polityColor } from "../src/globe/colors";

test("polity colors are stable CSS hex values with varied hues", () => {
  const ids = [
    "Q30",
    "Q38",
    "Q17",
    "Q148",
    "Q884",
    "Q183",
    "Q142",
    "Q145",
    "fallback-name",
  ];
  const colors = ids.map(polityColor);
  for (const color of colors) expect(color).toMatch(/^#[0-9a-f]{6}$/i);
  expect(new Set(colors).size).toBeGreaterThanOrEqual(7);
  expect([...ids].reverse().map(polityColor)).toEqual([...colors].reverse());
});
