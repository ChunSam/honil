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
import { createHash } from "node:crypto";

const boxRing = ([w, s, e, n]) => [
  [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
    [w, s],
  ],
];
const europe = clip.intersection(land[4], boxRing([-17, 29, 53, 77]));
const mask = clip.intersection(europe, boxRing([1, 41, 9, 45]));
import assert from "node:assert/strict";
let coast;
for (const { file, start, choices } of inv.filter(
  (t) => t.start >= 1482 && t.start <= 1499,
)) {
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
    false,
    "preEurope500",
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

  const local = parts.filter((p) => overlaps(p.b, [1, 41, 9, 45]));

  const matches = clip
    .difference(mask, ...local.map((p) => p.poly))
    .filter((g) => {
      const [w, s, e, n] = bounds([g]);
      return w > 5 && e < 7 && s > 43 && n < 44 && area([g]) > 1000;
    });
  assert.equal(matches.length, 1);
  const [gap] = matches;
  const adjacent = local.filter(
    (p) => overlaps(bounds([gap]), p.b) && clip.union(p.poly, gap).length === 1,
  );
  assert.equal(adjacent.length, 1);
  assert.equal(adjacent[0].id, "Q70972");
  assert.equal(adjacent[0].j, 2);
  if (coast) assert.deepEqual(coast, gap);
  coast = gap;
}
const hash = createHash("sha256").update(JSON.stringify(coast)).digest("hex");
const file = "docs/review/boundaries/pre-europe-1000/riviera.json";
assert.deepEqual(get(file), { hash, coast });
