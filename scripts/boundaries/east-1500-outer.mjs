import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import fs from "node:fs";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { detailedLand } from "../build-land.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const masks = [
  16, 3744, 1055, 1047, 346, 348, 349, 93, 147, 336, 605, 677, 1038, 1039, 1048,
].map((index) => ({ index, mask: land[index] }));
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
  const list = shoreFit(displayBorders(rows), (x, y) =>
    isLand(atlas, x, y),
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
  for (const { index, mask } of masks) {
    const box = bounds([mask]);
    const hits = list.filter(
      (t) => overlaps(t.b, box) && clip.intersection(t.q, mask).length,
    );
    if (!hits.length) continue;
    const gap = clip.difference(mask, ...hits.map((t) => t.q));
    const gaps = gap
      .map((p) => [area([p]), ...bounds([p])])
      .sort((a, b) => b[0] - a[0]);
    results.push({
      v,
      start: Math.max(1500, start),
      end: Math.min(1799, end),
      index,
      box,
      rings: mask.length,
      hits: hits.map((t) => [t.id, t.row, t.j]),
      gap: area(gap),
      gaps,
    });
  }
}
fs.writeFileSync(
  "coverage/boundaries/4-east-asia/outer-scan.json",
  JSON.stringify(results),
);
