import { auditBudget } from "./budget.ts";
import { batchArgs } from "./batch-args.ts";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { inspect, verifyPair } from "./frontiers.ts";
import type { graph } from "./graph.ts";
import { owned } from "./regional.ts";
type G = ReturnType<typeof graph>;
const key = (i: number) => (i < 0 ? ~i : i);
function oriented(arcs: G["arcs"], ref: number): G["arcs"][number] {
  const [a, b] = arcs[key(ref)];
  return ref < 0 ? [b, a] : [a, b];
}
export function inspectRing(arcs: G["arcs"], refs: number[]) {
  const ring = refs.map((r) => oriented(arcs, r));
  for (const [i, [, b]] of ring.entries())
    assert.deepEqual(b, ring[(i + 1) % ring.length][0]);
  return inspect([ring[0][0], ...ring.map((r) => r[1])]);
}
const dir = "coverage/boundaries/",
  docs = "docs/review/boundaries/";
const read = (f: string) => readFileSync(f, "utf8"),
  hash = (s: string) => createHash("sha256").update(s).digest("hex");
export function ownersByArc(signed: number[], reasons: string[]) {
  const map = new Map<number, string[]>();
  signed.forEach((r, i) => {
    const k = key(r);
    map.set(k, [...(map.get(k) ?? []), reasons[i]]);
  });
  return map;
}
export function storesSides(batch: string) {
  return batch !== "0-southeast-asia";
}
if (import.meta.main) {
  const { name, zone } = batchArgs(process.argv),
    folder = dir + name + "/";
  const includeSides = storesSides(name);
  const previous = JSON.parse(read(docs + name + ".json"));
  const input = read(folder + "states.json");
  assert.equal(hash(input), previous.ledger);
  const inventory = read(dir + "inventory.jsonl");
  assert.equal(
    hash(inventory),
    JSON.parse(read(docs + "inventory.json")).inventory,
  );
  const inv = inventory
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l));
  const ledger = [],
    junctions = [],
    straights = [];
  let pairs = 0,
    steps = 0,
    holds = 0,
    metres = 0;
  const pace = auditBudget();
  for (const { v, dates, rows, holds: reasons, runs } of JSON.parse(input)) {
    await pace();
    const g: G = JSON.parse(read(dir + "graphs/" + v + ".json"));
    const owners = JSON.parse(read(dir + "batches/" + v + ".json")).owners;
    const refs = owned(g.paths, owners, zone);
    assert.deepEqual(refs, rows);
    if (!refs.length) continue;
    const sides = ownersByArc(
      refs.map((r) => r[4]),
      reasons.map((r: string[]) => r[2]),
    );
    const nodes = new Map<string, Set<string>>();
    const uses = new Map<number, number[]>();
    const cache = new Map<string, ReturnType<typeof inspect>>();
    for (const [i, [out, part, ring, edge, signed]] of refs.entries()) {
      const k = key(signed);
      const { a, b, spans } = runs.find((r: { i: number }) => r.i === k);
      assert.deepEqual(g.arcs[k], [a, b]);
      const [id, source, reason] = reasons[i];
      const row = inv[v].output[out];
      assert.equal(id, row[0]);
      assert.deepEqual(source, row[2]);
      for (const p of [a, b]) nodes.set(p.join(), new Set());
      const list = uses.get(k) ?? [];
      list.push(signed);
      uses.set(k, list);
      const name = [out, part, ring].join();
      if (!cache.has(name))
        cache.set(name, inspectRing(g.arcs, g.paths[out][part][ring]));
      const diag = cache.get(name)![edge];
      if (diag.long) straights.push([v, i, k, id, a, b, diag.metres]);
      if (diag.step) steps++;
      metres += diag.metres;
      if (spans.length) holds++;
      ledger.push({
        v,
        dates,
        i,
        id,
        source,
        reason,
        k,
        a,
        b,
        ...diag,
        ...(includeSides ? { sides: sides.get(k) } : {}),
        status: spans.length ? "precision-hold" : "offshore",
        tolerance: null,
        residual: null,
        maximum: null,
      });
    }
    for (const list of uses.values())
      if (list.length > 1) {
        verifyPair(list.map((r) => oriented(g.arcs, r)));
        pairs++;
      }
    for (const [i, m] of g.paths.entries())
      for (const ref of m.flat(2))
        for (const p of g.arcs[key(ref)])
          nodes.get(p.join())?.add(inv[v].output[i][0]);
    for (const [node, ids] of nodes)
      if (ids.size >= 3) junctions.push([v, node, [...ids]]);
  }
  assert.equal(ledger.length, previous.expected.refs);
  const data = JSON.stringify(ledger);
  writeFileSync(folder + "frontiers.json", data);
  const result = {
    ledger: hash(data),
    input: hash(input),
    count: ledger.length,
    metres,
    holds,
    pairs,
    steps,
    junctions,
    straights,
  };
  writeFileSync(
    docs + name + "-frontiers.json",
    await format(JSON.stringify(result), { parser: "json" }),
  );
  console.log(
    ledger.length,
    metres,
    holds,
    pairs,
    steps,
    junctions.length,
    straights.length,
  );
}
