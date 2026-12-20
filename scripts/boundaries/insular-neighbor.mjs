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
assert.deepEqual(clip.intersection(land[16], land[5906]), []);
const states = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-east-asia/states.json"),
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
    start,
    new Set(choices),
  );
  const i = rows.findIndex((f) =>
    easternNotes(f.properties).some((r) => r.index === 16),
  );
  const key = rows[i].properties.row;
  const j = easternNotes(rows[i].properties).find((r) => r.index === 16).parts[
    key
  ];
  const [a, b] = [beforeEastern(rows, [16]), rows].map(
    (g) => parts(show(g)[i])[j],
  );
  assert.deepEqual(clip.intersection(land[5906], clip.xor(a, b)), []);
  if (v >= 315) {
    const t = easternNotes(rows[i].properties).find((r) => r.index === 1060);
    const gap = clip.difference(land[1060], parts(show(rows)[i])[t.parts[key]]);
    max = Math.max(max, planarBound(gap));
  }
}
assert.equal(states.length, 69);
assert(max < 1e-10);
console.log(states.length, max);
