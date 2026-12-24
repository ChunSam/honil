import fs from "node:fs";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f)),
  atlas = read("base/coast.json"),
  all = runtimeOverlays(read("overlay/east-asia.geojson").features, false);
import { auditBudget } from "./budget.ts";
import { freezeScope } from "./batch-scope.ts";
import { mkdirSync } from "node:fs";
mkdirSync("coverage/boundaries/3-europe", { recursive: true });
await freezeScope(3, 5);
import process from "node:process";
import {
  markDisplayCuts,
  withoutEurope1000Cuts,
} from "../../src/data/display-cuts.ts";
const preview = process.argv.includes("--preview"),
  original = process.argv.includes("--original");
const pace = auditBudget(),
  pairs = [];
for (const [v, { file, start, end, choices }] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (start < 1000 || start > 1499) continue;
  await pace();
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const fills = shoreFit(
    displayBorders(
      original
        ? withoutEurope1000Cuts(rows)
        : preview
          ? markDisplayCuts(rows, start, true)
          : rows,
    ),
    (x, y) => isLand(atlas, x, y),
    false,
    "current",
  )
    .flatMap(({ geometry: g, properties: p }) =>
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(
        (poly, i) => ({ id: p.id, row: p.row, poly, i, b: bounds([poly]) }),
      ),
    )
    .filter((a) => overlaps(a.b, [-16, 30, 52, 76]));
  for (const [i, a] of fills.entries()) {
    for (const b of fills.slice(i + 1)) {
      if (!overlaps(a.b, b.b)) continue;
      const z = clip.intersection(a.poly, b.poly);
      if (z.length && area(z) > 0)
        pairs.push([
          v,
          start,
          Math.min(end, 1499),
          a.row,
          a.id,
          b.row,
          b.id,
          area(z),
          bounds(z),
          a.i,
          b.i,
        ]);
    }
  }
}
fs.writeFileSync(
  "coverage/boundaries/3-europe/pairs-" +
    (original ? "original" : preview ? "preview" : "current") +
    ".json",
  JSON.stringify(pairs),
);
