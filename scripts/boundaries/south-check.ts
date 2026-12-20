import { beforeSouth } from "./before-south.ts";
import { strict as assert } from "node:assert";
import fs from "node:fs";
import { format } from "prettier";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import clip, { type MultiPolygon } from "polygon-clipping";
import { area, bounds, overlaps, intersect } from "../remaining/measure.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
const d = "public/data/",
  all = runtimeOverlays(read(d + "overlay/east-asia.geojson").features, false),
  atlas = read(d + "base/coast.json"),
  raw = read("data-raw/cliopatria/cliopatria.geojson").features;
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((s) => JSON.parse(s));
const render = (rows: PolityFeature[]) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const multi = ({ geometry: g }: PolityFeature) =>
  (g.type === "Polygon" ? [g.coordinates] : g.coordinates) as MultiPolygon;
const summary = [];
for (const [v, { file, start, choices }] of inv.entries()) {
  if (start > 1) break;
  const base = toPolities(read(d + "base/" + file));
  const current = mergeYear(base, all, start, new Set(choices));
  const before = render(beforeSouth(current));
  const after = render(current);
  if (start === 1) {
    // The approved CE continuation starts immediately after 1 BCE.
    const changedRows = after.flatMap((row, i) =>
      JSON.stringify(row.geometry) === JSON.stringify(before[i].geometry)
        ? []
        : [row.properties.row],
    );
    assert.deepEqual(changedRows, [518, 663]);
    for (const n of changedRows) {
      const target = after.find((f) => f.properties.row === n)!;
      const chera = after.find((f) => f.properties.row === 515)!;
      assert.deepEqual(intersect(multi(target), multi(chera)), []);
    }
    continue;
  }
  const a = after
    .flatMap((f, i) => multi(f).map((p) => ({ i, p, b: bounds(p) })))
    .filter((x) => overlaps(x.b, [60, 3, 100, 36]));
  for (const [i, x] of a.entries())
    for (const y of a.slice(i + 1))
      if (overlaps(x.b, y.b))
        assert.equal(area(intersect([x.p], [y.p])), 0, [v, x.i, y.i].join());
  const changed = [];
  for (const [i, f] of current.entries()) {
    if (
      JSON.stringify(before[i].geometry) === JSON.stringify(after[i].geometry)
    )
      continue;
    const r = f.properties.row!;
    assert(v >= 50 && v <= 105 && [509, 515, 518, 520, 599, 663].includes(r));
    const old = multi(before[i]),
      now = multi(after[i]);
    for (const ring of now.flat()) assert(!firstCrossing(ring));
    const gain = area(clip.difference(now, old)),
      loss = area(clip.difference(old, now));
    assert(gain < (r === 520 ? 0.00137 : r === 515 ? 0.00029 : 1e-8));
    const delta = clip.xor(old, now);
    for (const [x, y] of delta.flat(2))
      assert(x > 75 && x < 81 && y > 8 && y < 12);
    changed.push({ r, gain, loss });
  }
  if (!changed.length) {
    assert(v < 50 || v > 105);
    continue;
  }
  const pairs = [];
  for (const [i, f] of current.entries()) {
    const r = f.properties.row!;
    if (![509, 515, 518, 520, 599, 663].includes(r)) continue;
    for (const [j, g] of current.entries()) {
      const t = g.properties.row!;
      if (i >= j || ![509, 515, 518, 520, 599, 663].includes(t)) continue;
      const old = area(intersect(multi(before[i]), multi(before[j])));
      if (!old) continue;
      const source = area(
        clip.intersection(
          raw[r].geometry.coordinates,
          raw[t].geometry.coordinates,
        ),
      );
      pairs.push({ r, t, source, old });
    }
  }
  assert.equal(pairs.length, v < 64 ? 4 : 2);
  summary.push({ v, changed, pairs });
}
assert.equal(summary.length, 56);
fs.writeFileSync(
  "docs/review/boundaries/south-cuts.json",
  await format(JSON.stringify(summary), { parser: "json" }),
);
console.log(summary.length, summary[0]);
