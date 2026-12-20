import process from "node:process";
import assert from "node:assert/strict";
import { auditBudget } from "./budget.ts";
import { get, docs, root } from "./regional-views.ts";
import draft from "../../data-src/cozumel-islands.json" with { type: "json" };
const old = "3-north-america-caribbean",
  name = "3-north-america-caribbean-replay",
  pace = auditBudget();
const load = (n, key, digest) => get(root + n + "/" + key + ".json", digest);
const a = get(docs + old + ".json"),
  b = get(docs + name + ".json");
for (const k of ["expected", "catalog", "research", "byId", "sequence"])
  assert.deepEqual(a[k], b[k]);
const { windows, edges } = load(name, "catalog", b.catalog);
const states = load(name, "states", b.ledger);
assert.deepEqual(states, load(old, "states", a.ledger));
let changes = 0;
for (const { dates, observation: i } of states) {
  await pace();
  const rules = draft.rules.filter(
    (t) => t.start <= dates[0] && t.end >= dates[1],
  );
  const before = load(old, i, a.observations[i].digest),
    after = load(name, i, b.observations[i].digest);
  assert.equal(after.counts.overlap, 0);
  const keys = new Set(rules.map((t) => t.index));
  for (const field of ["changes", "continuous"]) {
    const other = (data) =>
      data[field].filter(([id]) => !keys.has(edges[id][0]));
    assert.deepEqual(other(before), other(after));
  }
  for (const [j, [k]] of windows.entries()) {
    const r = rules.find((t) => t.index === Number(k));
    if (!r) {
      assert.deepEqual(before.results[j], after.results[j]);
      continue;
    }
    assert(before.results[j].unfilled > 0);
    assert.equal(after.results[j].unfilled, 0);
    assert.equal(after.results[j].duplicate, 0);
    assert.deepEqual(after.results[j].ids, [r.owner]);
    changes++;
  }
}
process.stdout.write(String(changes) + "\n");
