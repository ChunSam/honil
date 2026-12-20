import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import console from "node:console";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";

const get = (path) => JSON.parse(readFileSync(path));
const mask = [get("data-src/italian-peninsula.json").rules[0].ring];
const box = bounds([mask]);
const rows = [];
for (const [i, { properties: p, geometry: g }] of get(
  "data-raw/cliopatria/cliopatria.geojson",
).features.entries()) {
  if (p.FromYear > 500 || p.ToYear < 475 || p.Type !== "POLITY") continue;
  assert(g && ["Polygon", "MultiPolygon"].includes(g.type));
  const nearby = (
    g.type === "Polygon" ? [g.coordinates] : g.coordinates
  ).filter((q) => overlaps(bounds([q]), box));
  if (!nearby.length) continue;
  const km = area(clip.intersection(nearby, mask));
  if (km > 0)
    rows.push([
      i,
      p.Wikidata,
      Math.max(475, p.FromYear),
      Math.min(500, p.ToYear),
      Number(km.toFixed(2)),
    ]);
}
assert.deepEqual(rows, [
  [1746, "Q42834", 475, 475, 119702.33],
  [1817, "Q103122", 490, 499, 4561],
  [1828, "Q583038", 500, 500, 119703.49],
]);
console.log(area([mask]), rows);
