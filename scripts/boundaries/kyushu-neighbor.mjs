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
const island = land[5598];
assert.deepEqual(clip.intersection(land[15], island), []);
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
  if (s.start < 724 || s.end > 999) continue;
  const rows = mergeYear(
    toPolities(get("base/" + s.file)),
    overlays,
    s.start,
    new Set(s.choices),
  );
  const [a, b] = [beforeEastern(rows, [15, 1059, 1062]), rows].map(
    (data) =>
      shoreFit(displayBorders(data), (x, y) => isLand(atlas, x, y)).find(
        (f) => f.properties.id === (s.start < 793 ? "Q189178" : "Q193292"),
      ).geometry.coordinates,
  );
  const delta = clip.intersection(island, clip.xor(a, b));
  maximum = Math.max(maximum, area(delta));
  assert.deepEqual(delta, []);
  count++;
}
assert.equal(count, 57);
console.log({ count, maximum });
