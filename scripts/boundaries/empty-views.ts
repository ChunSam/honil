import { emptyPeriod, periodSpan } from "./empty-batch.ts";
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { zones } from "./batches.ts";
import { format } from "prettier";
const [era, lo, hi, count] = emptyPeriod(process.argv[3]);
const zone = Number(process.argv[2]),
  prefix = "docs/review/boundaries/" + era + "-" + zones[zone] + "-0";
const get = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const { states, group } = get(prefix + "6.json"),
  inland = get(prefix + "7.json"),
  display = get(prefix + "8.json");
assert.equal(group.zone, zones[zone]);
assert.equal(group.parts + group.views + group.countries, 0);
const inv = readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map((s) => JSON.parse(s));
const keys = new Set<string>();
assert.equal(states.length, count);
for (const [j, [i, start, end, view]] of states.entries()) {
  assert.equal(inland[j].i, i);
  assert.equal(display.states[j].i, i);
  assert.equal(inland[j].localRefs, 0);
  assert.deepEqual(
    [...periodSpan(inv[i].start, inv[i].end, lo, hi), inv[i].view],
    [start, end, view],
  );
  for (const row of [inland[j], display.states[j]])
    assert.deepEqual([row.start, row.end, row.view], [start, end, view]);
  for (let y = start; y <= end; y++) {
    const key = y + "/" + view;
    assert(!keys.has(key));
    keys.add(key);
  }
}
const expected = new Set<string>();
for (let y = lo; y <= hi; y++) {
  for (const row of inv)
    if (row.start <= y && row.end >= y) expected.add(y + "/" + row.view);
  assert(expected.has(y + "/default"));
}
assert.deepEqual(keys, expected);
const summary = {
  states: states.length,
  yearChoices: keys.size,
  cameras: group.parts,
  frames: [],
  reason: "No source owners or displayed components in this partition",
};
writeFileSync(
  prefix + "9.json",
  await format(JSON.stringify(summary), { parser: "json" }),
);
console.log(summary);
