import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import console from "node:console";
import { coverage } from "./reverse.ts";
const docs = "docs/review/boundaries/",
  root = "coverage/boundaries/";
const prior = "pre-greek/1-europe",
  now = "1-europe";
function read(path, digest) {
  const raw = readFileSync(path + ".json");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest, path);
  return JSON.parse(raw);
}
const draft = read(docs + "pre-greek/draft");
assert.equal(draft.rules.length, 18);
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = true;
}
assert.deepEqual(draft, read("data-src/greek-islands"));
const cuts = read(docs + "europe-ce-burgundy-draft");
const cut = cuts.find((r) => r.id === "burgundy-sapaudia-443");
assert.equal(cut.reviewed, false);
cut.reviewed = true;
assert.deepEqual(cuts, read("data-src/display-cuts"));
const masks = new Set(draft.rules.map((r) => r.index));
assert.equal(masks.size, 9);
const { observations: before, ...old } = read(docs + prior);
const { observations: after, ...current } = read(docs + now);
assert.deepEqual(old, current);
assert.equal(current.states, 82);
assert.equal(before.length, 75);
assert.equal(after.length, 75);
const { windows, edges } = read(root + now + "/catalog", current.catalog);
const states = read(root + now + "/states", current.ledger);
const unrelated = (rows) => rows.filter(([i]) => !masks.has(edges[i][0]));
const totals = { empty: 0, full: 0, split: 0, overlap: 0 };
let initial = 0,
  remaining = 0;
for (const [i, obs] of after.entries()) {
  const a = read(root + prior + "/" + i, before[i].digest);
  const b = read(root + now + "/" + i, obs.digest);
  assert.deepEqual(a.names, b.names);
  for (const key of ["changes", "continuous"])
    assert.deepEqual(unrelated(a[key]), unrelated(b[key]));
  const views = states.filter((s) => s.observation === i);
  assert(views.length);
  initial += views.length * before[i].exposures;
  remaining += views.length * obs.exposures;
  assert.equal(
    obs.exposures,
    b.results.filter((r) => r.exposed > 0.001).length,
  );
  assert.equal(obs.exposures, before[i].exposures - 9);
  assert.deepEqual(obs.counts, b.counts);
  for (const key of Object.keys(totals))
    totals[key] += views.length * b.counts[key];
  const hits = new Map(b.changes);
  for (const [j, [key, refs]] of windows.entries()) {
    const x = a.results[j],
      y = b.results[j];
    if (!masks.has(+key)) {
      assert.deepEqual(x, y, key);
      continue;
    }
    assert(x.unfilled > 0);
    assert.deepEqual(
      [y.land, y.filled, y.exposed, y.unfilled, y.duplicate],
      [x.land, x.land, 0, 0, 0],
    );
    for (const { dates } of views)
      assert.deepEqual(y.ids, [dates[0] < 395 ? "Q2277" : "Q12544"]);
    for (const edge of refs) {
      const intervals = hits.get(edge);
      assert.equal(coverage(intervals, b.names).status, "full");
      for (const [, , owners] of intervals)
        assert.deepEqual(
          owners.map((k) => b.names[k]),
          y.ids,
        );
    }
  }
}
assert.equal(totals.overlap, 0);
assert.deepEqual([initial, remaining], [26131, 25393]);
const baseline = read(docs + prior + "-islands"),
  release = read(docs + now + "-islands");
assert.deepEqual(release.conflicts, []);
assert.deepEqual(release.transfers, []);
assert.deepEqual(release.suppressed, baseline.suppressed);
assert.deepEqual(release.switches, baseline.switches);
const oldRecords = read(root + prior + "/islands", baseline.records);
const records = read(root + now + "/islands", release.records);
assert.equal(records.length, 89954);
assert.equal(oldRecords.length, records.length);
let promoted = 0;
for (const [i, row] of records.entries()) {
  const [v, p, status, owners, filled, size] = row;
  const prev = oldRecords[i];
  if (!masks.has(p)) {
    assert.deepEqual(row, prev);
    continue;
  }
  assert.deepEqual(prev.slice(0, 4), [v, p, "partial", owners]);
  assert.equal(prev[5], size);
  assert.equal(status, "full-unverified");
  assert.equal(filled, size);
  promoted++;
}
assert.equal(promoted, 738);
const ref = read(docs + "burgundy-preview-1-europe-islands");
const preview = read(
  root + prior + "/burgundy-preview-components",
  ref.components,
);
const components = read(root + now + "/components", release.components);
assert.equal(components.length, 4048);
assert.equal(preview.length, components.length);
const inventory = readFileSync(root + "inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
let changedParts = 0;
for (const [i, row] of components.entries()) {
  const [v, feature, part, owner] = row;
  const state = states.find((s) => s.v === v);
  const updated = draft.rules.some(
    (r) =>
      r.owner === owner &&
      r.start <= state.dates[0] &&
      r.end >= state.dates[1] &&
      r.parts[inventory[v].output[feature][2][0]] === part,
  );
  if (!updated) assert.deepEqual(row, preview[i]);
  else {
    assert.deepEqual(row.slice(0, 4), preview[i].slice(0, 4));
    assert.equal(row[6], preview[i][6]);
    assert(row[5] > preview[i][5]);
    changedParts++;
  }
}
assert.equal(changedParts, 738);
console.log({
  totals,
  initial,
  remaining,
  promoted,
  conflicts: release.conflicts.length,
});
