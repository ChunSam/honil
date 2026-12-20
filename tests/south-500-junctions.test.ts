import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import clip from "polygon-clipping";
import { toPolities } from "../src/data/loader";
import { applyDisplayCuts, markDisplayCuts } from "../src/data/display-cuts";
it.each([
  [602, 2108, 2112],
  [860, 3033, 3065],
  [922, 3065, 3543],
  [926, 3065, 3558],
])("resolves the coastal contact in %i", (year, i, j) => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/" + year + ".topojson", "utf8")),
  ).filter((f) => [i, j].includes(f.properties.row!));
  expect(rows).toHaveLength(2);
  const before = JSON.stringify(rows);
  const [a, b] = applyDisplayCuts(markDisplayCuts(rows, year, true)).map(
    (f) => f.geometry.coordinates as clip.MultiPolygon,
  );
  expect(clip.intersection(a, b)).toEqual([]);
  expect(JSON.stringify(rows)).toBe(before);
  expect(applyDisplayCuts(rows.slice(0, 1))).toEqual(rows.slice(0, 1));
});
