import { auditBudget } from "./budget.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { batchArgs } from "./batch-args.ts";
const { name } = batchArgs(process.argv),
  docs = "docs/review/boundaries/" + name;
const raw = readFileSync(
    "coverage/boundaries/" + name + "/frontiers.json",
    "utf8",
  ),
  report = JSON.parse(readFileSync(docs + "-frontiers.json", "utf8"));
assert.equal(createHash("sha256").update(raw).digest("hex"), report.ledger);
const ledger = JSON.parse(raw);
const groups = new Map<string, number[]>(),
  diagnostics = new Map<string, number[]>(),
  pairs = new Map<string, string[]>();
const add = (m: Map<string, number[]>, key: string, i: number) => {
  const a = m.get(key) ?? [];
  a.push(i);
  m.set(key, a);
};
let shared = 0,
  long = 0,
  steps = 0;
const pace = auditBudget();
for (const [i, r] of ledger.entries()) {
  if (i % 1024 === 0) await pace();
  const sides = r.sides as string[];
  assert(sides.includes(r.reason));
  assert.equal(r.reason.split("-")[0], r.id);
  if (sides.length === 2) {
    const ids = sides.map((s) => s.split("-")[0]).sort();
    add(groups, ids.join("/"), i);
    const key = r.v + "/" + r.k;
    const prev = pairs.get(key) ?? [];
    prev.push(r.reason);
    pairs.set(key, prev);
    shared++;
  } else assert.equal(sides.length, 1);
  for (const flag of ["step", "long"])
    if (r[flag]) {
      add(diagnostics, [flag, r.a, r.b].join("/"), i);
      if (flag === "long") long++;
      else steps++;
    }
}
for (const [key, reasons] of pairs) {
  assert.equal(reasons.length, 2, key);
}
for (const indices of groups.values())
  for (const i of indices) {
    const r = ledger[i];
    assert.deepEqual(
      [...r.sides].sort(),
      pairs
        .get(r.v + "/" + r.k)!
        .slice()
        .sort(),
    );
  }
assert.equal(shared, report.pairs * 2);
assert.equal(pairs.size, report.pairs);
assert.equal(long, report.straights.length);
assert.equal(steps, report.steps);
const output = ["kind,key,uses,first,last,studyKeys,ledgerIndices"];
for (const [kind, rows] of [
  ["pair", groups],
  ["diagnostic", diagnostics],
] as const) {
  for (const [key, indices] of rows) {
    const uses = indices.map((i) => ledger[i]);
    output.push(
      [
        kind,
        '"' + key + '"',
        indices.length,
        uses[0].dates[0],
        uses.at(-1).dates[1],
        [...new Set(uses.flatMap((r) => r.sides))].sort().join(" "),
        indices.join(" "),
      ].join(","),
    );
  }
}
writeFileSync(docs + "-evidence.csv", output.join("\n") + "\n");
console.log(groups.size, diagnostics.size, shared, long, steps);
