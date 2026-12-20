import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts, displayCutNote } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type Polygon, type MultiPolygon } from "polygon-clipping";
import rules from "../data-src/display-cuts.json";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
const base = toPolities(read("866.topojson")).filter((f) =>
  [3088, 3090].includes(f.properties.row ?? -1),
);
const atlas = read("coast.json");
const show = (rows: typeof base) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const target = (rows: typeof base, row: number) =>
  rows.find((f) => f.properties.row === row)!;
const shape = (rows: typeof base, row: number) =>
  target(rows, row).geometry.coordinates as Polygon;
it("removes only the Scandinavian overlap during the matching source rows", () => {
  const old = show(base),
    next = show(markDisplayCuts(base, 866, true));
  const a = shape(old, 3088),
    b = shape(old, 3090),
    after = shape(next, 3090);
  expect(clip.intersection(a, b).length).toBeGreaterThan(0);
  expect(clip.intersection(a, after)).toEqual([]);
  expect(clip.xor(clip.union(a, b), clip.union(a, after))).toEqual([]);
  const pieces = target(next, 3090).geometry.coordinates as MultiPolygon;
  expect(pieces[4][0]).toContainEqual([5.650238764128034, 61.9034081259344]);
  expect(pieces.length).toBe(15);
  for (const [i, p] of pieces.entries())
    if (i !== 4) expect(p).toEqual(target(old, 3090).geometry.coordinates[i]);
  expect(shape(next, 3088)).toEqual(a);
  expect(displayCutNote(target(next, 3090).properties)).toContain("귀속");
  expect(markDisplayCuts(base, 865, true)).toBe(base);
  expect(markDisplayCuts(base, 870, true)).toBe(base);
  expect(markDisplayCuts(base, 869) === base).toBe(
    !rules.find((r) => r.id === "norway-minor-866")?.reviewed,
  );
});
