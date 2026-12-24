import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { area, intersect } from "../remaining/measure.ts";
import { restoreCentral } from "../../src/globe/central-junctions.ts";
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
const prior = read(
  "docs/review/boundaries/pre-central/0-central-north-asia-islands.json",
);
const multi = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
let count = 0;
for (const [v, i, j, k, l, old] of prior.conflicts) {
  const { start, file, choices } = inv[v];
  const rows = mergeYear(
    toPolities(read("public/data/base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const after = restoreCentral(rows);
  const [r, t] = [i, k].map((x) => rows[x].properties.row!);
  assert.equal(area(intersect(multi(raw[r]), multi(raw[t]))), 0);
  const overlap = (f: PolityFeature[]) =>
    area(intersect([multi(f[i])[j]], [multi(f[k])[l]]));
  assert(Math.abs(overlap(rows) - old) < 1e-10);
  assert.equal(overlap(after), 0);
  const index = rows[i] === after[i] ? k : i;
  const source = raw[rows[index === i ? k : i].properties.row!];
  const target = raw[rows[index].properties.row!];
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
  assert.equal(n, 4);
  count += n;
}
assert.equal(count, 40);
console.log(count, "verified point occurrences");
