import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import type { graph } from "./graph.ts";
export const zones = [
  "east-asia",
  "southeast-asia",
  "south-asia",
  "central-north-asia",
  "west-asia",
  "europe",
  "africa",
  "north-america-caribbean",
  "south-america",
  "oceania-pacific",
  "polar-remote",
];
const eras = [
  [-3000, -1],
  [1, 499],
  [500, 999],
  [1000, 1499],
  [1500, 1799],
  [1800, 1913],
  [1914, 1945],
  [1946, 2024],
];
export function eraSlices(from: number, to: number) {
  return eras.flatMap(([lo, hi], i) =>
    from <= hi && to >= lo ? [[i, Math.max(from, lo), Math.min(to, hi)]] : [],
  );
}
// Geographical queues, not sovereignty masks. Keep a single owner for each
// canonical segment, including when two countries use it in reverse.
export function region(a: number[], b: number[]) {
  let x = (a[0] + b[0]) / 2;
  if (Math.abs(a[0] - b[0]) > 180) x += x < 0 ? 180 : -180;
  const y = (a[1] + b[1]) / 2;
  if (y >= 70 || y < -56) return 10;
  if (x < -30) {
    if (x < -115 && y < 25) return 9;
    if (x < -100 && y < 0) return 9;
    if (y < 8 || (x > -77 && y < 12 && x < -60)) return 8;
    return 7;
  }
  if (x >= 100 && x <= 149 && y >= 21 && y < 54) return 0;
  if (x >= 92 && x < 141 && y >= -11 && y < 24) return 1;
  if (x >= 60 && x < 100 && y >= 3 && y < 36) return 2;
  if ((x >= 100 && y < 35) || (x >= 145 && y < 45)) return 9;
  if (x >= 60 || (x >= 45 && y >= 40)) return 3;
  if ((x >= 34 && y >= 12 && y < 43) || (x >= 26 && y >= 35 && y < 42))
    return 4;
  if (y >= 36 || (x < -10 && y >= 35)) return 5;
  if (x >= -26 && x < 60 && y >= -37) return 6;
  return 10;
}
type Graph = ReturnType<typeof graph>;
export function assign(g: Graph) {
  const owners = g.arcs.map(([a, b]) => region(a, b)),
    refs = zones.map(() => 0);
  const seen = new Uint8Array(owners.length);
  for (const multi of g.paths)
    for (const poly of multi)
      for (const ring of poly)
        for (const ref of ring) {
          const id = ref < 0 ? ~ref : ref;
          assert(Number.isInteger(id) && id >= 0 && id < owners.length);
          seen[id] = 1;
          refs[owners[id]]++;
        }
  assert(seen.every(Boolean));
  return { owners, refs };
}
if (import.meta.main) {
  const dir = "coverage/boundaries/",
    dest = dir + "batches/",
    docs = "docs/review/boundaries/";
  mkdirSync(dest, { recursive: true });
  const read = (p: string) => readFileSync(p, "utf8");
  const source = JSON.parse(read(docs + "graphs.json"));
  const manifest = read(dir + "inventory.jsonl");
  assert.equal(
    createHash("sha256").update(manifest).digest("hex"),
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const inv = manifest
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const h = createHash("sha256"),
    out = createHash("sha256");
  let edges = 0,
    arcs = 0,
    parts = 0;
  const groups = eras.flatMap(([start, end], era) =>
    zones.map((zone) => ({
      era,
      zone,
      start,
      end,
      arcs: 0,
      refs: 0,
      parts: 0,
      ids: new Set<string>(),
      views: new Set<number>(),
    })),
  );
  for (const [v, state] of inv.entries()) {
    const raw = read(dir + "graphs/" + v + ".json");
    h.update(raw);
    const g = JSON.parse(raw) as Graph;
    const { owners, refs } = assign(g);
    const periods = eraSlices(state.start, state.end);
    const counts = zones.map(() => 0);
    for (const z of owners) counts[z]++;
    const entry = JSON.stringify({ view: v, periods, owners });
    out.update(entry);
    writeFileSync(dest + v + ".json", entry);
    arcs += owners.length;
    edges += refs.reduce((a, b) => a + b, 0);
    assert.equal(g.paths.length, state.output.length);
    for (const [i, polys] of g.paths.entries()) {
      const [id, , , expected] = state.output[i];
      assert.equal(polys.length, expected.length);
      for (const [j, poly] of polys.entries()) {
        parts++;
        assert.deepEqual(
          poly.map((r) => r.length),
          expected[j],
        );
        const used = new Set<number>();
        for (const ring of poly)
          for (const ref of ring) used.add(owners[ref < 0 ? ~ref : ref]);
        for (const [era] of periods)
          for (const z of used) {
            const batch = groups[era * zones.length + z];
            batch.ids.add(id);
            batch.views.add(v);
            batch.parts++;
          }
      }
    }
    for (const [era] of periods)
      for (const [z, n] of counts.entries()) {
        const batch = groups[era * zones.length + z];
        batch.arcs += n;
        batch.refs += refs[z];
      }
  }
  assert.equal(h.digest("hex"), source.hash);
  assert.equal(edges, source.edges);
  assert.equal(arcs, source.arcs);
  assert.equal(parts, JSON.parse(read(docs + "inventory.json")).parts);
  const result = {
    graph: source.hash,
    digest: out.digest("hex"),
    parts,
    arcs,
    edges,
    groups: groups.map(({ ids, views, ...batch }) => ({
      ...batch,
      countries: ids.size,
      views: views.size,
    })),
  };
  writeFileSync(docs + "batches.json", JSON.stringify(result, null, 2) + "\n");
  console.log(result.digest, parts, arcs, edges, result.groups[0]);
}
