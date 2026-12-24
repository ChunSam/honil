import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { area, intersect } from "../remaining/measure.ts";
import { mergeFills, restoreBorders } from "../../src/data/merge.ts";
import { beforeWest } from "./before-west.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import clip from "polygon-clipping";
import { bounds, overlaps } from "../remaining/measure.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import type { MultiPolygon } from "polygon-clipping";
const read = (f: string) => JSON.parse(readFileSync(f, "utf8"));
const raw = read("data-raw/cliopatria/cliopatria.geojson").features;
const all = runtimeOverlays(
  read("public/data/overlay/east-asia.geojson").features,
  false,
);
const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((s) => JSON.parse(s));
const multi = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
const atlas = read("public/data/base/coast.json");
const render = (rows: PolityFeature[]) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const affected = new Map([
  [12, [51, 58]],
  [21, [116, 115]],
  [22, [121, 115]],
  [23, [138, 137]],
  [24, [138, 149]],
]);
let count = 0;
for (const [v, { file, start, end, choices }] of inv.entries()) {
  if (start > 0) break;
  const base = toPolities(read("public/data/base/" + file));
  const current = mergeYear(base, all, start, new Set(choices));
  const after = render(current);
  const parts = after
    .flatMap((f) => multi(f).map((p) => ({ p, b: bounds([p]) })))
    .filter((x) => overlaps(x.b, [25, 11, 61, 44]));
  for (const [i, x] of parts.entries())
    for (const y of parts.slice(i + 1))
      if (overlaps(x.b, y.b)) {
        const h = intersect([x.p], [y.p]);
        assert(!h.length || !overlaps(bounds(h), [25, 11, 61, 44]), String(v));
      }
  const ids = affected.get(v);
  if (!ids) {
    assert(
      !current.some((f) =>
        [51, 116, 121, 137, 149].includes(f.properties.row ?? -1),
      ),
    );
    continue;
  }
  const [r, t] = ids;
  const [index, k] = ids.map((id) =>
    current.findIndex((f) => f.properties.row === id),
  );
  const rows = render(
    beforeWest(restoreBorders(mergeFills(base, all, start, new Set(choices)))),
  );
  assert.deepEqual(
    after.flatMap((f, i) =>
      JSON.stringify(f.geometry) !== JSON.stringify(rows[i].geometry)
        ? [i]
        : [],
    ),
    [index],
  );
  const source = raw[t],
    target = raw[r];
  const orig = area(intersect(multi(source), multi(target)));
  const old = multi(rows[index]),
    kept = multi(rows[k]),
    now = multi(after[index]);
  const excess = area(intersect(old, kept));
  assert(excess > 0);
  assert.equal(area(intersect(now, kept)), 0);
  assert.equal(old.length, now.length);
  for (const ring of now.flat()) assert(!firstCrossing(ring));
  const unionChange = area(
    clip.xor(clip.union(old, kept), clip.union(now, kept)),
  );
  console.log(v, start, end, r, t, orig, excess, unionChange);
  if (v < 23) {
    assert(orig > 0 && unionChange < 1e-8);
    continue;
  }
  assert.equal(orig, 0);
  const near = (row: PolityFeature, [x, y]: number[]) => {
    const points = multi(row)
      .flat(2)
      .filter(([a, b]) => Math.hypot(a - x, b - y) < 1e-6);
    assert(points.length && points.every((p) => p.join() === points[0].join()));
    return points[0];
  };
  let n = 0;
  for (const [part, [ring]] of multi(after[index]).entries()) {
    const original = multi(rows[index])[part][0];
    if (original.length === ring.length) continue;
    assert(!firstCrossing(ring));
    let last = 0;
    for (const p of ring.slice(1)) {
      if (p.join() === original[last + 1].join()) {
        last++;
        continue;
      }
      const [x, y] = near(source, p),
        [a, b] = near(target, original[last]),
        [u, w] = near(target, original[last + 1]);
      assert((x - a) * (x - u) + (y - b) * (y - w) < 0);
      assert(
        Math.abs((x - a) * (w - b) - (y - b) * (u - a)) /
          Math.hypot(u - a, w - b) <
          1e-12,
      );
      n++;
    }
    assert.equal(last, original.length - 1);
  }
  assert.equal(n, v === 23 ? 4 : 3);
  count += n;
}
assert.equal(count, 7);
