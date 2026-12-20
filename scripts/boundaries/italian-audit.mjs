import console from "node:console";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { coverage } from "./reverse.ts";

function verified(path, expected) {
  const raw = readFileSync(path);
  if (expected)
    assert.equal(
      createHash("sha256").update(raw).digest("hex"),
      expected,
      path,
    );
  return JSON.parse(raw);
}
const base = "pre-europe-ce/1-europe";
const scope = new Map([
  [910, 66],
  [3698, 153],
  [3699, 66],
  [3913, 356],
  [3914, 580],
  [3915, 400],
]);
const name = "pre-peninsula/1-europe";
const root = "coverage/boundaries/";
const summary = (dir) => verified("docs/review/boundaries/" + dir + ".json");
const { observations: before, ...baseline } = summary(base);
const { observations: after, ...final } = summary(name);
assert.deepEqual(final, baseline);
assert.equal(final.states, 82);
assert.equal(before.length, 75);
assert.equal(after.length, 75);
const { edges, windows } = verified(
  root + name + "/catalog.json",
  final.catalog,
);
const states = verified(root + name + "/states.json", final.ledger);
const target = (p) => scope.has(Number(p));
const other = (rows) => rows.filter(([i]) => !target(edges[i][0]));
let drift = 0;
function compare(a, b) {
  if (a === b) return;
  if (typeof a === "number" && typeof b === "number") {
    drift = Math.max(drift, Math.abs(a - b));
    assert(Math.abs(a - b) < 1e-9, a + " != " + b);
    return;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    assert.deepEqual(Object.keys(a), Object.keys(b));
    for (const k of Object.keys(a)) compare(a[k], b[k]);
  } else assert.deepEqual(a, b);
}
const periods = new Map(states.map((s) => [s.observation, s.dates[0]]));
const totals = { empty: 0, full: 0, split: 0, overlap: 0 };
let initial = 0,
  residual = 0;
const reports = after.map(({ digest, counts, exposures }, i) => {
  const a = verified(root + base + "/" + i + ".json", before[i].digest);
  const b = verified(root + name + "/" + i + ".json", digest);
  if (periods.get(i) >= 439) {
    assert.deepEqual(a, b);
    return b;
  }
  assert.deepEqual(a.names, b.names);
  compare(other(a.changes), other(b.changes));
  compare(other(a.continuous), other(b.continuous));
  assert.deepEqual(counts, b.counts);
  assert.equal(b.results.length, windows.length);
  assert.equal(exposures, b.results.filter((r) => r.exposed > 0.001).length);
  assert.equal(exposures, before[i].exposures - scope.size);
  const hits = new Map(b.changes);
  windows.forEach(([p, refs], j) => {
    const prior = a.results[j],
      current = b.results[j];
    if (!target(p)) {
      compare(current, prior);
      return;
    }
    assert.equal(refs.length, scope.get(Number(p)));
    assert(prior.unfilled > 0);
    assert.equal(current.land, prior.land);
    assert.equal(current.filled, current.land);
    assert.deepEqual(
      [current.unfilled, current.exposed, current.duplicate],
      [0, 0, 0],
    );
    for (const edge of refs) {
      assert.equal(coverage(hits.get(edge), b.names).status, "full");
      assert.deepEqual(
        [
          ...new Set(
            hits
              .get(edge)
              .flatMap(([, , owners]) => owners.map((k) => b.names[k])),
          ),
        ],
        current.ids,
      );
    }
  });
  return b;
});
for (const {
  dates: [start, end],
  observation: i,
} of states) {
  assert(end < 395 || start >= 395);
  for (const key of Object.keys(totals)) totals[key] += after[i].counts[key];
  initial += before[i].exposures;
  residual += after[i].exposures;
  windows.forEach(([p], j) => {
    if (start < 439 && target(p))
      assert.deepEqual(reports[i].results[j].ids, [
        start < 395 ? "Q2277" : "Q42834",
      ]);
  });
}
assert.equal(initial - residual, 384);
console.log({ totals, initial, residual, drift });
const draft = verified("docs/review/boundaries/pre-europe-ce/draft.json");
assert.equal(draft.rules.length, 12);
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = true;
}
assert.deepEqual(draft, verified("data-src/italian-balearic-islands.json"));
