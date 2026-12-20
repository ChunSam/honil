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
import { detailedLand } from "../build-land.ts";
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const masks = [
  { index: 907, name_ko: "임브로스", ring: land[907][0] },
  { index: 893, name_ko: "사모스", ring: land[893][0] },
];
const results = [];
for (const [v, { file, start, end, choices }] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (v < 293 || v > 361) continue;
  await pace();
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    start,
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
      row: f.properties.row,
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
    results.push([v, start, end, name_ko, index, area([[ring]]), hits]);
  }
}
fs.writeFileSync(
  "coverage/boundaries/3-west-asia/archipelago-scan.json",
  JSON.stringify(results),
);
