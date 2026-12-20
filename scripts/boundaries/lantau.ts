import { shoreDistance } from "./gaps.ts";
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
    !r.properties.id.endsWith("-bce-lantau"),
);
assert.equal(overlays.length - previous.length, 3);
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
) as MultiPolygon;
const target = land[1371];
assert.equal(target[0].length, 67);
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
// Check changes inside the existing epochs as well as their endpoints.
const samples = inv.flatMap(({ file, start, end, choices }) =>
  [...new Set([start, end, -205, -204, -112, -111])]
    .filter((y) => start <= y && y <= end)
    .map((y) => ({ file, start: y, choices })),
);
const active = new Set<number>();
for (const { file, start, choices } of samples) {
  if (start < -218 || start > 1) continue;
  const base = toPolities(read("base/" + file));
  const render = (rows: typeof overlays) =>
    shoreFit(
      displayBorders(mergeYear(base, rows, start, new Set(choices))),
      (x, y) => isLand(atlas, x, y),
    );
  const before = render(previous),
    after = render(overlays);
  if (
    start < -210 ||
    (start > -207 && start < -204) ||
    start === -111 ||
    start >= 0
  ) {
    assert.deepEqual(before, after);
    continue;
  }
  const id = start <= -207 ? "Q7183" : start <= -112 ? "Q827040" : "Q7209";
  const others = (rows: PolityFeature[]) =>
    rows.filter((r) => r.properties.id !== id);
  assert.deepEqual(others(before), others(after));
  for (const row of others(after))
    for (const p of parts(row))
      if (overlaps(box, bounds(p)))
        assert.equal(clip.intersection(target, p).length, 0);
  const own = (rows: PolityFeature[]) =>
    rows.filter((r) => r.properties.id === id).flatMap(parts);
  const local = (rows: PolityFeature[]) =>
    own(rows).filter((p) => overlaps(box, bounds(p)));
  const remote = (rows: PolityFeature[]) =>
    own(rows).filter((p) => !overlaps(box, bounds(p)));
  assert.deepEqual(remote(before), remote(after));
  const old = local(before),
    now = local(after);
  if (!count) console.log(shoreDistance(own(before), target, 22.27));
  active.add(start);
  const missing = area(clip.difference(target, ...old));
  const remaining = area(clip.difference(target, ...now));
  const excess = area(clip.difference(now, ...old, target));
  const lost = area(clip.difference(old, ...now));
  console.log(start, choices, missing, remaining, excess, lost);
  assert(missing > 0 && remaining < 1e-7 && excess < 1e-7 && lost < 1e-7);
  count++;
}
console.log({ count, years: active.size });
for (const y of [-210, -207, -204, -112, -110, -1]) assert(active.has(y));
