import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import console from "node:console";
const paths = ["pre-sea-ce/", ""].map((dir) => dir + "1-southeast-asia");
const reports = paths.map((path) =>
  JSON.parse(readFileSync("docs/review/boundaries/" + path + ".json", "utf8")),
);
const [old, current] = reports;
assert.equal(old.catalog, current.catalog);
assert.equal(current.observations.length, 53);
let changed = 0,
  max = 0,
  noise = 0;
for (let i = 0; i < 53; i++) {
  const [a, b] = paths.map((path, k) => {
    const file = readFileSync(
      "coverage/boundaries/" + path + "/" + i + ".json",
    );
    assert.equal(
      createHash("sha256").update(file).digest("hex"),
      reports[k].observations[i].digest,
    );
    return JSON.parse(file);
  });
  assert.equal(b.counts.overlap, 0);
  assert.equal(b.results.length, 1179);
  for (const [j, r] of b.results.entries()) {
    const before = a.results[j];
    noise = Math.max(noise, r.duplicate);
    if (JSON.stringify(r) === JSON.stringify(before)) continue;
    assert(i >= 17 && (j === 37 || j === 38));
    for (const key of ["land", "open", "maximum", "coast", "ids"])
      assert.deepEqual(r[key], before[key]);
    assert.equal(r.duplicate, 0);
    max = Math.max(max, Math.abs(r.filled - before.filled));
    changed++;
  }
}
assert.equal(changed, 72);
assert(max < 0.000221 && noise < 1e-10);
console.log({ changed, max, noise });
