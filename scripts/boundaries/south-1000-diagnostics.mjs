import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { auditBudget } from "./budget.ts";
const d = "docs/review/boundaries/",
  pace = auditBudget(),
  base = "3-south-asia";
const data = fs.readFileSync("coverage/boundaries/" + base + "/frontiers.json");
const summary = JSON.parse(fs.readFileSync(d + base + "-frontiers.json"));
assert.equal(createHash("sha256").update(data).digest("hex"), summary.ledger);
const ledger = JSON.parse(data);
const rows = [
  "ledger,state,owner,source,metres,long,step,reason,contactCandidates",
];
const candidates = JSON.parse(fs.readFileSync(d + "south-1000-measures.json"));
let steps = 0,
  long = 0;
for (const [i, r] of ledger.entries()) {
  if (!r.step && !r.long) continue;
  await pace();
  if (r.step) steps++;
  if (r.long) long++;
  const hits = [];
  for (const [idx, [v, , , a, b, , , [l, s, h, n]]] of candidates.entries()) {
    if (r.v !== v || !r.source.some((x) => x === a || x === b)) continue;
    const [[x, y], [u, w]] = [r.a, r.b];
    if (
      Math.min(x, u) <= h &&
      Math.max(x, u) >= l &&
      Math.min(y, w) <= n &&
      Math.max(y, w) >= s
    )
      hits.push(idx);
  }
  assert.equal(r.tolerance, null);
  rows.push(
    [
      i,
      r.v,
      r.id,
      r.source.join("|"),
      r.metres,
      +r.long,
      +r.step,
      r.reason,
      hits.join("|"),
    ].join(","),
  );
}
assert.equal(steps, 202);
assert.equal(long, 3801);
fs.writeFileSync(d + "south-1000-diagnostics.csv", rows.join("\n") + "\n");
