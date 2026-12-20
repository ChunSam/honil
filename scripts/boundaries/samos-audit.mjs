import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import console from "node:console";
const load = (prefix) => {
  const key = prefix + "2-west-asia";
  const report = JSON.parse(
    fs.readFileSync("docs/review/boundaries/" + key + ".json"),
  );
  const get = (file, h) => {
    const data = fs.readFileSync(
      "coverage/boundaries/" + key + "/" + file + ".json",
    );
    assert.equal(createHash("sha256").update(data).digest("hex"), h);
    return JSON.parse(data);
  };
  const states = get("states", report.ledger);
  const { windows } = get("catalog", report.catalog);
  const results = report.observations.map((o, i) => get(i, o.digest).results);
  return { states, windows, results };
};
const a = load("pre-samos/"),
  b = load("");
assert.deepEqual(a.windows, b.windows);
assert.equal(a.states.length, 105);
assert.equal(b.states.length, 105);
let additions = 0;
for (const [i, state] of b.states.entries()) {
  const { observation: j, features: old, ...left } = a.states[i];
  const { observation: k, features: now, ...right } = state;
  assert.deepEqual(left, right);
  const active = state.dates[0] >= 900 && state.dates[0] <= 961;
  if (active) {
    const last = old.findLastIndex((r) => r[2] === "Q12544");
    const expected = old.slice();
    expected.splice(last + 1, 0, [old[last][0], old[last][1] + 1, "Q12544"]);
    assert.deepEqual(now, expected);
  } else assert.deepEqual(now, old);
  for (const [w, [id]] of a.windows.entries()) {
    const x = a.results[j][w],
      y = b.results[k][w];
    if (active && id === "893") {
      assert.equal(x.filled, 0);
      assert.deepEqual(y.ids, ["Q12544"]);
      assert.equal(y.duplicate, 0);
      assert(Math.abs(y.filled - x.land) < 1e-7);
      additions++;
    } else assert.deepEqual(y, x);
  }
}
assert.equal(additions, 8);
console.log({ additions, windows: a.windows.length * 105 });
