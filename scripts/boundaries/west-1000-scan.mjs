import { withoutWestern1000 } from "../../src/data/display-cuts.ts";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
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
const pairs = [];
for (const [v, { file, start, end, choices }] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (start < 1402 || start > 1499) continue;
  await pace();
  const rows = mergeYear(
    toPolities(read("base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const fills = shoreFit(displayBorders(withoutWestern1000(rows)), (x, y) =>
    isLand(atlas, x, y),
  )
    .flatMap(({ geometry: g, properties: p }) =>
      (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map(
        (poly, i) => ({ id: p.id, row: p.row, poly, i, b: bounds([poly]) }),
      ),
    )
    .filter((a) => overlaps(a.b, [20, 6, 66, 49]));
  for (const [i, a] of fills.entries()) {
    for (const b of fills.slice(i + 1)) {
      if (!overlaps(a.b, b.b)) continue;
      const z = clip.intersection(a.poly, b.poly);
      if (
        z.length &&
        area(z) > 0.000001 &&
        overlaps(bounds(z), [20, 6, 66, 49])
      )
        pairs.push([
          v,
          start,
          Math.min(1499, end),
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
  "coverage/boundaries/3-west-asia/scan.json",
  JSON.stringify(pairs),
);
