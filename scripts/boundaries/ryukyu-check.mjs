import { markOuterIslands } from "../../src/data/roman-islands.ts";
import fs from "node:fs";
import assert from "node:assert/strict";
import { auditBudget } from "./budget.ts";
import { detailedLand } from "../build-land.ts";
import {
  mergeYear,
  mergeDisplayYear,
  runtimeOverlays,
} from "../../src/data/merge.ts";
import { toPolities } from "../../src/data/loader.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { divideRyukyu, ryukyuRule } from "../../src/data/ryukyu.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import clip from "polygon-clipping";
const read = (p) => JSON.parse(fs.readFileSync(p));
const draft = read("docs/review/boundaries/ryukyu-draft.json");
const release = draft.rules.every((r) => ryukyuRule(r.start));
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = release;
}
assert.deepEqual(draft, read("data-src/ryukyu-islands.json"));
const atlas = read("public/data/base/coast.json"),
  all = runtimeOverlays(
    read("public/data/overlay/east-asia.geojson").features,
    false,
  );
const parts = ({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates;
const land = (await detailedLand()).features.flatMap(parts);
for (const [index, p] of Object.entries(draft.parts)) {
  assert.deepEqual(p, land[index]);
  assert(!firstCrossing(p[0]));
}
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const csv = ["view,start,end,row,mask,km2"];
const pace = auditBudget();
for (const [v, s] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (s.start > 1799 || s.end < 1500) continue;
  const r = ryukyuRule(s.start, true);
  assert.equal(r, ryukyuRule(s.end, true));
  if (!r) continue;
  await pace();
  const args = [
    toPolities(read("public/data/base/" + s.file)),
    all,
    s.start,
    new Set(s.choices),
  ];
  const original = mergeYear(...args),
    out = divideRyukyu(original, s.start, true);
  assert.deepEqual(
    mergeDisplayYear(...args),
    markOuterIslands(release ? out : original, s.start),
  );
  const old = show(original),
    now = show(out);
  assert.equal(now.length, old.length + 1);
  const masks = parts(now.pop());
  assert.deepEqual(
    masks,
    r.indices.map((i) => land[i]),
  );
  for (const [i, f] of old.entries()) {
    if (f.properties.id !== r.owner)
      assert.deepEqual(f.geometry, now[i].geometry);
    else
      assert.deepEqual(
        parts(now[i]),
        r.start < 1600 ? parts(f).slice(0, 1) : parts(f).slice(4),
      );
  }
  for (const [j, p] of masks.entries()) {
    for (const q of now.flatMap(parts))
      if (overlaps(bounds(p), bounds(q)))
        assert.deepEqual(clip.intersection(p, q), []);
    csv.push([v, s.start, s.end, r.row, r.indices[j], area([p])].join());
  }
}
fs.writeFileSync(
  "docs/review/boundaries/ryukyu-check.csv",
  csv.join("\n") + "\n",
);
