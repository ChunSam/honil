import assert from "node:assert/strict";
import fs from "node:fs";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { beforeEastern } from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { detailedLand } from "../build-land.ts";
import { area } from "../remaining/measure.ts";
import console from "node:console";
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const targets = [3386, 1065, 1061, 1067];
const neighbors = [2978, 5868];
for (const t of targets)
  for (const n of neighbors)
    assert.deepEqual(clip.intersection(land[t], land[n]), []);
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const atlas = get("base/coast.json"),
  overlays = runtimeOverlays(get("overlay/east-asia.geojson").features, false);
let count = 0,
  maximum = 0;
for (const s of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)) {
  if (!(
    (s.start >= 757 && s.end <= 891) ||
    (s.start >= 947 && s.end <= 982) ||
    (s.start === 994 && s.end === 995)
  ))
    continue;
  const rows = mergeYear(
    toPolities(get("base/" + s.file)),
    overlays,
    s.start,
    new Set(s.choices),
  );
  const [a, b] = [beforeEastern(rows, targets), rows].map(
    (data) =>
      shoreFit(displayBorders(data), (x, y) => isLand(atlas, x, y)).find(
        (f) => f.properties.id === (s.start < 892 ? "Q715257" : "Q28208"),
      ).geometry.coordinates,
  );
  const change = clip.xor(a, b);
  assert(change.length > 0);
  for (const n of neighbors) {
    const delta = clip.intersection(land[n], change);
    maximum = Math.max(maximum, area(delta));
    assert.deepEqual(delta, []);
    count++;
  }
}
assert.equal(count, 70);
console.log({ count, maximum });
