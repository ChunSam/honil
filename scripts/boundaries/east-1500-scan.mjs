import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import fs from "node:fs";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { beforeEastern } from "../../src/data/roman-islands.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const masks = [
  "goryeo",
  "medieval",
  "southern",
  "japan",
  "jeju",
  "archipelago",
  "offshore",
].flatMap((n) =>
  JSON.parse(fs.readFileSync("data-src/" + n + "-islands.json")).rules.filter(
    (r) => r.end === 999,
  ),
);
const results = [];
for (const [v, { file, start, end, choices }] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (start > 1799 || end < 1500) continue;
  await pace();
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    Math.max(1500, start),
    new Set(choices),
  );
  const list = shoreFit(
    displayBorders(
      beforeEastern(
        rows,
        masks.map((r) => r.index),
      ),
    ),
    (x, y) => isLand(atlas, x, y),
  ).flatMap((f) =>
    (f.geometry.type === "Polygon"
      ? [f.geometry.coordinates]
      : f.geometry.coordinates
    ).map((q, j) => ({
      id: f.properties.id,
      row: f.properties.overlayId ?? f.properties.row,
      j,
      q,
      b: bounds([q]),
    })),
  );
  for (const { name_ko, index, ring } of masks) {
    const box = bounds([[ring]]),
      hits = [];
    for (const { id, row, j, q, b } of list)
      if (overlaps(b, box)) {
        const n = area(clip.intersection(q, [ring]));
        if (n > 0) hits.push([id, row, j, n, area(clip.difference(q, [ring]))]);
      }
    results.push([
      v,
      Math.max(1500, start),
      Math.min(1799, end),
      name_ko,
      index,
      area([[ring]]),
      hits,
    ]);
  }
}
fs.writeFileSync(
  "coverage/boundaries/4-east-asia/scan.json",
  JSON.stringify(results),
);
