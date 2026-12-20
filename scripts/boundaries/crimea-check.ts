import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area, intersect } from "../remaining/measure.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { markDisplayCuts } from "../../src/data/display-cuts.ts";
const get = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const { conflicts } = get(
  "docs/review/boundaries/pre-west/0-west-asia-islands.json",
);
const source = get("data-raw/cliopatria/cliopatria.geojson").features;
const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
const atlas = get("public/data/base/coast.json");
const overlays = runtimeOverlays(
  get("public/data/overlay/east-asia.geojson").features,
  false,
);
const show = (rows: PolityFeature[]) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const multi = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
const preview = process.argv.includes("--preview");
assert.equal(conflicts.length, 25);
for (const [offset, [v, i, , j, , old]] of conflicts.entries()) {
  assert.equal(v, 40 + offset);
  const { file, start, end, choices } = inv[v];
  const base = toPolities(get("public/data/base/" + file));
  for (const year of new Set<number>([start, end])) {
    const merged = mergeYear(base, overlays, year, new Set(choices));
    const x = merged[i].properties.row === 406 ? i : j,
      y = x === i ? j : i;
    assert.equal(merged[x].properties.row, 406);
    const previous = merged.slice();
    previous[x] = { ...merged[x], properties: { ...merged[x].properties } };
    const before = show(previous),
      after = show(preview ? markDisplayCuts(merged, year, true) : merged);
    const raw = area(
      intersect(multi(source[406]), multi(source[merged[y].properties.row!])),
    );
    assert(Math.abs(raw - 51.652857431061584) < 1e-9);
    const a = multi(before[x]),
      b = multi(before[y]),
      c = multi(after[x]);
    assert.equal(a.length, c.length);
    assert(Math.abs(area(intersect(a, b)) - old) < 1e-10);
    assert.equal(area(intersect(c, b)), 0);
    assert.equal(area(clip.xor(clip.union(a, b), clip.union(c, b))), 0);
    for (const r of c.flat()) assert(!firstCrossing(r));
    for (const [k, row] of after.entries())
      if (k !== x) assert.deepEqual(row.geometry, before[k].geometry);
  }
}
console.log(
  preview ? "preview" : "production",
  conflicts.length,
  "pairs checked at both endpoints",
);
