import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { format } from "prettier";
const { changes, gaps } = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-europe/mainland.json"),
);
const masks = {},
  rules = [];
const naples =
  "https://www.iris.unina.it/retrieve/e268a730-7da3-4c8f-e053-1705fe0a812c/Alfani-Sardone-Economic-Inequality.pdf#page=5";
for (const [id, owner, start, end, rows, part, count, source] of [
  ["naples-1285", "Q173065", 1285, 1449, [5711], 0, 19, naples],
  ["naples-1459", "Q173065", 1459, 1499, [7043], 0, 19, naples],
  [
    "provence-1482",
    "Q70972",
    1482,
    1499,
    [7236, 7240, 7286, 7343],
    2,
    1,
    "https://www.archives13.fr/n/archives-anciennes/n%3A101",
  ],
]) {
  const selected = changes.filter(
    ([, a, b, key, r, j, , , box]) =>
      a >= start &&
      b <= end &&
      key === owner &&
      rows.includes(r) &&
      part === j &&
      (owner !== "Q70972" ||
        (box[0] > 4.7 && box[2] < 5.1 && box[1] > 43.3 && box[3] < 43.5)),
  );
  const hashes = [...new Set(selected.map((x) => x[6]))].sort();
  assert.equal(hashes.length, count);
  for (const hash of hashes) {
    const p = gaps[hash];
    assert.equal(
      createHash("sha256").update(JSON.stringify(p)).digest("hex"),
      hash,
    );
    masks[hash] = p;
  }
  for (const r of rows) assert(selected.some((x) => x[4] === r));
  rules.push({
    id,
    owner,
    start,
    end,
    rows,
    part,
    hashes,
    source,
    reviewed: false,
    confidence: 1,
  });
}
fs.writeFileSync(
  "data-src/coastal-pockets.json",
  await format(JSON.stringify({ rules, masks }), { parser: "json" }),
  { flag: "wx" },
);
