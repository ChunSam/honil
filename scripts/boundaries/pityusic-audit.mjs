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
const a = load("pre-pityusic/"),
  b = load("");
assert.deepEqual(a.windows, b.windows);
assert.equal(a.states.length, 105);
assert.equal(b.states.length, 105);
import { auditBudget } from "./budget.ts";
import data from "../../data-src/pityusic-islands.json" with { type: "json" };
import { isDeepStrictEqual } from "node:util";
const pace = auditBudget();
let additions = 0,
  filled = 0;
const differences = [];
let gotland = 0;

for (const [i, state] of b.states.entries()) {
  const { observation: j, features: old, ...left } = a.states[i];
  const { observation: k, features: now, ...right } = state;
  assert.deepEqual(left, right);
  await pace();
  const rules = data.rules.filter(
    (r) => state.dates[0] >= r.start && state.dates[1] <= r.end,
  );
  const active = rules.find((r) => r.index === 899);
  if (active) {
    const last = old.findLastIndex((r) => r[2] === active.owner);
    const expected = old.slice();
    expected.splice(last + 1, 0, [
      old[last][0],
      old[last][1] + 1,
      active.owner,
    ]);
    assert.deepEqual(now, expected);
  } else assert.deepEqual(now, old);
  for (const [w, [id]] of a.windows.entries()) {
    const x = a.results[j][w],
      y = b.results[k][w];
    if (active && id === "899") {
      assert.equal(x.filled, 0);
      assert.deepEqual(y.ids, [active.owner]);
      assert.equal(y.duplicate, 0);
      assert(Math.abs(y.filled - x.land) < 1e-7);
      additions++;
    } else if (id === "903" && rules.length) {
      assert.equal(x.land, y.land);
      assert(y.filled > x.filled && y.unfilled < 1e-7);
      assert.deepEqual(y.ids, [rules[0].owner]);
      filled++;
    } else if (id === "3711" && state.v >= 193 && state.v <= 253) {
      // Same owner's two components meet along the restored raw junctions.
      assert.deepEqual(x.ids, ["Q1275225"]);
      assert.deepEqual(y.ids, x.ids);
      for (const key of ["land", "open", "duplicate", "maximum"])
        assert.equal(x[key], y[key]);
      assert.equal(y.duplicate, 0);
      assert(Math.abs(x.filled - y.filled - 0.00007040238506306196) < 1e-9);
      assert(
        Math.abs(x.filled - y.filled + y.unfilled * -1 + x.unfilled) < 1e-8,
      );
      for (const key of ["coast", "exposed"])
        assert(Math.abs(y[key] - x[key]) < 0.00015);
      assert(
        Math.abs(y.screen.dry - x.screen.dry) < 0.00015 &&
          y.screen.water < 1e-8,
      );
      gotland++;
    } else if (!isDeepStrictEqual(x, y)) {
      differences.push([
        state.v,
        id,
        x.filled - y.filled,
        x.duplicate,
        y.duplicate,
        x.ids,
        y.ids,
      ]);
    }
  }
}
assert.equal(gotland, 61);
assert.equal(additions, 13);
assert.equal(filled, 54);
fs.writeFileSync(
  "coverage/boundaries/2-europe/deltas.json",
  JSON.stringify(differences),
);
assert.equal(differences.length, 0);
console.log({ gotland, filled, additions, windows: a.windows.length * 105 });
