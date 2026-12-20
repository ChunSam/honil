import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { selectPolities } from "../build-epochs.ts";
import { detailedLand } from "../build-land.ts";
import { region, assign, zones } from "./batches.ts";
import { coastline } from "./regional.ts";
import type { MultiPolygon } from "polygon-clipping";
// All partition cuts are integral. Test the cuts themselves as well as interiors.
export function excludesZone(points: number[][], z: number) {
  assert(points.length);
  let x = 180,
    y = 90,
    u = -180,
    v = -90;
  for (const [a, b] of points) {
    assert(Number.isFinite(a) && Number.isFinite(b));
    x = Math.min(x, a);
    y = Math.min(y, b);
    u = Math.max(u, a);
    v = Math.max(v, b);
  }
  for (let i = Math.floor(x * 2); i <= Math.ceil(u * 2); i++)
    for (let j = Math.floor(y * 2); j <= Math.ceil(v * 2); j++) {
      const p = [
        Math.max(x, Math.min(u, i / 2)),
        Math.max(y, Math.min(v, j / 2)),
      ];
      if (region(p, p) === z) return false;
    }
  return true;
}
export function periodSpan(from: number, to: number, lo: number, hi: number) {
  const start = Math.max(from, lo),
    end = Math.min(to, hi);
  assert(start <= end);
  return [start, end];
}
// Each Pacific latitude band extends to a map edge. A closed ring away
// from the seam cannot contain a band without crossing its boundary.
export function ringExcludesZone(points: number[][], zone: number) {
  if (excludesZone(points, zone)) return true;
  if (
    zone !== 9 ||
    points.length < 4 ||
    points.some(([x]) => Math.abs(x) >= 180)
  )
    return false;
  assert.deepEqual(points[0], points.at(-1));
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    if (Math.abs(a[0] - b[0]) > 180) return false;
    const cuts = [0, 1];
    for (const y of [-56, -11, 0, 21, 25, 45]) {
      const t = (y - a[1]) / (b[1] - a[1]);
      if (t > 0 && t < 1) cuts.push(t);
    }
    cuts.sort((u, v) => u - v);
    const at = (t: number) => a.map((x, k) => x + (b[k] - x) * t);
    for (let j = 1; j < cuts.length; j++) {
      const p = at(cuts[j - 1]),
        q = at(cuts[j]);
      if (!excludesZone([p, q], zone)) return false;
    }
  }
  return true;
}
export function emptyPeriod(value = "0") {
  if (value === "3") return [3, 1000, 1499, 69];
  if (value === "2") return [2, 500, 999, 105];
  assert(value === "0" || value === "1");
  return value === "0" ? [0, -3000, -1, 106] : [1, 1, 499, 82];
}
if (import.meta.main) {
  const [era, start, end, count] = emptyPeriod(process.argv[4]);
  const z = Number(process.argv[2]),
    stage = process.argv[3];
  assert([8, 9, 10].includes(z));
  assert.equal(stage, "06");
  const root = "coverage/boundaries/",
    docs = "docs/review/boundaries/",
    read = (s: string) => readFileSync(s, "utf8"),
    hash = (s: string) => createHash("sha256").update(s).digest("hex");
  const manifest = JSON.parse(read(docs + "inventory.json")),
    inv = read(root + "inventory.jsonl"),
    raw = read("data-raw/cliopatria/cliopatria.geojson");
  assert.equal(hash(inv), manifest.inventory);
  assert.equal(hash(raw), manifest.source);
  const group = JSON.parse(read(docs + "batches.json")).groups[
    era * zones.length + z
  ];
  assert.deepEqual(group, {
    era,
    zone: zones[z],
    start,
    end,
    arcs: 0,
    refs: 0,
    parts: 0,
    countries: 0,
    views: 0,
  });
  const pace = auditBudget();
  const rows = new Set<number>(),
    years = new Set<number>(),
    states = [];
  for (const [i, line] of inv.trim().split("\n").entries()) {
    const s = JSON.parse(line);
    if (s.start > end || s.end < start) continue;
    await pace();
    [s.start, s.end] = periodSpan(s.start, s.end, start, end);
    for (const [r] of s.inputs) rows.add(r);
    for (let y = s.start; y <= s.end; y++) years.add(y);
    const g = JSON.parse(read(root + "graphs/" + i + ".json")),
      b = JSON.parse(read(root + "batches/" + i + ".json"));
    assert.equal(g.paths.length, s.output.length);
    assert.equal(b.view, i);
    const { owners, refs } = assign(g);
    assert.deepEqual(owners, b.owners);
    assert.equal(refs[z], 0);
    let parts = 0;
    for (const m of g.paths)
      for (const p of m) {
        assert(
          ringExcludesZone(
            p[0].flatMap((a: number) =>
              a < 0 ? [...g.arcs[~a]].reverse() : g.arcs[a],
            ),
            z,
          ),
          String(i),
        );
        parts++;
      }
    states.push([
      i,
      s.start,
      s.end,
      s.view,
      g.arcs.length,
      parts,
      hash(JSON.stringify(g)),
    ]);
  }
  assert.equal(years.size, end - start + 1);
  assert.equal(states.length, count);
  const source = selectPolities(JSON.parse(raw).features).filter(
    ({ properties: p }) => p.from <= end && p.to >= start,
  );
  assert.deepEqual(new Set(source.map((f) => f.properties.row)), rows);
  for (const { geometry: g, properties: p } of source)
    for (const part of g.type === "Polygon" ? [g.coordinates] : g.coordinates)
      assert(ringExcludesZone(part[0], z), p.name);
  const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
    g.type === "Polygon" ? [g.coordinates] : g.coordinates,
  ) as MultiPolygon;
  const edges = coastline(land, z);
  const summary = {
    stage,
    group,
    years: years.size,
    rows: rows.size,
    edges: edges.length,
    physical: [...new Set(edges.map((e) => e[0]))],
    edgeHash: hash(JSON.stringify(edges)),
    states,
  };
  writeFileSync(
    docs + era + "-" + zones[z] + "-" + stage + ".json",
    JSON.stringify(summary, null, 2) + "\n",
  );
  console.log(rows.size, states.length, edges.length, summary.physical.length);
}
