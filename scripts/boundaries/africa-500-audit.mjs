import assert from "node:assert/strict";
import console from "node:console";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import { get, root, docs } from "./regional-views.ts";
const draft = get(docs + "africa-500-draft.json");
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(draft, get("data-src/byzantine-maltese-islands.json"));
for (const [zone, key, count] of [
  ["africa", 880, 69],
  ["europe", 3281, 69],
]) {
  const old = zone === "africa" ? "pre-africa-500/2-africa" : "2-europe";
  const doc = (name) => get(docs + name + ".json");
  const read = (name, file, digest) =>
    get(root + name + "/" + file + ".json", digest);
  const replay = zone === "africa" ? "2-africa" : "2-europe-replay";
  if (key) {
    const [a, b] = [old, replay].map((p) => doc(p));
    const { observations, ledger, ...same } = a;
    const { observations: next, ledger: updated, ...after } = b;
    assert.deepEqual(after, same);
    const { edges, windows } = read(replay, "catalog", b.catalog);
    const target = windows.findIndex(([id]) => Number(id) === key);
    assert(target >= 0);
    const prior = read(old, "states", ledger);
    const states = read(replay, "states", updated);
    let changes = 0,
      flags = 0;
    const totals = { empty: 0, full: 0, split: 0, overlap: 0 };
    for (const [i, { features, ...state }] of states.entries()) {
      await pace();
      const { features: original, ...before } = prior[i];
      assert.deepEqual(state, before);
      const j = state.observation;
      const o = observations[j],
        n = next[j];
      flags += n.exposures;
      for (const k in totals) totals[k] += n.counts[k];
      if (state.dates[0] < 536 || state.dates[0] > 869) {
        assert.deepEqual(o, n);
        assert.deepEqual(features, original);
        continue;
      }
      changes++;
      const added = features.filter(
        (f) => !original.some((t) => f.join() === t.join()),
      );
      assert.equal(added.length, 1);
      assert.equal(added[0][2], "Q12544");
      assert.deepEqual(
        features.filter((f) => f !== added[0]),
        original,
      );
      const u = read(old, j, o.digest),
        v = read(replay, j, n.digest);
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
      assert.deepEqual(r.ids, ["Q12544"]);
      assert.equal(r.unfilled, 0);
      assert.equal(r.duplicate, 0);
      assert(u.results[target].unfilled > 0);
      assert.equal(n.counts.overlap, 0);
    }
    assert.equal(changes, count);
    console.log(zone, changes, flags, totals);
  }
}
