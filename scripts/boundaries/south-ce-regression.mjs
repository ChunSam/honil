import { strict as assert } from "node:assert";
import console from "node:console";
import fs from "node:fs";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { toPolities } from "../../src/data/loader.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { intersect, area } from "../remaining/measure.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  d = "dist/data/",
  atlas = get(d + "base/coast.json"),
  overlays = runtimeOverlays(
    get(d + "overlay/east-asia.geojson").features,
    false,
  ),
  nodes = get("src/data/south-nodes.json");
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const pairs = new Set(nodes.map(([s, t]) => [s, t].join()));
let active = 0,
  later = 0,
  uses = 0;
for (const { file, start, choices, output } of inv) {
  const ids = new Set(output.flatMap((r) => r[2]));
  const checks = [...pairs]
    .map((k) => k.split(",").map(Number))
    .filter(([s, t]) => ids.has(s) && ids.has(t));
  if (!checks.length) continue;
  const rows = mergeYear(
    toPolities(get(d + "base/" + file)),
    overlays,
    start,
    new Set(choices),
  );
  const shown = shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  const multi = (n) => {
    const g = shown.find((f) => f.properties.row === n).geometry;
    return g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  };
  for (const [s, t] of checks) {
    const a = multi(s),
      b = multi(t);
    assert.equal(area(intersect(a, b)), 0, [start, s, t].join());
    for (const r of b.flat()) assert(!firstCrossing(r), [start, t].join());
    uses++;
  }
  if (start >= 500) later++;
  else active++;
}
console.log({ active, later, uses });
assert.equal(later, 9);
