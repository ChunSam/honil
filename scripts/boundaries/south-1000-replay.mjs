import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
const d = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  b = "3-south-asia";
function get(p, digest) {
  const raw = fs.readFileSync(p + ".json");
  if (digest)
    assert.equal(createHash("sha256").update(raw).digest("hex"), digest);
  return JSON.parse(raw);
}
const prev = get(d + "pre-south-1000/" + b),
  next = get(d + b);
for (const k of ["expected", "byId", "research", "catalog"])
  assert.deepEqual(prev[k], next[k]);
const windows = get(root + b + "/catalog", prev.catalog).windows;
const changes = [];
for (const [i, [v, n]] of next.sequence.entries()) {
  const [w, m] = prev.sequence[i];
  assert.equal(v, w);
  const before = get(root + "pre-south-1000/" + m, prev.observations[m].digest);
  const after = get(root + b + "/" + n, next.observations[n].digest);
  assert.equal(after.counts.overlap, 0);
  for (const [j, a] of after.results.entries()) {
    const old = before.results[j];
    if (JSON.stringify(a) === JSON.stringify(old)) continue;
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
const island = changes.filter((r) => r[1] === "3890");
assert.deepEqual(
  island.map((r) => r[0]),
  [
    304,
    305,
    306,
    307,
    313,
    323,
    324,
    325,
    ...Array.from({ length: 30 }, (_, i) => 332 + i),
  ],
);
for (const [v, , fill, exposed] of island) {
  if (v <= 313)
    assert(
      Math.abs(fill - 170.69794) < 0.00001 &&
        Math.abs(exposed + 110.205136) < 0.00001,
    );
  else assert(Math.abs(fill) < 0.000027 && Math.abs(exposed) < 0.000013);
}
assert.deepEqual(
  get(d + b + "-frontiers"),
  get(d + "pre-south-1000/" + b + "-frontiers"),
);
const old = get(d + "south-1000-preview-" + b + "-islands"),
  now = get(d + b + "-islands");
assert.deepEqual(now.conflicts, []);
assert.deepEqual(now.transfers, []);
const before = get(root + b + "/south-1000-preview-components", old.components),
  after = get(root + b + "/components", now.components);
assert.equal(before.length, after.length);
let count = 0;
for (const [i, a] of after.entries()) {
  const z = before[i];
  assert.deepEqual(a.slice(0, 4), z.slice(0, 4));
  if (a[3] === "Q3167772" && [304, 305, 306, 307, 313].includes(a[0])) {
    assert(a[5] > z[5]);
    count++;
  } else assert.deepEqual(a, z);
}
assert.equal(count, 5);
fs.writeFileSync(
  d + "south-1000-replay.json",
  await format(JSON.stringify(changes), { parser: "json" }),
);
