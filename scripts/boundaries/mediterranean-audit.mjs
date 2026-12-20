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
const base = "pre-west-ce/1-west-asia";
const scope = new Map([
  [3911, 59],
  [3912, 110],
  [43, 124],
  [884, 38],
  [892, 28],
  [3694, 88],
  [3697, 42],
]);
const name = "1-west-asia";
const root = "coverage/boundaries/";
const summary = (dir) => verified("docs/review/boundaries/" + dir + ".json");
const { observations: before, ...baseline } = summary(base);
const { observations: after, ...final } = summary(name);
assert.deepEqual(final, baseline);
assert.equal(final.states, 82);
assert.equal(before.length, 70);
assert.equal(after.length, 70);
const { edges, windows } = verified(
  root + name + "/catalog.json",
  final.catalog,
);
const states = verified(root + name + "/states.json", final.ledger);
const target = (p) => scope.has(Number(p));
const other = (rows) => rows.filter(([i]) => !target(edges[i][0]));
const rounded = new Set();
const totals = { empty: 0, full: 0, split: 0, overlap: 0 };
let initial = 0,
  residual = 0;
const reports = after.map(({ digest, counts, exposures }, i) => {
  const a = verified(root + base + "/" + i + ".json", before[i].digest);
  const b = verified(root + name + "/" + i + ".json", digest);
  assert.deepEqual(a.names, b.names);
  assert.deepEqual(other(a.changes), other(b.changes));
  assert.deepEqual(other(a.continuous), other(b.continuous));
  assert.deepEqual(counts, b.counts);
  assert.equal(b.results.length, windows.length);
  assert.equal(exposures, b.results.filter((r) => r.exposed > 0.001).length);
  assert.equal(exposures, before[i].exposures - scope.size);
  const hits = new Map(b.changes);
  windows.forEach(([p, refs], j) => {
    const prior = a.results[j],
      current = b.results[j];
    if (!target(p)) {
      if (current.filled !== prior.filled) {
        assert.equal(current.filled, current.land);
        assert.equal(prior.unfilled, 0);
        assert(Math.abs(prior.filled - current.filled) < 1e-9);
        rounded.add(p);
      }
      assert.deepEqual(current, { ...prior, filled: current.filled });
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
    if (target(p))
      assert.deepEqual(reports[i].results[j].ids, [
        start < 395 ? "Q2277" : "Q12544",
      ]);
  });
}
assert.deepEqual([initial, residual], [20782, 20208]);
console.log({ totals, initial, residual, rounded: [...rounded] });

// Validate the B08 promotion separately from the two B06 islands.
const reference = "docs/review/boundaries/pre-aegean/";
const draft = verified(reference + "draft.json");
const release = verified("data-src/aegean-islands.json");
assert.equal(draft.rules.length, 10);
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(release, draft);
const census = verified("docs/review/boundaries/" + name + "-islands.json");
const oldCensus = verified(reference + name + "-islands.json");
const prior = verified(
  root + "pre-aegean/" + name + "/islands.json",
  oldCensus.records,
);
const published = verified(root + name + "/islands.json", census.records);
assert.equal(prior.length, 28946);
assert.equal(published.length, prior.length);
const seen = new Set();
for (const [i, row] of published.entries()) {
  const [v, p, status, ids, filled, land] = row;
  const [a, b, code, owners, area, size] = prior[i];
  const rule = release.rules.find(
    (r) => r.index === p && ids.includes(r.owner),
  );
  if (!rule) {
    assert.deepEqual(row, prior[i]);
    continue;
  }
  assert.deepEqual([v, p, ids, land], [a, b, owners, size]);
  assert.equal(code, "partial");
  assert(area < land);
  assert.equal(status, "full-unverified");
  assert.equal(filled, land);
  seen.add(v + "/" + p);
}
assert.equal(seen.size, 410);
console.log("Aegean promotions", seen.size);
