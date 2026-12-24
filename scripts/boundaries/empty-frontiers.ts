import { auditBudget } from "./budget.ts";
import { emptyPeriod } from "./empty-batch.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { zones, region } from "./batches.ts";
import { format } from "prettier";
const [era, , , count] = emptyPeriod(process.argv[3]);
const zone = Number(process.argv[2]),
  prefix = "docs/review/boundaries/" + era + "-" + zones[zone] + "-0";
const coast = JSON.parse(readFileSync(prefix + "6.json", "utf8"));
assert.equal(coast.group.zone, zones[zone]);
const pace = auditBudget();
const states = [];
for (const [i, start, end, view, count, , digest] of coast.states) {
  await pace();
  const raw = readFileSync("coverage/boundaries/graphs/" + i + ".json", "utf8");
  assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  const g = JSON.parse(raw);
  assert.equal(g.arcs.length, count);
  const refs = new Uint32Array(count);
  for (const ref of g.paths.flat(3)) {
    const k = ref < 0 ? ~ref : ref;
    assert(Number.isInteger(k) && k >= 0 && k < count);
    refs[k]++;
  }
  for (const [k, [a, b]] of g.arcs.entries()) {
    assert(refs[k] > 0);
    assert.notEqual(region(a, b), zone);
    assert.notEqual(region(a, a), zone);
    assert.notEqual(region(b, b), zone);
  }
  states.push({
    i,
    start,
    end,
    view,
    globalRefs: refs.reduce((a, b) => a + b, 0),
    globalShared: refs.filter((x) => x > 1).length,
    localRefs: 0,
    localJunctions: 0,
  });
}
assert.equal(states.length, count);
writeFileSync(
  prefix + "7.json",
  await format(JSON.stringify(states), { parser: "json" }),
);
console.log(states.reduce((n, s) => n + s.globalRefs, 0));
