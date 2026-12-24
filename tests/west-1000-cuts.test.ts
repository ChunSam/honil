import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon } from "polygon-clipping";
import { toPolities } from "../src/data/loader";
import {
  applyDisplayCuts,
  markDisplayCuts,
  displayCutNote,
} from "../src/data/display-cuts";
import { area } from "../scripts/remaining/measure";
it.each([
  [1402, 6534, 6541, 6581],
  [1407, 6617, 6605, 6589],
  [1409, 6617, 6605, 6589],
])("preserves all other parts in %i", (year, o, v, b) => {
  const rows = toPolities(
    JSON.parse(
      readFileSync(
        "public/data/base/" + (year === 1409 ? 1407 : year) + ".topojson",
        "utf8",
      ),
    ),
  );
  const next = applyDisplayCuts(markDisplayCuts(rows, year));
  const shape = (r: typeof rows, id: number) => {
    const g = r.find((f) => f.properties.row === id)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  for (const [id, j] of [
    [o, 3],
    [v, 2],
  ]) {
    const x = shape(rows, id),
      y = shape(next, id),
      z = shape(next, b);
    expect(clip.intersection(x, shape(rows, b)).length).toBeGreaterThan(0);
    expect(clip.intersection(y, z)).toEqual([]);
    for (const [i, p] of x.entries()) if (i !== j) expect(y[i]).toEqual(p);
    expect(area(clip.xor(clip.union(x, z), clip.union(y, z)))).toBeLessThan(
      0.001,
    );
  }
  for (const id of [v, b])
    expect(clip.intersection(shape(next, id), shape(next, 6557))).toEqual([]);
  expect(
    displayCutNote(next.find((f) => f.properties.row === b)!.properties)?.match(
      /불확실/g,
    ),
  ).toHaveLength(2);
});
