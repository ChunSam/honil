import assert from "node:assert/strict";
import { docs, root, get } from "./regional-views.ts";
import console from "node:console";
const read = (s) => {
  const prefix = "4-east-asia-" + s;
  const meta = get(docs + prefix + "-islands.json");
  const load = (key, digest) =>
    get(root + prefix + "/" + key + ".json", digest);
  return {
    meta,
    parts: load("components", meta.components),
    islands: load("islands", meta.records),
  };
};
const a = read("replay"),
  b = read("ryukyu");
for (const k of [
  "smallest",
  "conflicts",
  "transfers",
  "switches",
  "suppressed",
])
  assert.deepEqual(a.meta[k], b.meta[k]);
assert.equal(b.parts.length, a.parts.length + 2);
const changes = new Map();
for (const [i, [v, k, status, owners, filled]] of b.islands.entries()) {
  const [w, p, prior, ids, x] = a.islands[i];
  assert(v === w && p === k);
  if (
    status === prior &&
    ids.join() === owners.join() &&
    Math.abs(filled - x) < 1e-8
  )
    continue;
  assert.equal(status, "full-unverified");
  assert.equal(owners.length, 1);
  assert.equal(ids.length, 1);
  assert(filled >= x - 1e-8);
  if (ids[0] !== owners[0])
    assert(
      owners[0] === "Q28025" && (ids[0] === "Q4401247" || ids[0] === "Q205662"),
    );
  const key = ids[0] + "->" + owners[0];
  changes.set(key, (changes.get(key) ?? 0) + 1);
}
console.log(
  b.meta.size,
  b.meta.pairs,
  b.meta.status,
  b.meta.suppressed.length,
  b.meta.touched.length,
  changes,
);
