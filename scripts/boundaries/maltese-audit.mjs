import assert from "node:assert/strict";
import console from "node:console";
import process from "node:process";
import { get, root, docs } from "./regional-views.ts";
const old = "pre-maltese/";
const eu = get(
  root + old + "1-europe/components.json",
  get(docs + old + "1-europe-islands.json").components,
);
const european = new Map(eu.map((r) => [r.slice(0, 3).join(), r]));
const draft = get(docs + old + "draft.json");
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = true;
}
assert.deepEqual(draft, get("data-src/maltese-islands.json"));
for (const [zone, key, count] of [
  ["africa", 880, 54],
  ["central-north-asia", 0, 3],
  ["west-asia", 0, 54],
  ["europe", 3281, 54],
]) {
  if (zone === "europe" && process.argv.includes("--partial")) continue;
  const name = "1-" + zone;
  const doc = (prefix, suffix = "") =>
    get(docs + prefix + name + suffix + ".json");
  const read = (prefix, file, digest) =>
    get(root + prefix + name + "/" + file + ".json", digest);
  if (key) {
    const [a, b] = [old, ""].map((p) => doc(p));
    const { observations, ledger, ...same } = a;
    const { observations: next, ledger: updated, ...after } = b;
    assert.deepEqual(after, same);
    const { edges, windows } = read("", "catalog", b.catalog);
    const target = windows.findIndex(([id]) => Number(id) === key);
    assert(target >= 0);
    const prior = read(old, "states", ledger);
    const states = read("", "states", updated);
    let changes = 0,
      flags = 0;
    const totals = { empty: 0, full: 0, split: 0, overlap: 0 };
    for (const [i, { features, ...state }] of states.entries()) {
      const { features: original, ...before } = prior[i];
      assert.deepEqual(state, before);
      const j = state.observation;
      const o = observations[j],
        n = next[j];
      flags += n.exposures;
      for (const k in totals) totals[k] += n.counts[k];
      if (state.dates[0] > 394) {
        assert.deepEqual(o, n);
        assert.deepEqual(features, original);
        continue;
      }
      changes++;
      const added = features.filter(
        (f) => !original.some((t) => f.join() === t.join()),
      );
      assert.equal(added.length, 1);
      assert.equal(added[0][2], "Q2277");
      assert.deepEqual(
        features.filter((f) => f !== added[0]),
        original,
      );
      const u = read(old, j, o.digest),
        v = read("", j, n.digest);
      const strip = (data, ids) =>
        data.changes
          .filter(([id]) => edges[id][0] !== key)
          .map(([e, hits]) => [
            e,
            hits.map(([l, r, x]) => [l, r, x.map((k) => ids[k])]),
          ]);
      assert.deepEqual(strip(u, original), strip(v, features));
      for (const k of ["results", "continuous"])
        assert.deepEqual(
          u[k].filter((x, i) =>
            k === "results" ? i !== target : edges[x[0]][0] !== key,
          ),
          v[k].filter((x, i) =>
            k === "results" ? i !== target : edges[x[0]][0] !== key,
          ),
        );
      const r = v.results[target];
      assert.deepEqual(r.ids, ["Q2277"]);
      assert.equal(r.unfilled, 0);
      assert.equal(r.duplicate, 0);
      assert(u.results[target].unfilled > 0);
      assert.equal(n.counts.overlap, 0);
    }
    assert.equal(changes, count);
    console.log(zone, changes, flags, totals);
  }
  if (zone === "africa") continue;
  const a = doc(old, "-islands"),
    b = doc("", "-islands");
  assert.deepEqual(b.conflicts, []);
  assert.equal(b.size, a.size + count);
  const prior = read(old, "components", a.components),
    now = read("", "components", b.components);
  const index = new Map(prior.map((r) => [r.slice(0, 3).join(), r]));
  let carried = 0;
  let edits = 0,
    extra = 0;
  for (const r of now) {
    const id = r.slice(0, 3).join(),
      o = index.get(id);
    if (!o) {
      assert.equal(r[3], "Q2277");
      assert(Math.abs(r[5] - 64.395215) < 0.001);
      extra++;
      continue;
    }
    index.delete(id);
    if (
      JSON.stringify(o) !== JSON.stringify(r) &&
      zone !== "europe" &&
      JSON.stringify(european.get(id)) === JSON.stringify(r)
    ) {
      carried++;
      continue;
    }
    if (o[5] !== r[5]) {
      assert.deepEqual(o, european.get(id));
      assert(
        r[4][0] > 14.3 && r[4][0] < 14.31 && r[4][1] > 35.77 && r[4][1] < 35.78,
      );
      assert.equal(r[3], "Q2277");
      assert(Math.abs(r[5] - o[5] - 0.001368) < 0.00001);
      edits++;
      o[5] = r[5];
    }
    assert.deepEqual(r, o);
  }
  assert.equal(index.size, 0);
  assert.equal(edits, count);
  assert.equal(extra, count);
  const records = read("", "islands", b.records),
    prev = read(old, "islands", a.records);
  assert.equal(records.length, prev.length);
  let different = 0;
  for (const [i, r] of records.entries()) {
    if (r[1] === 3281 && r[0] < 160) {
      assert.equal(prev[i][2], "empty");
      assert.equal(r[2], "full-unverified");
      assert.deepEqual(r[3], ["Q2277"]);
      different++;
    } else assert.deepEqual(r, prev[i]);
  }
  assert.equal(different, key ? 54 : 0);
  console.log(zone, b.size, b.pairs, edits, extra, different, carried);
}
