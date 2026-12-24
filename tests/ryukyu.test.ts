import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader.ts";
import { mergeYear } from "../src/data/merge.ts";
import { divideRyukyu } from "../src/data/ryukyu.ts";
import { displayBorders } from "../src/globe/border-display.ts";
function base(year: number) {
  return mergeYear(
    toPolities(
      JSON.parse(
        readFileSync("public/data/base/" + year + ".topojson", "utf8"),
      ),
    ),
    [],
    year,
    new Set(),
  );
}
for (const [year, end, n] of [
  [1521, 1525, 2],
  [1526, 1571, 3],
  [1600, 1601, 4],
  [1602, 1608, 4],
])
  test("split only the pinned components " + year, () => {
    const rows = base(year),
      i = rows.findIndex(
        (f) => f.properties.id === (year < 1600 ? "Q4401247" : "Q205662"),
      );
    const before = displayBorders(rows)[i].geometry.coordinates;
    for (const y of [year, end]) {
      const out = divideRyukyu(rows, y, true);
      expect(out.length).toBe(rows.length + 1);
      expect(out.at(-1)?.properties).toMatchObject({
        id: "Q28025",
        lineage: [rows[i].properties.row],
        confidence: 1,
      });
      expect(out.at(-1)?.geometry.coordinates).toHaveLength(n);
      expect(displayBorders(out)[i].geometry.coordinates).toEqual(
        year < 1600 ? before.slice(0, 1) : before.slice(4),
      );
      expect(divideRyukyu(out, y, true)).toBe(out);
    }
    for (const y of [year - 1, end + 1])
      expect(divideRyukyu(rows, y, true)).toBe(rows);
    const bad = rows.slice();
    bad[i] = {
      ...rows[i],
      geometry: { type: "MultiPolygon", coordinates: [] },
    };
    expect(divideRyukyu(bad, year, true)).toBe(bad);
  });
import { spanText } from "../src/panel/selection.ts";
import { fitRomanIslands } from "../src/data/roman-islands.ts";
test("distinguish map dates from political lifespan", () => {
  for (const y of [1497, 1521, 1526, 1572, 1600, 1602]) {
    const f = divideRyukyu(base(y), y, true).find(
      (f) => f.properties.id === "Q28025",
    )!;
    expect(spanText(f.properties).lifespan).toContain("지도 자료 범위");
  }
});
test("keep other Japanese island fits despite the removed prefix", () => {
  for (const y of [1600, 1602]) {
    const rows = base(y),
      i = rows.findIndex((f) => f.properties.id === "Q205662");
    const after = fitRomanIslands(divideRyukyu(rows, y, true))[i];
    expect(after.geometry.coordinates).toEqual(
      fitRomanIslands(rows)[i].geometry.coordinates.slice(4),
    );
  }
});
