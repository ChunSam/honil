import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import clip, { type MultiPolygon, type Pair } from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { area } from "../remaining/measure.ts";
import { africaContacts } from "./africa-camera.ts";
import { root, get } from "./regional-views.ts";

function denseArea(shape: MultiPolygon) {
  return area(
    shape.map((p) =>
      p.map((r) =>
        r.flatMap(([x, y], i) => {
          if (!i) return [[x, y] as Pair];
          const [a, b] = r[i - 1],
            n = Math.ceil(Math.hypot(x - a, y - b) / 0.0002);
          return Array.from({ length: n }, (_, j): Pair => [
            a + ((x - a) * (j + 1)) / n,
            b + ((y - b) * (j + 1)) / n,
          ]);
        }),
      ),
    ),
  );
}
const inv = readFileSync(root + "inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((l) => JSON.parse(l));
const atlas = get("public/data/base/coast.json"),
  all = runtimeOverlays(
    get("public/data/overlay/east-asia.geojson").features,
    false,
  );
const stats = new Map<number, number[]>();
for (const { start, file, choices } of inv.slice(50, 106)) {
  const rows = mergeYear(
    toPolities(get("public/data/base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const fills = shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
  for (const r of africaContacts(start)) {
    const g = fills.find((f) => f.properties.id === r.owner)!.geometry;
    assert(g.type === "MultiPolygon");
    const land = [[r.ring]] as MultiPolygon,
      filled = clip.intersection(land, g.coordinates as MultiPolygon);
    // A second clip may split collinear segments at different vertices.
    assert.equal(area(clip.difference(land, g.coordinates as MultiPolygon)), 0);
    const residual = clip.xor(land, filled);
    assert(area(residual) < 0.001);
    const residualDense = denseArea(residual);
    const ordinary = Math.abs(area(land) - area(filled)),
      dense = Math.abs(denseArea(land) - denseArea(filled));
    const [count, x, y, z] = stats.get(r.index) ?? [0, 0, 0, 0];
    stats.set(r.index, [
      count + 1,
      Math.max(x, ordinary),
      Math.max(y, dense),
      Math.max(z, residualDense),
    ]);
  }
}
console.log(stats);
assert.equal(
  [...stats.values()].reduce((n, [k]) => k + n, 0),
  135,
);
for (const [, , d, residual] of stats.values())
  assert(d < 1e-7 && residual < 1e-7);
