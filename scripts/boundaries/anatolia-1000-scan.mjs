import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import fs from "node:fs";
import clip from "polygon-clipping";
import { area, bounds } from "../remaining/measure.ts";
import { detailedLand } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const shapes = clip
  .intersection(land[4], [
    [
      [25.5, 35.8],
      [32, 35.8],
      [32, 40.15],
      [25.5, 40.15],
      [25.5, 35.8],
    ],
  ])
  .sort((a, b) => area([b]) - area([a]));
const mask = shapes[0];
const states = [];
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
  const s = shoreFit(
    displayBorders(rows),
    (x, y) => isLand(atlas, x, y),
    false,
    "baseline",
  );
  const hits = [];
  for (const f of s)
    for (const [j, q] of (f.geometry.type === "Polygon"
      ? [f.geometry.coordinates]
      : f.geometry.coordinates
    ).entries()) {
      const [x, y, X, Y] = bounds([q]);
      if (x > 32 || X < 25.5 || y > 40.15 || Y < 35.8) continue;
      const n = area(clip.intersection(q, mask));
      if (n > 0)
        hits.push([
          f.properties.id,
          f.properties.row,
          j,
          n,
          f.properties.from,
          f.properties.to,
        ]);
    }
  states.push([v, start, end, hits]);
}
fs.writeFileSync(
  "coverage/boundaries/3-west-asia/anatolia.json",
  JSON.stringify({ mask, states }),
);
