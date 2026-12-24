import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const doc = "docs/review/boundaries/",
  root = "coverage/boundaries/",
  b = "3-west-asia";
function get(path, hash) {
  const raw = fs.readFileSync(path + ".json");
  if (hash) assert.equal(createHash("sha256").update(raw).digest("hex"), hash);
  return JSON.parse(raw);
}
const orig = get(doc + b),
  next = get(doc + b + "-replay");
const strip = (report) => ({
  ...report,
  observations: report.observations.map((o) => ({ ...o, signature: null })),
});
assert.deepEqual(strip(orig), strip(next));
const altered = [];
for (const [v, i] of orig.sequence) {
  const a = orig.observations[i],
    z = next.observations[i];
  if (a.signature !== z.signature) altered.push(v);
  assert.equal(a.digest, z.digest);
  assert.deepEqual(
    get(root + b + "/" + i, a.digest),
    get(root + b + "-replay/" + i, z.digest),
  );
}
assert.deepEqual(altered, [342, 343, 344]);
const prior = get(doc + "pre-west-1000/argos-conflicts"),
  current = get(doc + "pre-west-1000/argos-result");
assert.deepEqual(
  { ...prior, components: current.components, conflicts: [] },
  current,
);
const old = get(root + "pre-west-1000/argos-components", prior.components);
const actual = get(
  root + "pre-west-1000/argos-final-components",
  current.components,
);
const changed = [];
for (const [i, a] of actual.entries()) {
  const x = old[i];
  if (JSON.stringify(a) === JSON.stringify(x)) continue;
  assert.deepEqual(a.slice(0, 4), x.slice(0, 4));
  assert.equal(a[3], "Q4948");
  assert.equal(a[2], 2);
  assert(Math.abs(x[5] - a[5] - 5.084933585824184) < 1e-6);
  changed.push(a[0]);
}
assert.deepEqual(changed, altered);
