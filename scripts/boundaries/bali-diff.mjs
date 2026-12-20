import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import console from "node:console";
const paths = ["pre-bali/", ""].map((dir) => dir + "2-southeast-asia");
const reports = paths.map((path) =>
  JSON.parse(readFileSync("docs/review/boundaries/" + path + ".json", "utf8")),
);
const [old, current] = reports;
assert.equal(old.catalog, current.catalog);
assert.equal(current.observations.length, 71);
let changed = 0,
  max = 0,
  noise = 0;
for (let i = 0; i < 71; i++) {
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
  assert.equal(b.counts.overlap, a.counts.overlap);
  assert.equal(b.results.length, 1179);
  for (const [j, r] of b.results.entries()) {
    const before = a.results[j];
    noise = Math.max(noise, r.duplicate);
    if (JSON.stringify(r) === JSON.stringify(before)) continue;
    assert(i >= 61 && (j === 209 || j === 1171));
    const gain = r.filled - before.filled;
    if (j === 209) {
      assert.deepEqual(
        r.ids,
        before.ids.filter((id) => id !== "Q12491027"),
      );
      assert(Math.abs(gain + 241.16757947) < 0.001);
    } else {
      assert.deepEqual(r.ids, ["Q12491027"]);
      assert(r.unfilled < 1e-7 && r.exposed < 1e-7);
      assert(Math.abs(gain - 174.64196545) < 0.001);
    }
    assert(r.duplicate < 1e-7);
    max = Math.max(max, Math.abs(gain));
    changed++;
  }
}
assert.deepEqual(old.sequence, current.sequence);
assert.equal(changed, 20);
console.log({ changed, max, noise });
