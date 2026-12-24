import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
it("limits the Samos addition to the documented naval period", () => {
  const key = "island:byzantine-samos-900";
  for (const year of [899, 900, 911, 960, 961, 962]) {
    expect(islandVersions(year, true).includes(key)).toBe(
      year >= 900 && year <= 961,
    );
  }
});
import { markEasternIslands } from "../src/data/roman-islands";
import type { PolityFeature } from "../src/data/loader";
it("leaves unrelated overlay keys alone in the Samos preview", () => {
  const rows = [
    {
      properties: {
        source: "overlay",
        overlayId: "unknown",
        from: 900,
        to: 961,
      },
    } as PolityFeature,
  ];
  expect(markEasternIslands(rows, 900, true)).toBe(rows);
});
