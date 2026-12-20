import assert from "node:assert/strict";
import console from "node:console";
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import { get, root, docs } from "./regional-views.ts";
const draft = get(docs + "djerba-500-draft.json");
for (const r of draft.rules) {
  assert.equal(r.reviewed, false);
  r.reviewed = true;
}
assert.deepEqual(draft, get("data-src/byzantine-djerba-islands.json"));
for (const [zone, key, count] of [["africa", 878, 14]]) {
  const old = "2-africa";
  const doc = (name) => get(docs + name + ".json");
  const read = (name, file, digest) =>
    get(root + name + "/" + file + ".json", digest);
  const replay = "2-africa-replay";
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
      if (state.dates[0] < 602 || state.dates[0] > 646) {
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
const load = (name) => {
  const info = get(docs + name + "-islands.json");
  const dir = root + name + "/";
  return {
    info,
    parts: get(dir + "components.json", info.components),
    records: get(dir + "islands.json", info.records),
  };
};
const west = load("2-west-asia"),
  updatedWest = load("2-west-asia-replay");
assert.deepEqual(west.records, updatedWest.records);
assert.deepEqual(updatedWest.info.conflicts, []);
assert.deepEqual(updatedWest.info.transfers, []);
const byzantine = (a) =>
  a.filter((r) => r[3] === "Q12544" && r[0] >= 195 && r[0] <= 263);
for (const zone of ["africa", "europe"]) {
  const name = "2-" + zone;
  const a = load(name),
    b = load(name + "-replay");
  const old = new Map(a.parts.map((r) => [r.slice(0, 3).join(), r]));
  const added = { gozo: 0, djerba: 0, malta: 0 };
  for (const r of b.parts) {
    await pace();
    const key = r.slice(0, 3).join(),
      before = old.get(key);
    old.delete(key);
    if (before && JSON.stringify(before) === JSON.stringify(r)) continue;
    assert.equal(r[3], "Q12544");
    assert(r[0] >= 195 && r[0] <= 263);
    if (before) {
      assert.equal(zone, "europe");
      assert(Math.abs(r[5] - before[5] - 0.00136585588346) < 1e-7);
      assert.deepEqual(r[4], before[4]);
      added.malta++;
    } else if (Math.abs(r[5] - 64.39521513558428) < 1e-7) {
      assert.equal(zone, "europe");
      added.gozo++;
    } else {
      assert(r[0] >= 205 && r[0] <= 218);
      assert(Math.abs(r[5] - 496.05248404579555) < 1e-7);
      added.djerba++;
    }
  }
  assert.equal(old.size, 0);
  const n = zone === "europe" ? 69 : 0;
  assert.deepEqual(added, { malta: n, gozo: n, djerba: 14 });
  assert.equal(a.records.length, b.records.length);
  let changes = 0;
  for (const [i, r] of b.records.entries()) {
    const [v, k] = r;
    if (
      zone === "africa"
        ? k === 878 && v >= 205 && v <= 218
        : k === 3281 && v >= 195 && v <= 263
    ) {
      assert.equal(a.records[i][2], "empty");
      assert.equal(r[2], "full-unverified");
      assert.deepEqual(r[3], ["Q12544"]);
      changes++;
    } else assert.deepEqual(r, a.records[i]);
  }
  assert.equal(changes, zone === "africa" ? 14 : 69);
  if (zone === "europe") {
    // The West Asian baseline predates the European island work. Compare
    // the target archipelago there, then every component on current data.
    const target = (list) =>
      byzantine(list).filter(
        (r) => r[4][0] > 14 && r[4][2] < 15 && r[4][1] > 35.5 && r[4][3] < 36.5,
      );
    assert.equal(target(a.parts).length, 69);
    assert.deepEqual(target(a.parts), target(west.parts));
    assert.deepEqual(byzantine(b.parts), byzantine(updatedWest.parts));
  }
  assert.deepEqual(b.info.conflicts, []);
  assert.deepEqual(b.info.transfers, []);
  console.log(zone, added, changes);
}
