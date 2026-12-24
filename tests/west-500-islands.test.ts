import { it, expect } from "vitest";
import { islandVersions } from "../src/data/roman-islands";
import masks from "../data-src/levant-islands.json";
it("keeps disputed periods out of the nominal island repairs", () => {
  expect(masks.rules).toHaveLength(11);
  for (let year = 500; year <= 999; year++) {
    const labels = masks.rules.filter((r) => year >= r.start && year <= r.end);
    expect(labels).toHaveLength(
      4 +
        Number(year <= 813 || (year >= 830 && year !== 961)) +
        Number(year <= 646 || year >= 970) +
        Number(year <= 646 || year >= 682),
    );
    expect(new Set(labels.map((r) => r.index)).size).toBe(labels.length);
    for (const r of labels) {
      expect(islandVersions(year, true)).toContain("island:" + r.id);
      expect(islandVersions(year).includes("island:" + r.id)).toBe(r.reviewed);
      expect(r.owner).toBe(
        r.index === 3911 && year >= 830 && year <= 960 ? "Q603771" : "Q12544",
      );
    }
  }
  for (const r of masks.rules) {
    expect(r.source.startsWith("https://")).toBe(true);
    expect(r.confidence).toBe(1);
    for (const y of [499, 1000])
      expect(islandVersions(y, true)).not.toContain("island:" + r.id);
  }
});
