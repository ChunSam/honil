import fs from "node:fs";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { sameMeasurement } from "./coast-replay.ts";
const d = "docs/review/boundaries/",
  r = "coverage/boundaries/",
  b = "3-west-asia",
  c = b + "-aegean";
function read(file, digest) {
  const raw = fs.readFileSync(file + ".json");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  return JSON.parse(raw);
}
const a = read(d + b + "-replay"),
  z = read(d + c);
for (const k of [
  "expected",
  "catalog",
  "research",
  "byId",
  "tiles",
  "edges",
  "windows",
  "states",
])
  assert.deepEqual(z[k], a[k]);
const windows = read(r + c + "/catalog", a.catalog).windows;
const before = read(r + b + "-replay/states", a.ledger),
  after = read(r + c + "/states", z.ledger);
const ledger = fs
  .readFileSync(d + "west-1000-archipelago.csv", "utf8")
  .trim()
  .split("\n")
  .slice(1)
  .map((x) => x.split(","));
const rules = read("data-src/medieval-aegean-islands").rules;
const todo = new Map(
  ledger.map(([v, , , rule, , j, gap]) => [
    v + ":" + rule.split("-")[1],
    [rules.find((x) => x.id === rule).owner, Number(j), Number(gap)],
  ]),
);
assert.equal(todo.size, 112);
const parts = read(r + b + "/components", read(d + b + "-islands").components);
let added = 0;
const report = ["state,part,owner,addedKm2,previousExposureKm"];
for (const [i, state] of after.entries()) {
  const { features: f, observation: o, ...x } = before[i],
    { features: g, observation: p, ...y } = state;
  assert.deepEqual(x, y);
  const v = x.v;
  const extra = todo.get(v + ":893");
  if (extra?.[1] === -1) {
    const last = f.findLastIndex((t) => t[2] === extra[0]);
    assert(last >= 0);
    // Regional coast bounds can exclude trailing components of the same polity.
    const count = parts.filter(
      ([state, index]) => state === v && index === f[last][0],
    ).length;
    assert(count > f[last][1]);
    f.splice(last + 1, 0, [f[last][0], count, extra[0]]);
    added++;
  }
  assert.deepEqual(f, g);
  const u = read(r + b + "-replay/" + o, a.observations[o].digest),
    w = read(r + c + "/" + p, z.observations[p].digest);
  assert.equal(w.counts.overlap, 0);
  assert.equal(w.results.length, windows.length);
  for (const [j, [part]] of windows.entries()) {
    const key = v + ":" + part,
      old = u.results[j],
      next = w.results[j];
    if (!todo.has(key)) {
      assert(sameMeasurement(old, next), JSON.stringify([v, part, old, next]));
      continue;
    }
    const [owner, , gap] = todo.get(key);
    assert.deepEqual(next.ids, [owner]);
    assert.equal(next.duplicate, 0);
    assert(next.unfilled < 0.001);
    assert(Math.abs(next.filled - old.filled - gap) < 0.001);
    report.push([v, part, owner, next.filled - old.filled, old.exposed].join());
    todo.delete(key);
  }
}
assert.equal(todo.size, 0);
assert.equal(added, 26);
const old = read(d + b + "-frontiers"),
  current = read(d + c + "-frontiers");
assert.deepEqual({ ...old, input: z.ledger }, current);
assert.equal(
  fs.readFileSync(d + b + "-evidence.csv", "utf8"),
  fs.readFileSync(d + c + "-evidence.csv", "utf8"),
);
fs.writeFileSync(d + "west-1000-aegean-changes.csv", report.join("\n") + "\n");
