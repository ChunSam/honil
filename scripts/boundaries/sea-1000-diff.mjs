import { strict as assert } from "node:assert";
import console from "node:console";
import { auditBudget } from "./budget.ts";
import { get, docs, root } from "./regional-views.ts";
const pace = auditBudget();
const draft = get(docs + "sea-1000-draft.json");
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(draft, get("data-src/maritime-islands.json"));
const old = "pre-sea-1000/3-southeast-asia",
  current = "3-southeast-asia";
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
      .map((r) => [r.index, r]),
  );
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
  const keys = new Set(f.map((r) => r.join()));
  assert.deepEqual(
    g.filter((r) => keys.has(r.join())),
    f,
  );
  const extra = g
    .filter((r) => !keys.has(r.join()))
    .map((r) => r[2])
    .sort();
  assert.deepEqual(
    extra,
    [...active.values()]
      .filter((r) => Object.values(r.parts).includes(-1))
      .map((r) => r.owner)
      .sort(),
  );
  const spill = active.get(6797)?.owner === "Q12491027";
  const outside = ([k]) =>
    !active.has(edges[k][0]) && !(spill && edges[k][0] === 5);
  const runs = (r, features) =>
    r.changes
      .filter(outside)
      .map(([e, h]) => [
        e,
        h.map(([l, u, ids]) => [l, u, ids.map((t) => features[t])]),
      ]);
  compare(runs(A, f), runs(B, g));
  compare(A.continuous.filter(outside), B.continuous.filter(outside));
  for (const [w, [key]] of windows.entries()) {
    const r = active.get(Number(key)),
      x = A.results[w],
      y = B.results[w];
    if (key === "5" && spill) {
      assert(x.ids.includes("Q12491027"));
      assert.deepEqual(
        y.ids,
        x.ids.filter((q) => q !== "Q12491027"),
      );
      assert(
        Math.abs(
          x.filled -
            y.filled -
            (s.v <= 294 ? 241.16757946672442 : 216.93460505729308),
        ) < 1e-6,
      );
      assert(y.duplicate === 0);
      continue;
    }
    if (!r) {
      if (JSON.stringify(x) !== JSON.stringify(y)) {
        numeric++;
        compare(x, y);
      }
      continue;
    }
    assert.deepEqual(y.ids, [r.owner]);
    assert(
      y.unfilled < 1e-6 && y.duplicate === 0 && x.unfilled > 0,
      [s.v, key, x.unfilled, y.unfilled, y.duplicate].join(),
    );
    if (Object.values(r.parts).includes(-1)) {
      assert.deepEqual(x.ids, []);
      assert.equal(x.filled, 0);
      empty++;
    } else assert.deepEqual(x.ids, [r.owner]);
    checks++;
  }
}
console.log({ checks, empty, before, after, numeric, maxDrift });
assert.equal(checks, 126);
assert.equal(empty, 0);
