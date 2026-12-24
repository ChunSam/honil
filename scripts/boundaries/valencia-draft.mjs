import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { format } from "prettier";
const { mask, states } = JSON.parse(
  fs.readFileSync("coverage/boundaries/2-europe/valencia.json"),
);
assert.equal(mask.length, 1);
const ring = mask[0],
  sha256 = createHash("sha256").update(JSON.stringify(ring)).digest("hex");
const rules = [
  [661, 709, "Q126936", "https://historia-hispanica.rah.es/biografias/43202"],
  [
    936,
    989,
    "Q171740",
    "https://editorial.legadoandalusi.es/wp-content/uploads/2019/08/Andalusia.pdf#page=8",
  ],
].map(([start, end, owner, source]) => {
  const parts = {};
  for (const [, s, e, hits] of states)
    if (s >= start && e <= end) {
      assert.equal(hits.length, 1);
      const [[id, row, j, n, a, b]] = hits;
      assert(id === owner && n > 83000 && a >= start && b <= end);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
  return {
    id: "valencia-" + start,
    owner,
    start,
    end,
    source,
    confidence: 1,
    reviewed: false,
    north: 40.8,
    east: 1,
    west: -3.1,
    parts,
    sha256,
    ring,
  };
});
const { coast } = JSON.parse(
  fs.readFileSync("data-src/italian-peninsula.json"),
);
fs.writeFileSync(
  "data-src/iberian-peninsula.json",
  await format(JSON.stringify({ coast, rules }), { parser: "json" }),
  { flag: "wx" },
);
