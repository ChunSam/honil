import fs from "node:fs";
import process from "node:process";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import console from "node:console";
import clip from "polygon-clipping";
import { area } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";

import { displayBorders } from "../../src/globe/border-display.ts";
import { detailedLand } from "../build-land.ts";
import { fitPeninsula, peninsulaRule } from "../../src/data/peninsula.ts";
import recipes from "../../data-src/italian-peninsula.json" with { type: "json" };
const preview = process.argv.includes("--preview");
const get = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const all = runtimeOverlays(get("overlay/east-asia.geojson").features, false),
  atlas = get("base/coast.json");
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const part = clip.intersection(land[4], [
  [
    [9, 44],
    [9, 37.8],
    [18.9, 37.8],
    [18.9, 40.8],
    [16, 42.6],
    [13, 44],
    [9, 44],
  ],
]);
assert.equal(part.length, 1);
const mask = part[0];
let checked = false;
for (const rule of recipes.rules) {
  assert.deepEqual(mask, [rule.ring]);
  assert.equal(
    createHash("sha256").update(JSON.stringify(rule.ring)).digest("hex"),
    rule.sha256,
  );
}
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
for (const [, { file, start, end, choices }] of inv.entries()) {
  if (start !== 439) continue;
  const base = toPolities(get("base/" + file));
  const show = (year, mode) =>
    shoreFit(
      displayBorders(mergeYear(base, all, year, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
      false,
      mode,
    );
  const before = show(start, "baseline"),
    after = fitPeninsula(before, preview);
  assert.deepEqual(after, fitPeninsula(show(end, "baseline"), preview));
  if (!preview) assert.deepEqual(after, show(start, "current"));
  const changes = after.filter((f, i) => f !== before[i]);
  assert.equal(changes.length, start <= 475 ? 1 : 0, String(start));
  if (!changes.length) continue;
  const f = changes[0],
    i = after.indexOf(f),
    p = f.properties,
    r = peninsulaRule(p, preview);
  assert(
    r.start <= start &&
      r.end >= end &&
      p.id === (start < 395 ? "Q2277" : "Q42834"),
  );

  const j = r.parts[p.row],
    a = multi(before[i])[j],
    b = multi(f)[j];

  const sicily = land[3913];
  assert.equal(area(clip.intersection(sicily, mask)), 0);
  const direct = (p) => clip.difference(sicily, p);
  const old = direct(a),
    current = direct(b);
  assert(area(clip.xor(old, current)) < 1e-7);
  assert(area(clip.intersection(sicily, clip.difference(b, a))) < 1e-7);
  for (const q of [a, b]) {
    const filled = clip.intersection(sicily, q);
    console.log({
      direct: area(direct(q)),
      reclipped: area(clip.difference(sicily, filled)),
      filled: area(filled),
    });
  }
  checked = true;
}
assert(checked);
