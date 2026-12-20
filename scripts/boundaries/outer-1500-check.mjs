import fs from "node:fs";
import process from "node:process";
import console from "node:console";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { detailedLand, landSource } from "../build-land.ts";
import { mergeDisplayYear, runtimeOverlays } from "../../src/data/merge.ts";
import { toPolities } from "../../src/data/loader.ts";
import {
  beforeEastern,
  markOuterIslands,
  easternNotes,
} from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { auditBudget } from "./budget.ts";
import assignments from "../../data-src/outer-1500-islands.json" with { type: "json" };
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
// Test collinear slivers before projection. Projecting a subdivided diagonal
// and its chord separately introduces spurious area.
function planarBound(polys) {
  return polys.flat().reduce((sum, ring) => {
    const [x, y] = ring[0];
    return (
      sum +
      Math.abs(
        ring
          .slice(1)
          .reduce(
            (a, [u, v], i) =>
              a + (ring[i][0] - x) * (v - y) - (ring[i][1] - y) * (u - x),
            0,
          ),
      ) *
        6400
    );
  }, 0);
}
const seen = new Set(),
  records = ["state,start,end,rule,owner,key,part,addedKm2"];
const inventory = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const rules = assignments.rules;
const relevant = (p) =>
  easternNotes(p).filter((r) => r.id.startsWith("outer-east-"));
assert.equal(assignments.coast, landSource);
for (const r of rules) {
  assert.equal(r.reviewed, !preview);
  assert.equal(r.sha256, hash(land[r.index][0]));
  assert.equal(land[r.index].length, 1);
}
for (const [v, { start: from, end, file, choices }] of inventory.entries()) {
  if (from > 1799 || end < 1500) continue;
  const start = Math.max(1500, from);
  await pace();
  const stop = Math.min(end, 1799);
  const base = toPolities(read("base/" + file));
  const rows = (y) => mergeDisplayYear(base, all, y, new Set(choices));
  const draft = (y) => (preview ? markOuterIslands(rows(y), y, true) : rows(y));
  const active = rules.filter((r) => r.start <= start && r.end >= stop);
  const selected = draft(start);
  const actual = selected
    .flatMap((f) => relevant(f.properties).map((r) => r.id))
    .sort();
  assert.deepEqual(actual, active.map((r) => r.id).sort(), String(v));
  if (preview) assert(!rows(start).some((f) => relevant(f.properties).length));
  const before = show(
      beforeEastern(
        selected,
        rules.map((r) => r.index),
      ),
    ),
    after = show(selected);
  assert.equal(hash(after), hash(show(draft(stop))));
  assert.equal(before.length, after.length);
  const allParts = after.flatMap((f, u) =>
    parts(f).map((p, k) => ({ u, k, p, box: bounds([p]) })),
  );
  for (const [i, f] of selected.entries()) {
    const notes = relevant(f.properties);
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
      const j =
          r.parts[key] < 0
            ? -1
            : r.parts[key] - (f.properties.ryukyuOffset ?? 0),
        k = j === -1 ? next++ : j;
      const masks = groups.get(k) ?? [];
      const additions =
        r.index === 16
          ? clip.difference(land[16], a[j]).filter((q) => {
              const shore = new Set(land[16][0].map((p) => p.join()));
              const [x, y, u, w] = bounds([q]);
              return (
                u - x < 0.5 &&
                w - y < 0.5 &&
                q[0].some((pt) => shore.has(pt.join()))
              );
            })
          : [land[r.index]];
      masks.push(
        ...(j === -1 || r.index === 16
          ? additions
          : clip.difference(land[r.index], a[j])),
      );
      if (r.index === 16) {
        assert(area(clip.difference(additions, land[16])) < 1e-6);
        for (const pocket of additions) {
          const [x, y, u, w] = bounds([pocket]);
          assert(u - x < 0.5 && w - y < 0.5);
        }
      }
      groups.set(k, masks);
      const missing =
        j === -1 ? [land[r.index]] : clip.difference(land[r.index], a[j]);
      const delta = area(r.index === 16 ? additions : missing);
      assert(delta > 0, r.id);
      if (r.index !== 16)
        assert(area(clip.difference(land[r.index], b[k])) < 1e-6, r.id);
      for (const t of allParts)
        if (
          (t.u !== i || t.k !== k) &&
          overlaps(t.box, bounds([land[r.index]]))
        )
          assert(
            area(clip.intersection(t.p, additions)) < 1e-6,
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
      if (a[k])
        assert(planarBound(clip.difference(a[k], p)) < 1e-6, [v, i, k].join());
      const actual = a[k] ? clip.difference(p, a[k]) : [p];
      assert(
        planarBound(clip.xor(actual, groups.get(k))) < 1e-6,
        [v, i, k].join(),
      );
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
const path = "docs/review/boundaries/outer-1500-applications.csv",
  data = records.join("\n") + "\n";
if (preview) fs.writeFileSync(path, data);
else assert.equal(fs.readFileSync(path, "utf8"), data);
console.log(records.length - 1, rules.length, seen.size);
