import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import type { PolityFeature } from "../../src/data/loader.ts";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { toPolities } from "../../src/data/loader.ts";
import { beforeSouth } from "./before-south.ts";
import { markDisplayCuts } from "../../src/data/display-cuts.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area } from "../remaining/measure.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
const read = (f: string) =>
  JSON.parse(readFileSync("dist/data/base/" + f, "utf8"));
const atlas = read("coast.json");
const preview = process.argv.includes("--preview");
let states = 0,
  years = 0;
const inventory = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
for (const { file, start, end } of inventory) {
  if (start < 1 || start > 306) continue;
  const base = toPolities(read(file)).filter((f) =>
    [515, 518, 663].includes(f.properties.row ?? -1),
  );
  if (start === 306) {
    assert.equal(base.length, 0);
    continue;
  }
  assert.equal(base.length, 3);
  const show = (rows: typeof base) =>
    shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  const shape = (rows: typeof base, n: number) => {
    const g = rows.find((f) => f.properties.row === n)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  const old = show(beforeSouth(base)),
    after = show(markDisplayCuts(base, start, preview));
  assert.deepEqual(after, show(markDisplayCuts(base, end, preview)));
  const chera = shape(old, 515);
  assert.deepEqual(chera, shape(after, 515));
  for (const [n, km] of [
    [518, 5.7503788053607146],
    [663, 5.984434330710555],
  ]) {
    const a = shape(old, n),
      b = shape(after, n);
    assert(Math.abs(area(clip.intersection(a, chera)) - km) < 1e-7);
    assert.deepEqual(clip.intersection(b, chera), []);
    assert.deepEqual(clip.xor(clip.union(a, chera), clip.union(b, chera)), []);
    for (const ring of b.flat()) assert(!firstCrossing(ring));
  }
  states++;
  years += end - start + 1;
}
assert.equal(years, 305);
console.log({ states, years });
const variants = inventory.filter((t) => t.start === 490);
assert.equal(variants.length, 2);
for (const { file, start, end, choices } of variants) {
  const scene = mergeYear(
    toPolities(read(file)),
    runtimeOverlays(
      JSON.parse(readFileSync("dist/data/overlay/east-asia.geojson", "utf8"))
        .features,
      false,
    ),
    start,
    new Set<string>(choices),
  );
  const render = (rows: PolityFeature[]) =>
    shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  const before = render(
    scene.map((f) =>
      [1800, 1813].includes(f.properties.row ?? -1)
        ? { ...f, properties: { ...f.properties } }
        : f,
    ),
  );
  const after = render(markDisplayCuts(scene, start, preview));
  assert.deepEqual(after, render(markDisplayCuts(scene, end, preview)));
  const shape = (rows: PolityFeature[], n: number) => {
    const g = rows.find((f) => f.properties.row === n)!.geometry;
    return (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ) as MultiPolygon;
  };
  for (const [n, other, km] of [
    [1800, 1695, 0.579497431388074],
    [1813, 1765, 3.8148782801515164],
  ]) {
    const a = shape(before, n),
      b = shape(after, n),
      k = shape(before, other);
    assert.deepEqual(k, shape(after, other));
    assert(Math.abs(area(clip.intersection(a, k)) - km) < 1e-7);
    assert.deepEqual(clip.intersection(b, k), []);
    assert.deepEqual(clip.xor(clip.union(a, k), clip.union(b, k)), []);
    for (const ring of b.flat()) assert(!firstCrossing(ring));
  }
}
