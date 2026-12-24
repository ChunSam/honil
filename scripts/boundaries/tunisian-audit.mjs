import assert from "node:assert/strict";
import console from "node:console";
import { get, root, docs } from "./regional-views.ts";
const old = "pre-tunisian/";
const draft = get(docs + "tunisian-draft.json");
const keys = draft.rules.map((r) => r.index);
assert.deepEqual(keys, [878, 1787, 3280]);
for (const rule of draft.rules) {
  assert.equal(rule.reviewed, false);
  rule.reviewed = true;
}
assert.deepEqual(draft, get("data-src/tunisian-islands.json"));
for (const [zone, key, count] of [
  ["africa", 880, 54],
  ["central-north-asia", 0, 3],
  ["west-asia", 0, 54],
  ["europe", 0, 54],
]) {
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
    const targets = keys.map((key) =>
      windows.findIndex(([id]) => Number(id) === key),
    );
    assert(targets.every((i) => i >= 0));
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
      assert.equal(added.length, 3);
      for (const part of added) assert.equal(part[2], "Q2277");
      assert.deepEqual(
        features.filter((f) => !added.includes(f)),
        original,
      );
      const u = read(old, j, o.digest),
        v = read("", j, n.digest);
      const strip = (data, ids) =>
        data.changes
          .filter(([id]) => !keys.includes(edges[id][0]))
          .map(([e, hits]) => [
            e,
            hits.map(([l, r, x]) => [l, r, x.map((k) => ids[k])]),
          ]);
      assert.deepEqual(strip(u, original), strip(v, features));
      for (const k of ["results", "continuous"])
        assert.deepEqual(
          u[k].filter((x, i) =>
            k === "results"
              ? !targets.includes(i)
              : !keys.includes(edges[x[0]][0]),
          ),
          v[k].filter((x, i) =>
            k === "results"
              ? !targets.includes(i)
              : !keys.includes(edges[x[0]][0]),
          ),
        );
      for (const target of targets) {
        const r = v.results[target];
        assert.deepEqual(r.ids, ["Q2277"]);
        assert.equal(r.unfilled, 0);
        assert.equal(r.duplicate, 0);
        assert(u.results[target].unfilled > 0);
      }
      assert.equal(n.counts.overlap, 0);
    }
    assert.equal(changes, count);
    console.log(zone, changes, flags, totals);
  }

  const a = doc(old, "-islands"),
    b = doc("", "-islands");
  assert.deepEqual(b.conflicts, []);
  assert.equal(b.size, a.size + count * 3);
  const prior = read(old, "components", a.components),
    now = read("", "components", b.components);
  const index = new Map(prior.map((r) => [r.slice(0, 3).join(), r]));
  assert.deepEqual(b.transfers, a.transfers);
  let extra = 0;
  for (const r of now) {
    const id = r.slice(0, 3).join(),
      o = index.get(id);
    if (!o) {
      assert.equal(r[3], "Q2277");
      assert(r[0] < 160);
      assert(
        [496.052484, 48.763005, 110.639923].some(
          (x) => Math.abs(r[5] - x) < 0.00001,
        ),
      );
      extra++;
      continue;
    }
    index.delete(id);
    assert.deepEqual(r, o);
  }
  assert.equal(index.size, 0);

  assert.equal(extra, count * 3);
  const records = read("", "islands", b.records),
    prev = read(old, "islands", a.records);
  assert.equal(records.length, prev.length);
  let different = 0;
  for (const [i, r] of records.entries()) {
    if (keys.includes(r[1]) && r[0] < 160) {
      assert.equal(prev[i][2], "empty");
      assert.equal(r[2], "full-unverified");
      assert.deepEqual(r[3], ["Q2277"]);
      different++;
    } else assert.deepEqual(r, prev[i]);
  }
  assert.equal(different, key ? 162 : 0);
  console.log(zone, b.size, b.pairs, extra, different);
}
