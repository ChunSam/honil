import rules from "../data-src/display-cuts.json";
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon } from "polygon-clipping";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
it.each([1, 305])("keeps the Chera outline and combined area in %i", (year) => {
  const atlas = read("coast.json");
  const base = toPolities(read((year === 1 ? 1 : 299) + ".topojson"));
  const show = (approved: boolean) =>
    shoreFit(
      displayBorders(approved ? markDisplayCuts(base, year) : base),
      (x, y) => isLand(atlas, x, y),
    );
  const raw = show(false),
    display = show(true);
  const shape = (rows: typeof base, row: number) => {
    const g = rows.find((f) => f.properties.row === row)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  const chera = shape(raw, 515);
  expect(shape(display, 515)).toEqual(chera);
  for (const n of [518, 663]) {
    const a = shape(raw, n),
      b = shape(display, n);
    expect(clip.intersection(a, chera).length).toBeGreaterThan(0);
    expect(clip.intersection(b, chera)).toEqual([]);
    expect(clip.xor(clip.union(a, chera), clip.union(b, chera))).toEqual([]);
  }
  expect(markDisplayCuts(base, 306, true)).toBe(base);
});
it.each([
  [1800, 1695],
  [1813, 1765],
])("resolves only the selected 490 overlap for row %i", (n, other) => {
  const atlas = read("coast.json");
  const base = toPolities(read("490.topojson"));
  const show = (approved: boolean) =>
    shoreFit(
      displayBorders(approved ? markDisplayCuts(base, 490) : base),
      (x, y) => isLand(atlas, x, y),
    );
  const shape = (rows: typeof base, row: number) => {
    const g = rows.find((f) => f.properties.row === row)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  const raw = show(false),
    display = show(true);
  const a = shape(raw, n),
    b = shape(display, n),
    k = shape(raw, other);
  expect(shape(display, other)).toEqual(k);
  expect(clip.intersection(a, k).length).toBeGreaterThan(0);
  expect(clip.intersection(b, k)).toEqual([]);
  expect(clip.xor(clip.union(a, k), clip.union(b, k))).toEqual([]);
  expect(
    rules.find((r) => r.id.endsWith("-490") && r.rows.includes(n))?.end,
  ).toBe(499);
  expect(markDisplayCuts(base, 555, true)).toBe(base);
});
it.each([1800, 1813])("preserves all 490 vertices for row %i", (row) => {
  const base = toPolities(read("490.topojson"));
  const atlas = read("coast.json");
  const show = (approved: boolean) =>
    shoreFit(
      displayBorders(approved ? markDisplayCuts(base, 490) : base),
      (x, y) => isLand(atlas, x, y),
    )
      .find((f) => f.properties.row === row)!
      .geometry.coordinates.flat()
      .map((p) => p.join());
  const after = new Set(show(true));
  expect(show(false).filter((p) => !after.has(p))).toEqual([]);
});
