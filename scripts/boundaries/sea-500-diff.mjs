import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { format } from "prettier";
const base = "2-southeast-asia",
  docs = "docs/review/boundaries/",
  root = "coverage/boundaries/";
const paths = ["pre-funan/" + base, base];
const get = (file, hash) => {
  const raw = fs.readFileSync(file);
  if (hash) assert.equal(createHash("sha256").update(raw).digest("hex"), hash);
  return JSON.parse(raw);
};
const [a, b] = paths.map((n) => get(docs + n + ".json"));
for (const key of ["catalog", "expected", "sequence", "byId", "research"])
  assert.deepEqual(a[key], b[key]);
const windows = get(root + base + "/catalog.json", b.catalog).windows;
const changes = [];
for (const [i, obs] of b.observations.entries()) {
  assert.equal(obs.counts.overlap, 0);
  const [x, y] = paths.map((n, k) =>
    get(root + n + "/" + i + ".json", [a, b][k].observations[i].digest),
  );
  for (const [j, r] of y.results.entries()) {
    const z = x.results[j];
    if (JSON.stringify(r) === JSON.stringify(z)) continue;
    changes.push([
      i,
      windows[j][0],
      r.filled - z.filled,
      r.exposed - z.exposed,
      z.duplicate,
      r.duplicate,
    ]);
  }
}
const live = get(docs + base + "-islands.json"),
  preview = get(docs + "funan-preview-" + base + "-islands.json");
assert.equal(live.components, preview.components);
assert.deepEqual(live.conflicts, []);
assert.deepEqual(get(docs + "sea-500-contacts.json"), []);
assert.deepEqual(
  get(docs + "pre-funan/" + base + "-frontiers.json"),
  get(docs + base + "-frontiers.json"),
);
fs.writeFileSync(
  docs + "sea-500-changes.json",
  await format(JSON.stringify(changes), { parser: "json" }),
);
