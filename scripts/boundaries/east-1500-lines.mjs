import fs from "node:fs";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { get, docs, root } from "./regional-views.ts";
import { area } from "../remaining/measure.ts";
const name = "4-east-asia-replay",
  meta = get(docs + name + "-frontiers.json");
const refs = get(root + name + "/frontiers.json", meta.ledger);
const flags = fs
  .readFileSync(docs + name + "-source.csv", "utf8")
  .trim()
  .split("\n")
  .slice(1)
  .map((s) => s.split(","));
assert.equal(flags.length, 658);
const read = (p) => get("public/data/" + p);
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const result = ["view,row,exceptions,shared,planarKm2,projectionKm2"];
for (const [v, y, t, n] of [
  [380, 1595, 8129, 8],
  [390, 1636, 8435, 650],
]) {
  const base = toPolities(read("base/" + y + ".topojson"));
  const selected = mergeYear(base, overlays, y, new Set()).filter(
    (f) => f.properties.row === t || f.properties.lineage?.includes(t),
  );
  assert.equal(selected.length, 2);
  assert(selected.some((f) => f.properties.overlayId?.includes("joseon-" + y)));
  const p = base.find((x) => x.properties.row === t).geometry.coordinates,
    q = selected.map((x) => x.geometry.coordinates);
  const diff = clip.xor(clip.union(...q), p);
  assert.deepEqual(clip.intersection(...q), []);
  const planar = diff.flat().reduce((sum, r) => {
    const [x, y] = r[0];
    return (
      sum +
      Math.abs(
        r
          .slice(1)
          .reduce(
            (a, [u, w], i) =>
              a + (r[i][0] - x) * (w - y) - (r[i][1] - y) * (u - x),
            0,
          ),
      ) *
        6400
    );
  }, 0);
  const exceptions = flags.filter((r) => +r[1] === v);
  assert.equal(exceptions.length, n);
  assert(planar < 1e-9);
  const key = (a, b) => [a.join(), b.join()].sort().join("|");
  const edges = new Map(
    selected.map(({ geometry: g, properties: h }) => {
      const rings = g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
      return [
        h.id,
        new Set(rings.flatMap((r) => r.slice(1).map((p, i) => key(r[i], p)))),
      ];
    }),
  );
  let shared = 0;
  for (const [index, , id, row] of exceptions) {
    const a = refs[index];
    assert.equal(+row, t);
    assert.equal(a.v, v);
    assert.equal(a.id, id);
    assert.deepEqual(a.source, [t]);
    if (a.sides.length === 2) shared++;
    assert(edges.get(id).has(key(a.a, a.b)), index);
  }
  result.push([v, t, n, shared, planar, area(diff)].join());
}
fs.writeFileSync(docs + "east-1500-lines.csv", result.join("\n") + "\n");
const nodes = new Map(meta.junctions.map(([v, p]) => [v + "|" + p, new Set()]));
for (const r of refs)
  for (const p of [r.a, r.b]) nodes.get(r.v + "|" + p.join())?.add(r.id);
const mismatch = meta.junctions.filter(([v, p, ids]) =>
  ids.some((id) => !nodes.get(v + "|" + p).has(id)),
);
assert.deepEqual(mismatch, []);
assert.equal(nodes.size, 343);
for (const [v, p, ids] of meta.junctions)
  assert.deepEqual(nodes.get(v + "|" + p), new Set(ids));
