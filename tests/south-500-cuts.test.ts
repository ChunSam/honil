import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { markDisplayCuts } from "../src/data/display-cuts";
import { displayBorders } from "../src/globe/border-display";
import { shoreFit, isLand } from "../src/globe/shore-fit";
import clip, { type MultiPolygon } from "polygon-clipping";
const read = (f: string) =>
  JSON.parse(readFileSync("public/data/base/" + f, "utf8"));
import { displayCutNote } from "../src/data/display-cuts";
import { area } from "../scripts/remaining/measure";
const atlas = read("coast.json");
it.each([
  [500, 1800, 1695],
  [534, 1876, 1695],
  [500, 1813, 1765],
  [523, 1854, 1765],
  [947, 3595, 3677],
  [960, 3698, 3733],
  [980, 3835, 3817],
])("isolates overlap in %i on row %i", (year, a, b) => {
  const rows = toPolities(read(year + ".topojson"));
  const show = (r: typeof rows) =>
    shoreFit(displayBorders(r), (x, y) => isLand(atlas, x, y));
  const shape = (r: typeof rows, n: number) => {
    const g = r.find((f) => f.properties.row === n)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  const before = show(rows),
    marked = markDisplayCuts(rows, year),
    after = show(marked);
  const x = shape(before, a),
    y = shape(before, b),
    z = shape(after, a);
  expect(area(clip.intersection(x, y))).toBeGreaterThan(0.01);
  expect(clip.intersection(z, y)).toEqual([]);
  const points = new Set(z.flat(2).map((p) => p.join()));
  expect(x.flat(2).filter((p) => !points.has(p.join()))).toEqual([]);
  expect(shape(after, b)).toEqual(y);
  expect(area(clip.xor(clip.union(x, y), clip.union(z, y)))).toBeLessThan(
    0.00001,
  );
  for (const row of [a, b])
    expect(
      displayCutNote(marked.find((f) => f.properties.row === row)!.properties),
    ).toContain("불확실");
});
