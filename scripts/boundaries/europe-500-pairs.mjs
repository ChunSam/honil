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
import process from "node:process";
import { withoutEurope500Cuts } from "../../src/data/display-cuts.ts";
import { beforeEastern } from "../../src/data/roman-islands.ts";
import islands from "../../data-src/medieval-europe-islands.json" with { type: "json" };
const original = process.argv.includes("--original");
const indices = islands.rules.map((r) => r.index);
const pace = auditBudget(),
  pairs = [];
for (const [v, { file, start, end, choices }] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (start < 500 || start > 999) continue;
  await pace();
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const input = original
    ? withoutEurope500Cuts(beforeEastern(rows, indices))
    : rows;
  const fills = shoreFit(
    displayBorders(input),
    (x, y) => isLand(atlas, x, y),
    false,
    original ? "preEurope500" : "current",
  )
    .flatMap(({ geometry: g, properties: p }) =>
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(
        (poly, i) => ({ id: p.id, row: p.row, poly, i, b: bounds([poly]) }),
      ),
    )
    .filter((a) => overlaps(a.b, [-16, 30, 52, 76]));
  for (const [i, a] of fills.entries()) {
    for (const b of fills.slice(i + 1)) {
      if (a.id === b.id || !overlaps(a.b, b.b)) continue;
      const z = clip.intersection(a.poly, b.poly);
      if (z.length && area(z) > 0.000001)
        pairs.push([
          v,
          start,
          end,
          a.row,
          a.id,
          b.row,
          b.id,
          area(z),
          bounds(z),
        ]);
    }
  }
}
fs.writeFileSync(
  original
    ? "coverage/boundaries/2-europe/pairs.json"
    : "coverage/boundaries/2-europe/pairs-after.json",
  JSON.stringify(pairs),
);
