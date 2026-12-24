import tunisian from "../../data-src/tunisian-islands.json" with { type: "json" };
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import process from "node:process";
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
import { displayBorders } from "../../src/globe/border-display.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { detailedLand } from "../build-land.ts";
import maltese from "../../data-src/maltese-islands.json" with { type: "json" };
const tunisia = process.argv.includes("--tunisia");
const recipes = tunisia ? tunisian : maltese;
const keys = recipes.rules.map((r) => r.index);
const preview = process.argv.includes("--preview");
const read = (f) => JSON.parse(readFileSync("public/data/" + f));
const atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const parts = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const land = (await detailedLand()).features.flatMap(parts);
const inventory = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const ledger = [],
  seen = new Set();
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="630"><rect width="840" height="630" fill="#0b1929"/>';
function compare(row, mask, old, extent) {
  const [w, s, e, n] = bounds(extent);
  const scale = Math.min(380 / ((e - w) * 0.81), 175 / (n - s));
  const path = (polys) =>
    polys
      .flat()
      .map(
        (r) =>
          "M" +
          r
            .map(([x, y]) =>
              [
                205 + (x - (w + e) / 2) * scale * 0.81,
                100 - (y - (s + n) / 2) * scale,
              ].join(),
            )
            .join("L") +
          "Z",
      )
      .join("");
  for (const j of [0, 1])
    svg +=
      '<svg x="' +
      (5 + j * 420) +
      '" y="' +
      (5 + row * 210) +
      '" width="410" height="200" overflow="hidden"><rect width="410" height="200" fill="#1d4e71"/><path fill="#ffca63" d="' +
      path(mask) +
      '"/><path fill="#dc7892" d="' +
      path(j ? mask : old) +
      '"/></svg>';
}
for (const r of recipes.rules) {
  assert.equal(r.reviewed, !preview);
  assert.deepEqual(land[r.index], [r.ring]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(r.ring)).digest("hex"),
    r.sha256,
  );
}
for (const [v, { file, start, end, choices }] of inventory.entries()) {
  if (start < 1 || start > 499) continue;
  const base = toPolities(read("base/" + file));
  const combine = (y) => {
    const merged = markEasternIslands(
      mergeYear(base, all, y, new Set(choices)),
      y,
      preview,
    );
    return tunisia
      ? merged
      : beforeEastern(
          merged,
          tunisian.rules.map((r) => r.index),
        );
  };
  const rows = combine(start);
  if (start > 394) {
    assert.deepEqual(beforeEastern(rows, keys), rows);
    continue;
  }
  const before = show(beforeEastern(rows, keys)),
    after = show(rows);
  assert.deepEqual(after, show(combine(end)));
  const i = rows.findIndex((f) => f.properties.id === "Q2277");
  const p = rows[i].properties;
  seen.add(p.row);
  assert.deepEqual(
    easternNotes(p).filter((r) => keys.includes(r.index)),
    recipes.rules,
  );
  const a = parts(before[i]),
    b = parts(after[i]);
  assert.equal(b.length, a.length + (tunisia ? 3 : 1));
  for (const [u, f] of after.entries())
    if (u !== i) assert.deepEqual(f, before[u]);
  for (const [k, q] of a.entries())
    if (k !== recipes.rules[0].parts[p.row]) assert.deepEqual(q, b[k]);
  for (const r of recipes.rules) {
    const j = r.parts[p.row],
      mask = [land[r.index]],
      k = j === -1 ? a.length + (tunisia ? recipes.rules.indexOf(r) : 0) : j;
    const old = j === -1 ? [] : clip.intersection(mask, a[j]);
    const gap = clip.difference(mask, ...old);
    assert(area(gap) > 0);
    if (j === -1) assert.deepEqual(b[k], mask[0]);
    else assert.deepEqual(clip.xor(clip.union(a[j], mask), b[k]), []);
    assert.deepEqual(clip.difference(mask, b[k]), []);
    for (const ring of b[k]) assert(!firstCrossing(ring));
    for (const [u, f] of after.entries())
      for (const [l, q] of parts(f).entries()) {
        if (u === i && k === l) continue;
        if (overlaps(bounds([q]), bounds([b[k]])))
          assert.equal(area(clip.intersection(q, b[k])), 0);
      }
    if (start === 1) {
      compare(
        tunisia ? recipes.rules.indexOf(r) : j === -1 ? 2 : 0,
        mask,
        old,
        mask,
      );
      if (j !== -1) compare(1, mask, old, gap);
    }
    ledger.push([v, start, end, r.id, p.row, j, area(gap)]);
  }
}
assert.equal(ledger.length, tunisia ? 162 : 108);
for (const r of recipes.rules)
  assert.deepEqual(seen, new Set(Object.keys(r.parts).map(Number)));
await initWasm(readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const prefix =
  "docs/review/boundaries/africa-ce-" + (tunisia ? "tunisian" : "maltese");
writeFileSync(prefix + ".png", new Resvg(svg + "</svg>").render().asPng());
writeFileSync(
  prefix + ".csv",
  "v,start,end,rule,row,part,gapKm2\n" +
    ledger.map((r) => r.join()).join("\n") +
    "\n",
);
