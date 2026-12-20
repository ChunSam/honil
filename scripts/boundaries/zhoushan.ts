import { zhoushanViews } from "./approved-views.ts";
import { convexGaps } from "./gaps.ts";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { detailedLand } from "../build-land.ts";
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const atlas = read("base/coast.json");
const overlays = read("overlay/east-asia.geojson").features;
const previous = overlays.filter(
  (r: { properties: { id: string } }) =>
    !r.properties.id.endsWith("-bce-zhoushan"),
);
assert.equal(overlays.length - previous.length, 2);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
const target = land[1050];
assert.equal(target[0].length, 66);
const box = bounds(target);
const parts = (r: PolityFeature) =>
  (r.geometry.type === "Polygon"
    ? [r.geometry.coordinates]
    : r.geometry.coordinates) as MultiPolygon;
const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
let count = 0;
for (const { file, start, choices } of inv) {
  if (start < -218 || start > 1) continue;
  const base = toPolities(read("base/" + file));
  const render = (rows: typeof overlays) =>
    shoreFit(
      displayBorders(mergeYear(base, rows, start, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
    );
  const before = render(previous),
    after = render(overlays);
  if (start < -212 || (start > -207 && start < -202) || start >= 0) {
    assert.deepEqual(before, after);
    continue;
  }
  const id = start <= -207 ? "Q7183" : "Q7209";
  const others = (rows: PolityFeature[]) =>
    rows.filter((r) => r.properties.id !== id);
  assert.deepEqual(others(before), others(after));
  for (const row of others(after))
    for (const p of parts(row))
      if (overlaps(box, bounds(p)))
        assert.equal(clip.intersection(target, p).length, 0);
  const local = (rows: PolityFeature[]) =>
    rows
      .filter((r) => r.properties.id === id)
      .flatMap(parts)
      .filter((p) => overlaps(box, bounds(p)));
  const old = local(before),
    now = local(after);
  if (!count) console.log(convexGaps(old[0], target, 30.05));
  const missing = area(clip.difference(target, ...old));
  const remaining = area(clip.difference(target, ...now));
  const excess = area(clip.difference(now, ...old, target));
  const lost = area(clip.difference(old, ...now));
  console.log(start, choices, missing, remaining, excess, lost);
  assert(missing > 0 && remaining < 1e-7 && excess < 1e-7 && lost < 1e-7);
  count++;
}
assert.equal(count, zhoushanViews(inv));
