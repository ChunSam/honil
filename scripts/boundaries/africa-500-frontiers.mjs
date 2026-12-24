import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const uses = JSON.parse(
  readFileSync("coverage/boundaries/2-africa/frontiers.json"),
);
const states = new Map(
  JSON.parse(readFileSync("coverage/boundaries/2-africa/states.json")).map(
    (r) => [r.v, r.rows],
  ),
);
const shared = new Map();
const longest = (rows) => rows.reduce((a, b) => (a.metres > b.metres ? a : b));
assert.equal(uses.length, 41808);
for (const r of uses) {
  if (r.status === "precision-hold")
    for (const f of ["maximum", "residual", "tolerance"])
      assert.equal(r[f], null);
  if (r.sides.length !== 2) continue;
  const key = [r.v, r.k].join("/");
  const list = shared.get(key) ?? [];
  list.push(r);
  shared.set(key, list);
}
assert.equal(shared.size, 2218);
for (const pair of shared.values()) {
  assert.equal(pair.length, 2);
  const [a, b] = pair;
  assert.notEqual(a.id, b.id);
  // The ledger stores canonical endpoints. Ring orientation is in the signed refs.
  const refs = states.get(a.v);
  assert.equal(refs[a.i][4], ~refs[b.i][4]);
  assert.deepEqual(a.a, b.a);
  assert.deepEqual(a.b, b.b);
  assert.deepEqual(a.dates, b.dates);
}
assert.equal(longest(uses).id, "Q940123");
assert.equal(longest([...shared.values()].flat()).metres.toFixed(0), "138173");
