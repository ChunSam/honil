import { strict as assert } from "node:assert";
import console from "node:console";
import { auditBudget } from "./budget.ts";
import { get, docs, root } from "./regional-views.ts";
const pace = auditBudget();
const draft = get(docs + "insular-draft.json");
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(draft, get("data-src/insular-japan-islands.json"));
const old = "pre-honshu/3-east-asia",
  current = "3-east-asia";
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
  const outside = ([k]) => !active.has(edges[k][0]);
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
    if (!r) {
      if (JSON.stringify(x) !== JSON.stringify(y)) {
        // An unchanged intersection with 5906 is proved by insular-neighbor.
        if (key === "5906" && x.exposed > y.exposed + 1) {
          assert.deepEqual(x.ids, ["Q193292"]);
          assert(
            y.exposed > 4.29 && x.exposed < 5.64 && y.screen.water < 1e-10,
          );
          assert(
            Math.abs(x.unfilled - y.unfilled) < 1e-6 &&
              Math.abs(x.coast - y.coast) < 0.425,
          );
          compare(x, {
            ...y,
            unfilled: x.unfilled,
            coast: x.coast,
            screen: x.screen,
            exposed: x.exposed,
          });
          continue;
        }
        numeric++;
        compare(x, y);
      }
      continue;
    }
    if (r.index === 16) {
      assert.deepEqual(y.ids, x.ids);
      assert(y.ids.includes(r.owner));
      assert(y.unfilled < x.unfilled && y.duplicate < 1e-6);
      checks++;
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
assert.equal(checks, 107);
assert.equal(empty, 0);
