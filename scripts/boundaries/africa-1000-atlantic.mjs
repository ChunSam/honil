import fs from "node:fs";
import clip from "polygon-clipping";
import { auditBudget } from "./budget.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { detailedLand } from "../build-land.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  pace = auditBudget();
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  ),
  atlas = get("public/data/base/coast.json");
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const land = (await detailedLand()).features.flatMap(multi);
const previous = new Set(
  [
    "medieval-europe",
    "italian-balearic",
    "greek",
    "maltese",
    "pityusic",
  ].flatMap((id) =>
    get("data-src/" + id + "-islands.json").rules.map((t) => t.index),
  ),
);
const masks = land.flatMap((poly, index) => {
  const box = bounds([poly]);
  if (index === 4 || !overlaps(box, [-30, 0, -10, 34])) return [];
  const size = area([poly]);
  return size >= 100 || previous.has(index)
    ? [{ index, box, size, holes: poly.length - 1, states: [] }]
    : [];
});
for (const [v, { file, start, end, choices }] of inv.entries()) {
  if (start < 1402 || start > 1499) continue;
  await pace();
  const features = shoreFit(
    displayBorders(
      mergeYear(
        toPolities(get("public/data/base/" + file)),
        all,
        start,
        new Set(choices),
      ),
    ),
    (x, y) => isLand(atlas, x, y),
  );
  const parts = features.flatMap((f) =>
    multi(f).map((poly, j) => ({
      id: f.properties.id,
      row: f.properties.row,
      j,
      poly,
      b: bounds([poly]),
    })),
  );
  for (const { index, box, states } of masks) {
    const hits = [];
    for (const { id, row, j, poly, b } of parts)
      if (overlaps(b, box)) {
        const n = area(clip.intersection(poly, land[index]));
        if (n > 0) hits.push([id, row, j, n, area([poly])]);
      }
    states.push([v, start, Math.min(end, 1499), hits]);
  }
}
fs.writeFileSync(
  "coverage/boundaries/3-africa-replay/coasts.json",
  JSON.stringify(masks),
);
