import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
const d = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  b = "3-west-asia";
function get(p, digest) {
  const raw = fs.readFileSync(p + ".json");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  return JSON.parse(raw);
}
const prev = get(d + "pre-west-1000/" + b),
  next = get(d + b);
for (const k of ["expected", "byId", "research", "catalog"])
  assert.deepEqual(prev[k], next[k]);
const windows = get(root + b + "/catalog", prev.catalog).windows;
import { sameMeasurement } from "./coast-replay.ts";
const changes = [],
  rounding = [];
assert.equal(prev.sequence.length, next.sequence.length);
assert.equal(next.sequence.length, 69);
for (const [i, [v, n]] of next.sequence.entries()) {
  const [w, m] = prev.sequence[i];
  assert.equal(v, w);
  const before = get(root + "pre-west-1000/" + m, prev.observations[m].digest);
  const after = get(root + b + "/" + n, next.observations[n].digest);
  assert.equal(after.counts.overlap, 0);
  assert.equal(after.results.length, windows.length);
  assert.equal(before.results.length, windows.length);
  for (const [j, a] of after.results.entries()) {
    const old = before.results[j];
    if (JSON.stringify(a) === JSON.stringify(old)) continue;
    if (windows[j][0] === "5865" && sameMeasurement(a, old)) {
      assert.deepEqual(a.ids, old.ids);
      assert.equal(a.duplicate, old.duplicate);
      rounding.push(v);
      continue;
    }
    for (const id of old.ids) assert(a.ids.includes(id));
    for (const id of a.ids)
      if (!old.ids.includes(id))
        assert.equal(id, v <= 302 ? "Q12544" : "Q12560");
    changes.push([
      v,
      windows[j][0],
      a.filled - old.filled,
      a.exposed - old.exposed,
      a.duplicate,
      old.duplicate,
    ]);
  }
}
const rows = (label) =>
  fs
    .readFileSync(d + "west-1000-" + label + ".csv", "utf8")
    .trim()
    .split("\n")
    .slice(1)
    .map((line) => line.split(","));
const targets = new Map(
  rows("straits").map(([v, , , rule, , , gap]) => [
    v + ":" + rule.split("-")[1],
    Number(gap),
  ]),
);
const mainland = new Set(rows("anatolia").map(([v]) => Number(v)));
assert.deepEqual(new Set(rounding), mainland);
assert.equal(changes.length, 615);
const seen = new Set();
for (const [v, id, fill, exposed] of changes) {
  const [p, x, y] = id.split(",").map(Number);
  if (p === 4) {
    assert(
      mainland.has(v) && x >= 51 && x <= 64 && y >= 71 && y <= 80,
      JSON.stringify([v, id, fill, exposed]),
    );
    seen.add(v);
  } else {
    const key = v + ":" + id;
    assert(targets.has(key), key);
    assert(
      Math.abs(fill - targets.get(key)) < 0.001,
      key + " " + fill + " " + targets.get(key),
    );
    targets.delete(key);
  }
  assert(
    fill >= -0.001 && exposed <= 0.001,
    JSON.stringify([v, id, fill, exposed]),
  );
}
assert.deepEqual(seen, mainland);
assert.equal(targets.size, 0);
fs.writeFileSync(
  d + "west-1000-replay.json",
  await format(JSON.stringify(changes), { parser: "json" }),
);
