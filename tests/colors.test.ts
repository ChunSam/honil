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

// Distinct rows in the Korea survey window, including the coast across the strait.
test.each([
  ["1595", ["Q28179", "Q9903", "Q319531", "Q8959"]],
  ["1645", ["Q28179", "Q8733", "Q205662"]],
  ["1917", ["Q503585", "Q188712", "Q139319", "Q31113"]],
  ["1920", ["Q503585", "Q188712", "Q236036"]],
  ["1922", ["Q503585", "Q188712", "Q1381504", "Q31113"]],
  ["1929", ["Q503585", "Q188712", "Q31113", "Q15180"]],
  ["1946", ["Q484104", "Q15242873", "Q30", "Q15180", "Q13426199"]],
  ["1948", ["Q884", "Q423", "Q17427", "Q30", "Q15180", "Q13426199"]],
  ["1960", ["Q884", "Q423", "Q148", "Q15180", "Q17"]],
  ["2024", ["Q884", "Q423", "Q148", "Q159", "Q17"]],
] as const)("distinguishes regional fills in %s", (_, ids) => {
  expect(new Set(ids.map(polityColor)).size).toBe(ids.length);
});
