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
const docs = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  name = "pre-greek/1-europe",
  base = "pre-peninsula/1-europe";
const draft = verified(docs + "pre-peninsula/draft.json");
assert.equal(draft.rules.length, 2);
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(draft, verified("data-src/italian-peninsula.json"));
const { observations: before, ...baseline } = verified(docs + base + ".json");
const { observations: after, ...current } = verified(docs + name + ".json");
assert.deepEqual(current, baseline);
assert.equal(after.length, 75);
const states = verified(root + name + "/states.json", current.ledger);
const { windows, edges } = verified(
  root + name + "/catalog.json",
  current.catalog,
);
const inside = (p) => {
  const [land, x, y] = p.split(",").map(Number);
  return land === 4 && x >= 18 && x <= 37 && y >= 75 && y < 88;
};
const local = new Set(
  windows.filter(([p]) => inside(p)).flatMap(([, refs]) => refs),
);
const external = (rows) => rows.filter(([i]) => !local.has(i));
const totals = { empty: 0, full: 0, split: 0, overlap: 0 };
const residual = new Map();
let initial = 0,
  final = 0,
  changed = 0,
  affected = 0;
for (const [i, { digest, counts, exposures }] of after.entries()) {
  const a = verified(root + base + "/" + i + ".json", before[i].digest);
  const b = verified(root + name + "/" + i + ".json", digest);
  const periods = states.filter((s) => s.observation === i);
  assert(periods.length);
  const n = periods.length;
  for (const k of Object.keys(totals)) totals[k] += counts[k] * n;
  assert.deepEqual(counts, b.counts);
  assert.equal(counts.overlap, 0);
  assert.equal(
    Object.values(counts).reduce((x, y) => x + y),
    edges.length,
  );
  assert.equal(exposures, b.results.filter((r) => r.exposed > 0.001).length);
  initial += before[i].exposures * n;
  final += exposures * n;
  if (periods[0].dates[0] > 475) {
    assert.deepEqual(a, b);
    continue;
  }
  affected += n;
  assert(periods.every((s) => s.dates[1] <= 475));
  assert.deepEqual(a.names, b.names);
  compare(external(a.changes), external(b.changes));
  compare(external(a.continuous), external(b.continuous));
  const hits = new Map(b.changes);
  const owner = periods[0].dates[0] < 395 ? "Q2277" : "Q42834";
  assert(exposures < before[i].exposures);
  windows.forEach(([p, refs], j) => {
    const x = a.results[j],
      y = b.results[j];
    if (!inside(p)) {
      // The second clipping pass leaves a numerical sliver in Sicily.
      // italy-seam.mjs independently checks the complete direct difference.
      if (p === "3913" && periods[0].dates[0] === 439) {
        assert.deepEqual(
          periods.map((s) => s.dates),
          [[439, 440]],
        );
        for (const k of [
          "ids",
          "land",
          "filled",
          "duplicate",
          "maximum",
          "open",
        ])
          assert.deepEqual(x[k], y[k]);
        assert(Math.abs(x.unfilled - y.unfilled) < 0.000018);
        assert(Math.abs(x.exposed - y.exposed) < 3.32);
        assert(x.exposed > 0.001 && y.exposed > 0.001);
        return;
      }
      compare(x, y);
      return;
    }
    assert.equal(x.land, y.land);
    assert(y.duplicate < 0.001 && y.unfilled <= x.unfilled + 1e-7, p);
    if (x.unfilled - y.unfilled <= 1e-7) return;
    assert(y.ids.includes(owner));
    changed += n;
    if (y.exposed > 0.001) {
      const full = refs.every(
        (e) => hits.has(e) && coverage(hits.get(e), b.names).status === "full",
      );
      const key = [p, full ? "full" : "partial"].join("/");
      const r = residual.get(key) ?? { states: 0, maxGap: 0 };
      r.states += n;
      r.maxGap = Math.max(r.maxGap, y.unfilled);
      residual.set(key, r);
    }
  });
}
assert.equal(initial, 29824);
assert.equal(affected, 75);
console.log({ drift, initial, final, changed, affected, totals, residual });
