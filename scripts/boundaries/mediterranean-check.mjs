import greek from "../../data-src/greek-islands.json" with { type: "json" };
import italian from "../../data-src/italian-balearic-islands.json" with { type: "json" };
import process from "node:process";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import {
  beforeEastern,
  markEasternIslands,
  easternNotes,
} from "../../src/data/roman-islands.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { detailedLand } from "../build-land.ts";
import aegean from "../../data-src/aegean-islands.json" with { type: "json" };
import med from "../../data-src/mediterranean-islands.json" with { type: "json" };
const extra = process.argv.includes("--aegean");
const europe = process.argv.includes("--italian");
const hellas = process.argv.includes("--greek");
const ruleset = hellas ? greek : europe ? italian : extra ? aegean : med;
const keys = ruleset.rules.map((r) => r.index);
const label = hellas ? "greek" : europe ? "italian" : extra ? "aegean" : "med";
const preview = process.argv.includes("--preview");
const land = (await detailedLand()).features.flatMap((f) => multi(f));
function multi(f) {
  return f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
}
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const show = (rows) =>
  shoreFit(
    displayBorders(rows),
    (x, y) => isLand(atlas, x, y),
    false,
    hellas ? "current" : "baseline",
  );
const ledger = [],
  seen = new Map();
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="' +
  ruleset.rules.length * 216 +
  '"><rect width="900" height="' +
  ruleset.rules.length * 216 +
  '" fill="#0b1929"/>';
for (const rule of ruleset.rules) {
  assert.deepEqual([rule.ring], land[rule.index]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(rule.ring)).digest("hex"),
    rule.sha256,
  );
  seen.set(rule.id, new Set());
}
const inventory = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
for (const [v, { file, start, end, choices }] of inventory.entries()) {
  if (start < 1 || start > (europe ? 438 : 499)) continue;
  const base = toPolities(read("base/" + file));
  const combine = (y) => {
    const merged = mergeYear(base, all, y, new Set(choices));
    return preview ? markEasternIslands(merged, y, true) : merged;
  };
  const rows = combine(start),
    before = show(beforeEastern(rows, keys)),
    after = show(rows);
  assert.deepEqual(show(combine(end)), after);
  const rules = ruleset.rules.filter((r) => r.start <= start && r.end >= end);
  assert.equal(rules.length, ruleset.rules.length / 2);
  const i = after.findIndex((f) => f.properties.id === rules[0].owner);
  const p = after[i].properties;
  assert.deepEqual(
    easternNotes(p)
      .filter((r) => keys.includes(r.index))
      .map((r) => r.id),
    rules.map((r) => r.id),
  );
  const orig = multi(before[i]),
    result = multi(after[i]);
  assert.equal(orig.length, result.length);
  for (const [k, f] of after.entries())
    if (k !== i) assert.deepEqual(f, before[k]);
  for (const [j, q] of orig.entries())
    if (!rules.some((r) => r.parts[p.row] === j))
      assert.deepEqual(q, result[j]);
  for (const r of rules) {
    const j = r.parts[p.row],
      a = orig[j],
      b = result[j],
      mask = land[r.index];
    seen.get(r.id).add(p.row);
    const gap = clip.difference(mask, a);
    assert(area(gap) > 0);
    assert.deepEqual(clip.difference(mask, b), []);
    assert.deepEqual(clip.xor(clip.union(a, mask), b), []);
    assert(area(clip.difference(a, b)) < 1e-7);
    for (const ring of b) assert(!firstCrossing(ring));
    for (const [u, f] of after.entries())
      for (const [k, q] of multi(f).entries()) {
        if (u === i && j === k) continue;
        if (overlaps(bounds([q]), bounds([b])))
          assert.equal(area(clip.intersection(q, b)), 0);
      }
    ledger.push([v, start, end, r.id, p.row, j, area(gap)]);
    const index = ruleset.rules.indexOf(r);
    if (start !== r.start) continue;
    const [w, s, e, n] = bounds([mask]),
      cx = (w + e) / 2,
      cy = (s + n) / 2;
    const scale = Math.min(406 / ((e - w) * 0.82), 182 / (n - s));
    const path = (polys) =>
      polys
        .flat()
        .map(
          (ring) =>
            "M" +
            ring
              .map(([x, y]) =>
                [220 + (x - cx) * scale * 0.82, 104 - (y - cy) * scale].join(),
              )
              .join("L") +
            "Z",
        )
        .join("");
    for (const col of [0, 1]) {
      svg +=
        '<svg x="' +
        (6 + 448 * col) +
        '" y="' +
        (5 + 216 * index) +
        '" width="440" height="206"><rect width="440" height="206" fill="#1d4e71"/>';
      svg +=
        '<path d="' +
        path([mask]) +
        '" fill="#ffca63"/><path d="' +
        path(col ? [mask] : clip.intersection(mask, a)) +
        '" fill="' +
        (index < ruleset.rules.length / 2 ? "#dc7892" : "#81c9a5") +
        '" fill-rule="evenodd"/></svg>';
    }
  }
}
for (const r of ruleset.rules)
  assert.deepEqual(seen.get(r.id), new Set(Object.keys(r.parts).map(Number)));
assert.equal(ledger.length, ((europe ? 64 : 82) * ruleset.rules.length) / 2);
fs.writeFileSync(
  "docs/review/boundaries/" +
    (europe || hellas ? "europe-ce-" : "west-ce-") +
    label +
    ".png",
  new Resvg(svg + "</svg>").render().asPng(),
);
fs.writeFileSync(
  "docs/review/boundaries/" +
    (europe || hellas ? "europe-ce-" : "west-ce-") +
    label +
    ".csv",
  "v,start,end,rule,row,part,gapKm2\n" +
    ledger.map((r) => r.join()).join("\n") +
    "\n",
);
