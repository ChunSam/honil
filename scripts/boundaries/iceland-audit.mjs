import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import console from "node:console";
const load = (prefix) => {
  const key = prefix + "2-europe";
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
const a = load("pre-iceland/"),
  b = load("");
assert.deepEqual(a.windows, b.windows);
assert.equal(a.states.length, 105);
assert.equal(b.states.length, 105);
import { auditBudget } from "./budget.ts";
const pace = auditBudget();
let total = 0,
  changes = 0;
for (const [i, state] of b.states.entries()) {
  await pace();
  const { observation: j, features: old, ...left } = a.states[i];
  const { observation: k, features: now, ...right } = state;
  assert.deepEqual(left, right);
  const active = state.v >= 262 && state.v <= 281;
  const expected = old.slice();
  if (active) {
    const count = state.v <= 264 ? 4 : 3;
    const last = old.findLastIndex((r) => r[2] === "Q46370");
    const removed = expected.splice(last - count + 1, count);
    assert(removed.every((r) => r[2] === "Q46370"));
    total += removed.length;
  }
  assert.deepEqual(expected, now);
  for (const [w, [id]] of a.windows.entries()) {
    const x = a.results[j][w],
      y = b.results[k][w];
    if (active && id === "25") {
      assert(x.ids.includes("Q46370"));
      assert.deepEqual(
        y.ids,
        x.ids.filter((o) => o !== "Q46370"),
      );
      assert(y.filled < x.filled && y.duplicate === 0 && y.land === x.land);
      changes++;
    } else assert.deepEqual(y, x);
  }
}
assert.equal(total, 63);
assert.equal(changes, 20);
console.log({ total, changes, checks: b.windows.length * b.states.length });
