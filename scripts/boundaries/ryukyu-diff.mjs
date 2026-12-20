import { strict as assert } from "node:assert";
import console from "node:console";
import { auditBudget } from "./budget.ts";
import { get, docs, root } from "./regional-views.ts";
const pace = auditBudget();
const draft = get(docs + "ryukyu-draft.json");
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(draft, get("data-src/ryukyu-islands.json"));
const outer = get(docs + "outer-1500-draft.json");
for (const r of outer.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(outer, get("data-src/outer-1500-islands.json"));
const old = "4-east-asia-replay",
  current = "4-east-asia-ryukyu";
function inputs(path) {
  const meta = get(docs + path + ".json");
  const read = (k, d) => get(root + path + "/" + k + ".json", d);
  const states = read("states", meta.ledger);
  return { meta, states, load: (i) => read(i, meta.observations[i].digest) };
}
const a = inputs(old),
  b = inputs(current);
for (const key of [
  "expected",
  "byId",
  "catalog",
  "research",
  "tiles",
  "states",
])
  assert.deepEqual(a.meta[key], b.meta[key]);
const { windows, edges } = get(
  root + current + "/catalog.json",
  b.meta.catalog,
);
let checks = 0,
  empty = 0,
  numeric = 0,
  maxDrift = 0,
  before = 0,
  after = 0;
function compare(x, y) {
  if (x === y) return;
  if (Array.isArray(x)) {
    assert.equal(x.length, y.length);
    x.forEach((p, i) => compare(p, y[i]));
    return;
  }
  if (x && typeof x === "object") {
    assert.deepEqual(Object.keys(x), Object.keys(y));
    for (const k in x) compare(x[k], y[k]);
    return;
  }
  assert(
    typeof x === "number" && typeof y === "number" && Math.abs(x - y) < 1e-8,
    [x, y].join(),
  );
  maxDrift = Math.max(maxDrift, Math.abs(x - y));
}
for (const [n, s] of a.states.entries()) {
  await pace();
  const { features: f, observation: i, ...left } = s;
  const { features: g, observation: j, ...right } = b.states[n];
  assert.deepEqual(left, right);
  const active = new Map(
    draft.rules
      .filter((r) => r.start <= s.dates[0] && r.end >= s.dates[1])
      .flatMap((r) => r.indices.map((k) => [k, r])),
  );
  for (const r of outer.rules)
    if (r.start <= s.dates[0] && r.end >= s.dates[1]) {
      assert(!active.has(r.index));
      active.set(r.index, r);
    }
  const A = a.load(i),
    B = b.load(j);
  before += a.meta.observations[i].exposures;
  after += b.meta.observations[j].exposures;
  assert.equal(
    a.meta.observations[i].counts.overlap,
    b.meta.observations[j].counts.overlap,
  );
  assert.deepEqual(
    A.names,
    f.map((r) => r[2]),
  );
  assert.deepEqual(
    B.names,
    g.map((r) => r[2]),
  );
  const outside = ([k]) => !active.has(edges[k][0]);
  const runs = (r) =>
    r.changes
      .filter(outside)
      .map(([e, h]) => [
        e,
        h.map(([l, u, ids]) => [l, u, ids.map((t) => r.names[t])]),
      ]);
  compare(runs(A), runs(B));
  compare(A.continuous.filter(outside), B.continuous.filter(outside));
  for (const [w, [key]] of windows.entries()) {
    const r = active.get(Number(key)),
      x = A.results[w],
      y = B.results[w];
    if (!r) {
      if (JSON.stringify(x) !== JSON.stringify(y)) {
        console.log("neighbor", s.v, key, x.ids, y.ids, x.unfilled, y.unfilled);
        numeric++;
        compare(x, y);
      }
      continue;
    }
    assert.deepEqual(x.ids, [
      r.index === 3379 && r.start === 1600 ? "Q205662" : r.owner,
    ]);
    assert.deepEqual(y.ids, [r.indices ? "Q28025" : r.owner]);
    assert(y.unfilled < 1e-6 && y.duplicate === 0);
    if (x.unfilled > 1e-6) empty++;
    checks++;
  }
}
console.log({ checks, empty, before, after, numeric, maxDrift });
assert.equal(checks, 313);
