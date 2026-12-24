import gozo from "../../data-src/gozo-islands.json" with { type: "json" };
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
  markEasternIslands,
  easternNotes,
  beforeEastern,
} from "../../src/data/roman-islands.ts";
import malta from "../../data-src/malta-islands.json" with { type: "json" };
import eastern from "../../data-src/eastern-islands.json" with { type: "json" };
const pinned = {
  coast: eastern.coast,
  rules: [...eastern.rules, ...malta.rules, ...gozo.rules],
};
assert.equal(gozo.coast, eastern.coast);
assert.equal(malta.coast, eastern.coast);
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
for (let v = 50; v <= 105; v++) {
  const { file, start, end, choices } = inv[v];
  const base = toPolities(get("public/data/base/" + file));
  const merged = mergeYear(base, overlays, start, new Set(choices));
  const rows = preview ? markEasternIslands(merged, start, true) : merged;
  const previous = beforeEastern(rows);
  const before = show(previous),
    after = show(rows);
  const expected = pinned.rules.filter(
    (r) => (preview || r.reviewed) && start >= r.start && start <= r.end,
  );
  assert.deepEqual(
    rows
      .flatMap((f) => easternNotes(f.properties))
      .map((r) => r.id)
      .sort(),
    expected.map((r) => r.id).sort(),
  );
  const last = mergeYear(base, overlays, end, new Set(choices));
  assert.deepEqual(
    after,
    show(preview ? markEasternIslands(last, end, true) : last),
  );
  for (const [k, row] of after.entries())
    if (!easternNotes(row.properties).length)
      assert.deepEqual(row.geometry, before[k].geometry);
  for (const [i, f] of rows.entries()) {
    const rules = easternNotes(f.properties);
    if (!rules.length) continue;
    const old = multi(before[i]),
      current = multi(after[i]);
    assert.equal(
      old.length + rules.filter((r) => r.index === 3281).length,
      current.length,
    );
    const parts = after.flatMap((f, k) =>
      multi(f).map((p, j) => ({ p, k, j, b: bounds([p]) })),
    );
    const changes = rules.map((rule) => {
      const map: Partial<Record<number, number>> = rule.parts;
      const j = map[rows[i].properties.row!];
      assert(j !== undefined);
      return rule.index === 3281 ? old.length : j;
    });
    for (const [j, p] of current.entries())
      if (!changes.includes(j)) assert.deepEqual(p, old[j]);
    for (const [n, rule] of rules.entries()) {
      const j = changes[n],
        p = current[j],
        island = land[rule.index];
      const added = rule.index === 3281;
      const missing = added
        ? area([island])
        : area(clip.difference(island, old[j]));
      const gain = added ? area([p]) : area(clip.difference(p, old[j]));
      const delta = area(
        clip.xor(added ? island : clip.union(old[j], island), p),
      );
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
}
assert.equal(
  total,
  59 +
    [...malta.rules, ...gozo.rules].reduce(
      (n, r) =>
        n + (preview || r.reviewed ? (r.owner === "Q17167" ? 32 : 6) : 0),
      0,
    ),
);
console.log(total);
