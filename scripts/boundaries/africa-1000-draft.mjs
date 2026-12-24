import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
import old from "../../data-src/maltese-islands.json" with { type: "json" };
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-europe/coasts.json"),
);
const states = scan.find((r) => r.index === 880).states;
assert(scan.find((r) => r.index === 3281).states.every((r) => !r[3].length));
const rules = [];
for (const [start, end, owner, source] of [
  [
    1139,
    1278,
    "Q188586",
    "https://www.um.edu.mt/library/oar/bitstream/123456789/127840/1/Gozo_the%20identity%20of%20an%20island%20region.pdf#page=3",
  ],
  [
    1305,
    1384,
    "Q188586",
    "https://www.um.edu.mt/library/oar/handle/123456789/39804",
  ],
  [
    1415,
    1499,
    "Q204920",
    "https://www.um.edu.mt/library/oar/bitstream/123456789/39303/1/JFA%2C_3%281%29_-_A1.pdf#page=5",
  ],
]) {
  const selected = states.filter(([, s, e]) => s >= start && e <= end);
  assert.equal(selected[0][1], start);
  assert.equal(selected.at(-1)[2], end);
  for (const { index, name_ko, sha256 } of old.rules) {
    const parts = {};
    for (const [, , , hits] of selected) {
      assert.equal(hits.length, 1);
      const [[id, row, j]] = hits;
      assert.equal(id, owner);
      assert.equal(j, 0);
      parts[row] = index === 880 ? j : -1;
    }
    rules.push({
      id: "maltese-1000-" + index + "-" + start,
      owner,
      start,
      end,
      parts,
      index,
      sha256,
      name_ko,
      confidence: 1,
      reviewed: false,
      source,
    });
  }
}
fs.writeFileSync(
  "data-src/africa-1000-islands.json",
  await format(JSON.stringify({ coast: old.coast, rules }), { parser: "json" }),
  { flag: "wx" },
);
