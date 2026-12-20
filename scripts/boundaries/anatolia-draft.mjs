import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { format } from "prettier";
const { mask, states } = JSON.parse(
  fs.readFileSync("coverage/boundaries/2-west-asia/anatolia.json"),
);
assert.equal(mask.length, 1);
const ring = mask[0],
  sha256 = createHash("sha256").update(JSON.stringify(ring)).digest("hex");
const rules = [
  [510, 601],
  [630, 673],
  [682, 709],
  [724, 999],
].map(([start, end]) => {
  const parts = {};
  for (const [, s, e, hits] of states)
    if (s >= start && e <= end) {
      assert.equal(hits.length, 1);
      const [[id, row, j, n, a, b]] = hits;
      assert(id === "Q12544" && n > 168000 && a >= start && b <= end);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
  return {
    id: "anatolia-" + start,
    owner: "Q12544",
    start,
    end,
    source:
      "https://books.ub.uni-heidelberg.de/propylaeum/catalog/view/910/1530/97526#page=12",
    confidence: 1,
    reviewed: false,
    north: 40.15,
    east: 32,
    parts,
    sha256,
    ring,
  };
});
const { coast } = JSON.parse(
  fs.readFileSync("data-src/italian-peninsula.json"),
);
fs.writeFileSync(
  "data-src/anatolian-peninsula.json",
  await format(JSON.stringify({ coast, rules }), { parser: "json" }),
  { flag: "wx" },
);
