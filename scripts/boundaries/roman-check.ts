import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area, intersect, bounds, overlaps } from "../remaining/measure.ts";
import { detailedLand, landSource } from "../build-land.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import {
  beforeEastern,
  markRomanIslands,
  romanNotes,
} from "../../src/data/roman-islands.ts";
import pinned from "../../data-src/roman-islands.json" with { type: "json" };
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
assert.equal(pinned.coast, landSource);
for (const r of pinned.rules) {
  assert.equal(
    createHash("sha256").update(JSON.stringify(r.ring)).digest("hex"),
    r.sha256,
  );
  assert.deepEqual([r.ring], land[r.index]);
}
const get = (path: string) => JSON.parse(readFileSync(path, "utf8"));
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
let total = 0;
for (let v = 62; v <= 105; v++) {
  const { file, start, end, choices } = inv[v];
  const base = toPolities(get("public/data/base/" + file));
  const merged = beforeEastern(
    mergeYear(base, overlays, start, new Set(choices)),
  );
  const rows = preview ? markRomanIslands(merged, start, true) : merged;
  const i = rows.findIndex((f) => romanNotes(f.properties).length);
  assert(i >= 0);
  const rules = romanNotes(rows[i].properties);
  assert.equal(rules.length, (v < 64 ? 0 : v < 70 ? 2 : 3) + (v < 83 ? 1 : 3));
  const previous = merged.slice();
  previous[i] = { ...merged[i], properties: { ...merged[i].properties } };
  const before = show(previous),
    after = show(rows);
  const last = beforeEastern(mergeYear(base, overlays, end, new Set(choices)));
  assert.deepEqual(
    after,
    show(preview ? markRomanIslands(last, end, true) : last),
  );
  for (const [k, row] of after.entries())
    if (k !== i) assert.deepEqual(row.geometry, before[k].geometry);
  const old = multi(before[i]),
    current = multi(after[i]);
  assert.equal(old.length, current.length);
  const parts = after.flatMap((f, k) =>
    multi(f).map((p, j) => ({ p, k, j, b: bounds([p]) })),
  );
  const changes = rules.map(
    (rule) => (rule.parts as Record<number, number>)[rows[i].properties.row!],
  );
  for (const [j, p] of current.entries())
    if (!changes.includes(j)) assert.deepEqual(p, old[j]);
  for (const [n, rule] of rules.entries()) {
    const j = changes[n],
      p = current[j],
      island = land[rule.index];
    const missing = area(clip.difference(island, old[j]));
    const gain = area(clip.difference(p, old[j]));
    const delta = area(clip.xor(clip.union(old[j], island), p));
    assert(missing > 0 && delta < 1e-7);
    assert.equal(area(clip.difference(island, p)), 0);
    for (const r of p) assert(!firstCrossing(r));
    for (const part of parts)
      if ((part.k !== i || part.j !== j) && overlaps(part.b, bounds([p])))
        assert.equal(
          area(intersect([p], [part.p])),
          0,
          [v, i, j, part.k, part.j].join(),
        );
    console.log(v, rule.index, missing, gain, p.length);
    total++;
  }
}
assert.equal(total, 210);
