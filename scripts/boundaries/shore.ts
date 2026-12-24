import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import type { CoastAtlas } from "../../src/globe/world-coast";
import type { graph } from "./graph.ts";

type Run = [number, number];
// Clip in the same local microdegree coordinates as the detailed land mesh.
// t is the fraction of the directed segment, including for vertical edges.
export function landRuns(
  atlas: CoastAtlas,
  a: number[],
  b: number[],
  tiles = new Set<number>(),
) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  assert(Math.abs(dx) <= 180 && (dx !== 0 || dy !== 0));
  const runs: Run[] = [];
  const left = Math.max(-360, Math.floor(Math.min(a[0], b[0]) * 2)),
    right = Math.min(359, Math.floor(Math.max(a[0], b[0]) * 2));
  const bottom = Math.max(-180, Math.floor(Math.min(a[1], b[1]) * 2)),
    top = Math.min(179, Math.floor(Math.max(a[1], b[1]) * 2));
  for (let i = left; i <= right; i++)
    for (let j = bottom; j <= top; j++) {
      let lo = 0,
        hi = 1;
      function clip(start: number, delta: number) {
        if (!delta) {
          if (start < 0) hi = -1;
        } else if (delta > 0) lo = Math.max(lo, -start / delta);
        else hi = Math.min(hi, -start / delta);
      }
      // Preserve exact atlas vertices without quantizing political lines.
      function local(value: number, origin: number) {
        const n = Math.round(value * 1e6);
        return n / 1e6 === value
          ? n - origin * 500000
          : (value - origin / 2) * 1e6;
      }
      const x = local(a[0], i),
        y = local(a[1], j),
        u = local(b[0], i) - x,
        v = local(b[1], j) - y;
      clip(x, u);
      clip(500000 - x, -u);
      clip(y, v);
      clip(500000 - y, -v);
      if (hi <= lo) continue;
      const id = Math.floor((i + 360) / 20) + 36 * Math.floor((j + 180) / 20);
      tiles.add(id);
      const tile = atlas.overview[id],
        cell =
          typeof tile === "number"
            ? tile
            : tile[((j + 180) % 20) * 20 + ((i + 360) % 20)];
      if (typeof cell === "number") {
        if (cell) runs.push([lo, hi]);
        continue;
      }
      const [p, f] = cell,
        from = lo,
        to = hi;
      for (let k = 0; k < f.length; k += 3) {
        lo = from;
        hi = to;
        for (let l = 0; l < 3; l++) {
          const h = 2 * f[k + l],
            m = 2 * f[k + ((l + 1) % 3)],
            n = 2 * f[k + ((l + 2) % 3)];
          const ex = p[m] - p[h],
            ey = p[m + 1] - p[h + 1];
          const s = Math.sign(ex * (p[n + 1] - p[h + 1]) - ey * (p[n] - p[h]));
          if (!s) {
            hi = -1;
            break;
          }
          clip(
            s * (ex * (y - p[h + 1]) - ey * (x - p[h])),
            s * (ex * v - ey * u),
          );
        }
        if (hi > lo) runs.push([lo, hi]);
      }
    }
  const merged: Run[] = [];
  for (const r of runs.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);
    if (last && r[0] <= last[1] + 1e-12) last[1] = Math.max(last[1], r[1]);
    else merged.push(r);
  }
  return merged;
}

import { isLand } from "../../src/globe/shore-fit.ts";
import { format } from "prettier";
// Independently probe the mesh at each run's middle and just inside both ends.
export function checkRuns(
  atlas: CoastAtlas,
  a: number[],
  b: number[],
  runs: Run[],
) {
  function probe(lo: number, hi: number, dry: boolean) {
    assert(hi >= lo && hi <= 1);
    if (hi - lo < 1e-9) return;
    const inset = Math.min(1e-6, (hi - lo) / 4);
    for (const t of [lo + inset, (lo + hi) / 2, hi - inset]) {
      const x = a[0] + t * (b[0] - a[0]),
        y = a[1] + t * (b[1] - a[1]);
      if (isLand(atlas, x, y) !== dry) {
        // Points exactly on an edge can round to either side during lookup.
        const e = 1e-12;
        assert(
          [
            isLand(atlas, x + e, y),
            isLand(atlas, x - e, y),
            isLand(atlas, x, y + e),
            isLand(atlas, x, y - e),
          ].includes(dry),
          [x, y, lo, hi, t].join(),
        );
      }
    }
  }
  let start = 0;
  for (const [lo, hi] of runs) {
    probe(start, lo, false);
    probe(lo, hi, true);
    start = hi;
  }
  probe(start, 1, false);
}

if (import.meta.main) {
  const dir = "coverage/boundaries/",
    docs = "docs/review/boundaries/";
  const read = (p: string) => readFileSync(p, "utf8");
  const hash = () => createHash("sha256");
  const coast = hash(),
    input = hash(),
    out = hash(),
    queue = hash();
  function load(name: string) {
    const raw = read("public/data/base/" + name + ".json");
    coast.update(raw);
    return JSON.parse(raw);
  }
  const atlas: CoastAtlas = load("coast");
  for (const id of atlas.detail) atlas.overview[id] = load("coast/" + id);
  const batches = JSON.parse(read(docs + "batches.json")),
    expected = batches.groups[0];
  const inventory = read(dir + "inventory.jsonl");
  assert.equal(
    hash().update(inventory).digest("hex"),
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const ids = new Map<string, number[]>(),
    tiles = new Set<number>();
  let arcs = 0,
    refs = 0,
    parts = 0,
    views = 0,
    dry = 0,
    wet = 0,
    mixed = 0,
    bays = 0;
  const records = [];
  for (const [v, line] of inventory.trim().split("\n").entries()) {
    const raw = read(dir + "graphs/" + v + ".json"),
      batch = read(dir + "batches/" + v + ".json");
    input.update(raw);
    queue.update(batch);
    const { owners, periods } = JSON.parse(batch);
    if (!periods.some(([era]: number[]) => era === 0) || !owners.includes(0))
      continue;
    const state = JSON.parse(line);
    const g = JSON.parse(raw) as ReturnType<typeof graph>;
    views++;
    const runs = new Map<number, Run[]>();
    for (const [i, [a, b]] of g.arcs.entries()) {
      if (owners[i] !== 0) continue;
      arcs++;
      const land = landRuns(atlas, a, b, tiles);
      checkRuns(atlas, a, b, land);
      runs.set(i, land);
      if (!land.length) wet++;
      else if (land.length === 1 && land[0][0] === 0 && land[0][1] === 1) dry++;
      else {
        mixed++;
        if (land[0][0] === 0 && land.at(-1)![1] === 1) bays++;
      }
    }
    for (const [i, m] of g.paths.entries())
      for (const poly of m) {
        const keys = poly
          .flat()
          .map((r) => (r < 0 ? ~r : r))
          .filter((k) => runs.has(k));
        if (!keys.length) continue;
        parts++;
        refs += keys.length;
        const id = state.output[i][0],
          counts = ids.get(id) ?? [0, 0, 0];
        for (const k of keys) {
          const r = runs.get(k)!;
          counts[
            !r.length
              ? 1
              : r.length === 1 && r[0][0] === 0 && r[0][1] === 1
                ? 0
                : 2
          ]++;
        }
        ids.set(id, counts);
      }
    records.push(JSON.stringify({ view: v, land: [...runs] }) + "\n");
  }
  assert.equal(input.digest("hex"), batches.graph);
  assert.equal(queue.digest("hex"), batches.digest);
  assert.deepEqual(
    [arcs, refs, parts, views, ids.size],
    [
      expected.arcs,
      expected.refs,
      expected.parts,
      expected.views,
      expected.countries,
    ],
  );
  const result = {
    queue: batches.digest,
    coast: coast.digest("hex"),
    runs: out.update(records.join("")).digest("hex"),
    arcs,
    refs,
    parts,
    views,
    dry,
    wet,
    mixed,
    bays,
    tiles: [...tiles].sort((a, b) => a - b),
    byId: Object.fromEntries(ids),
  };
  writeFileSync(dir + "east-bce.jsonl", records.join(""));
  writeFileSync(
    docs + "east-bce.json",
    await format(JSON.stringify(result), { parser: "json" }),
  );
  console.log(result);
}
