import process from "node:process";
import assert from "node:assert/strict";
import fs from "node:fs";
import { docs, root, get } from "./regional-views.ts";
const name = "2-east-asia",
  dir = root + name + "/";
const report = get(docs + name + ".json"),
  states = get(dir + "states.json", report.ledger);
const { windows, edges } = get(dir + "catalog.json", report.catalog);
const evidence = fs.readFileSync(docs + "east-500-coast.md", "utf8");
const owners = new Set(evidence.match(/\bQ\d+\b/g));
assert.deepEqual(
  owners,
  new Set(
    Object.keys(report.byId).filter(
      (id) => report.byId[id][1] || report.byId[id][2],
    ),
  ),
);
const all = report.observations.map(({ digest }, i) =>
  get(dir + i + ".json", digest),
);
const series = [
  "medieval",
  "jeju",
  "southern",
  "japan",
  "archipelago",
  "offshore",
  "korean",
  "goryeo",
];
const rules = series.flatMap(
  (s) => get("data-src/" + s + "-islands.json").rules,
);
const ids = new Set(rules.map((r) => r.id));
assert.equal(rules.length, ids.size);
const entries = ["state,first,last,rule,owner,mask,action"];
const research = {},
  seen = new Set(),
  totals = {
    refs: 0,
    exposures: 0,
    empty: 0,
    completeMasks: 0,
    partialMasks: 0,
    other: 0,
  };
for (const { v, observation, holds, rows, dates } of states) {
  assert.equal(holds.length, rows.length);
  for (const [id, , key] of holds) {
    assert(Object.hasOwn(report.byId, id));
    research[key] = (research[key] ?? 0) + 1;
    totals.refs++;
  }
  const data = all[observation];
  assert.equal(data.results.length, windows.length);
  assert.equal(
    Object.values(data.counts).reduce((a, b) => a + b, 0),
    edges.length,
  );
  const active = new Map();
  for (const rule of rules) {
    assert(
      rule.reviewed &&
        rule.confidence <= 2 &&
        rule.source.startsWith("https://"),
    );
    if (dates[1] < rule.start || dates[0] > rule.end) continue;
    assert(dates[0] >= rule.start && dates[1] <= rule.end);
    assert(!active.has(String(rule.index)));
    active.set(String(rule.index), rule);
  }
  for (const [j, [k]] of windows.entries()) {
    const r = data.results[j],
      rule = active.get(k);
    assert(r.duplicate < 0.001);
    if (r.exposed > 0.001) totals.exposures++;
    if (!rule) {
      if (!r.filled) totals.empty++;
      else totals.other++;
      continue;
    }
    assert.deepEqual(r.ids, [rule.owner]);
    assert(r.unfilled < 1e-6 && r.exposed <= 0.001);
    const action = Object.values(rule.parts).every((i) => i === -1)
      ? "completeMasks"
      : "partialMasks";
    totals[action]++;
    entries.push([v, ...dates, rule.id, rule.owner, k, action].join(","));
    active.delete(k);
    seen.add(rule.id);
  }
  assert.equal(active.size, 0);
}
assert.deepEqual(research, report.research);
assert.deepEqual(seen, ids);
assert.equal(totals.refs, report.expected.refs);
assert.equal(totals.exposures, 20198);
assert.equal(totals.partialMasks, 693);
assert.equal(totals.completeMasks, 700);
assert.equal(
  totals.empty + totals.other + totals.partialMasks + totals.completeMasks,
  states.length * windows.length,
);
fs.writeFileSync(docs + "east-500-applications.csv", entries.join("\n") + "\n");
process.stdout.write(JSON.stringify(totals) + "\n");
