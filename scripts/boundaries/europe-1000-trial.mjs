import { withoutEurope1000Cuts } from "../../src/data/display-cuts.ts";
import fs from "node:fs";
import clip from "polygon-clipping";
import { auditBudget } from "./budget.ts";
import { area, bounds } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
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
const pairs = get("docs/review/boundaries/europe-1000-scan.json");
const groups = new Map();
for (let [v, start, end, r, id, t, j, x, , i, k] of pairs) {
  if (id === "Q2460755" && j === "Q20") continue;
  if (["Q12548", "Q70972", "Q252323"].includes(j))
    [r, id, i, t, j, k] = [t, j, k, r, id, i];
  const key = [v, r, i].join();
  const g = groups.get(key) ?? {
    v,
    start,
    end,
    row: r,
    trim: id,
    part: i,
    keep: [],
    overlap: 0,
  };
  g.keep.push([t, j, k]);
  g.overlap += x;
  groups.set(key, g);
}
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const results = [];
for (const g of groups.values()) {
  await pace();
  const { file, choices } = inv[g.v];
  const rows = shoreFit(
    displayBorders(
      withoutEurope1000Cuts(
        mergeYear(
          toPolities(get("public/data/base/" + file)),
          all,
          g.start,
          new Set(choices),
        ),
      ),
    ),
    (x, y) => isLand(atlas, x, y),
  );
  const piece = (row, j) =>
    multi(rows.find((f) => f.properties.row === row))[j];
  const poly = piece(g.row, g.part),
    masks = g.keep.map(([t, , k]) => piece(t, k));
  const result = clip.difference(poly, ...masks);
  results.push({
    ...g,
    bounds: bounds([poly]),
    holes: poly.length - 1,
    pieces: result.map((p) => [
      p.length,
      area([p]),
      p.some((l) => !!firstCrossing(l)),
    ]),
    lost: area([poly]) - area(result),
    remain: Math.max(...masks.map((q) => area(clip.intersection(result, q)))),
  });
}
fs.writeFileSync(
  "coverage/boundaries/3-europe/trial.json",
  JSON.stringify(results),
);
