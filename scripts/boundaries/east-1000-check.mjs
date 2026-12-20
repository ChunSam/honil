import fs from "node:fs";
import process from "node:process";
import console from "node:console";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { detailedLand, landSource } from "../build-land.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { toPolities } from "../../src/data/loader.ts";
import {
  beforeEastern,
  markEasternIslands,
  easternNotes,
} from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { auditBudget } from "./budget.ts";
import assignments from "../../data-src/later-asian-islands.json" with { type: "json" };
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const parts = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const land = (await detailedLand()).features.flatMap(parts);
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const preview = process.argv.includes("--preview"),
  pace = auditBudget();
const hash = (x) =>
  createHash("sha256").update(JSON.stringify(x)).digest("hex");
const seen = new Set(),
  records = ["state,start,end,rule,owner,key,part,addedKm2"];
const inventory = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const rules = assignments.rules;
assert.equal(assignments.coast, landSource);
for (const r of rules) {
  assert.equal(r.reviewed, !preview);
  assert.equal(r.sha256, hash(land[r.index][0]));
  assert.equal(land[r.index].length, 1);
}
for (const [v, { start, end, file, choices }] of inventory.entries()) {
  if (v < 293 || v > 361) continue;
  await pace();
  const stop = Math.min(end, 1499);
  const base = toPolities(read("base/" + file));
  const rows = (y) => mergeYear(base, all, y, new Set(choices));
  const draft = (y) =>
    preview ? markEasternIslands(rows(y), y, true) : rows(y);
  const active = rules.filter((r) => r.start <= start && r.end >= stop);
  const selected = draft(start);
  const actual = selected
    .flatMap((f) => easternNotes(f.properties).map((r) => r.id))
    .sort();
  assert.deepEqual(actual, active.map((r) => r.id).sort(), String(v));
  if (preview)
    assert(!rows(start).some((f) => easternNotes(f.properties).length));
  const before = show(beforeEastern(selected)),
    after = show(selected);
  assert.equal(hash(after), hash(show(draft(stop))));
  assert.equal(before.length, after.length);
  const allParts = after.flatMap((f, u) =>
    parts(f).map((p, k) => ({ u, k, p, box: bounds([p]) })),
  );
  for (const [i, f] of selected.entries()) {
    const notes = easternNotes(f.properties);
    if (!notes.length) {
      assert.equal(hash(before[i]), hash(after[i]));
      continue;
    }
    const a = parts(before[i]),
      b = parts(after[i]),
      key = f.properties.overlayId ?? f.properties.row;
    const groups = new Map();
    let next = a.length;
    for (const r of notes) {
      assert.deepEqual([r.ring], land[r.index]);
      const j = r.parts[key],
        k = j === -1 ? next++ : j;
      const masks = groups.get(k) ?? [];
      masks.push(land[r.index]);
      groups.set(k, masks);
      const missing =
        j === -1 ? land[r.index] : clip.difference(land[r.index], a[j]);
      const delta = area(j === -1 ? [missing] : missing);
      assert(delta > 0, r.id);
      assert(area(clip.difference(land[r.index], b[k])) < 1e-6, r.id);
      for (const t of allParts)
        if (
          (t.u !== i || t.k !== k) &&
          overlaps(t.box, bounds([land[r.index]]))
        )
          assert(
            area(clip.intersection(t.p, land[r.index])) < 1e-6,
            [r.id, v, t.u, t.k].join(),
          );
      seen.add(r.id + "/" + key);
      records.push([v, start, stop, r.id, r.owner, key, j, delta].join());
    }
    assert.equal(b.length, next);
    for (const [k, p] of b.entries()) {
      if (!groups.has(k)) {
        assert.deepEqual(a[k], p);
        continue;
      }
      const expected = a[k]
        ? clip.union(a[k], ...groups.get(k))
        : groups.get(k);
      assert(area(clip.xor(expected, p)) < 1e-6, [v, i, k].join());
      for (const ring of p) assert(!firstCrossing(ring), [v, i, k].join());
    }
  }
}
assert.deepEqual(
  seen,
  new Set(
    rules.flatMap((r) => Object.keys(r.parts).map((k) => r.id + "/" + k)),
  ),
);
const path = "docs/review/boundaries/east-1000-applications.csv",
  data = records.join("\n") + "\n";
if (preview) fs.writeFileSync(path, data);
else assert.equal(fs.readFileSync(path, "utf8"), data);
console.log(records.length - 1, rules.length, seen.size);
