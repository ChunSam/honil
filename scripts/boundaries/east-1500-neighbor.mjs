import fs from "node:fs";

import console from "node:console";
import { strict as assert } from "node:assert";

import clip from "polygon-clipping";

import { detailedLand } from "../build-land.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { toPolities } from "../../src/data/loader.ts";
import { beforeEastern, easternNotes } from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";

import { auditBudget } from "./budget.ts";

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
const pace = auditBudget();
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
assert.deepEqual(clip.intersection(land[16], land[2966]), []);
const states = JSON.parse(
  fs.readFileSync("coverage/boundaries/4-east-asia/states.json"),
);
let max = 0;
for (const { v } of states) {
  await pace();
  const { file, start, choices } = fs
    .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse)[v];
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    Math.max(start, 1500),
    new Set(choices),
  );
  const [a, b] = [beforeEastern(rows), rows].map(show);
  for (const [i, f] of rows.entries()) {
    const notes = easternNotes(f.properties);
    if (!notes.length) continue;
    const key = f.properties.row;
    const original = parts(a[i]),
      after = parts(b[i]);
    for (const [j, p] of after.entries()) {
      const delta = original[j] ? clip.xor(original[j], p) : [p];
      assert(planarBound(clip.intersection(land[2966], delta)) < 1e-9);
    }
    const t = notes.find((r) => r.index === 1060);
    if (t)
      max = Math.max(
        max,
        planarBound(clip.difference(land[1060], after[t.parts[key]])),
      );
  }
}
assert.equal(states.length, 76);
assert(max < 1e-10);
console.log(states.length, max);
