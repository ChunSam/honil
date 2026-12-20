import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const root = "coverage/boundaries/",
  docs = "docs/review/boundaries/";
const read = (p) => fs.readFileSync(p, "utf8");
const input = read(root + "inventory.jsonl");
assert.equal(
  createHash("sha256").update(input).digest("hex"),
  JSON.parse(read(docs + "inventory.json")).inventory,
);
const inv = input.trim().split("\n").map(JSON.parse);
const data = JSON.parse(read(docs + "3-europe-islands.json"));
const lines = ["view,parent,row,depth,leafRows"];
for (const [v, row, id, t, m] of data.suppressed) {
  const state = inv[v];
  const byRow = new Map(state.inputs.map((r) => [r[0], r]));
  const leaves = new Set();
  function walk(k, path) {
    assert(!path.includes(k));
    const [, owner, refs, targets, members] = byRow.get(k);
    if (refs.length) {
      for (const i of refs) assert.equal(state.output[i][0], owner);
      leaves.add(k);
      return path.length;
    }
    assert(!targets.length && members.length);
    return Math.max(...members.map((j) => walk(j, [...path, k])));
  }
  assert.deepEqual(byRow.get(row), [row, id, [], t, m]);
  const depth = walk(row, []);
  lines.push([v, id, row, depth, [...leaves].join("|")].join());
}
fs.writeFileSync(docs + "3-europe-members.csv", lines.join("\n") + "\n");
