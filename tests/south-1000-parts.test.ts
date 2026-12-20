import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { toPolities } from "../src/data/loader";
import { applyDisplayCuts } from "../src/data/display-cuts";
import clip, { type MultiPolygon } from "polygon-clipping";
it.each([
  [1000, 3835, 3940],
  [1000, 3933, 3935],
  [1000, 3933, 3940],
])("rejoins source edges in %i between %i and %i", (year, i, j) => {
  const rows = toPolities(
    JSON.parse(readFileSync("public/data/base/" + year + ".topojson", "utf8")),
  ).filter((f) => [i, j].includes(f.properties.row!));
  const polys = (r: typeof rows) =>
    r.map(
      ({ geometry: g }) =>
        (g.type === "Polygon"
          ? [g.coordinates]
          : g.coordinates) as MultiPolygon,
    );
  const [a, b] = polys(rows),
    [x, y] = polys(applyDisplayCuts(rows));
  expect(clip.intersection(a, b).length).toBeGreaterThan(0);
  expect(clip.intersection(x, y)).toEqual([]);
  const old = new Set([...a, ...b].flat(2).map((p) => p.join()));
  expect(new Set([...x, ...y].flat(2).map((p) => p.join()))).toEqual(old);
});
