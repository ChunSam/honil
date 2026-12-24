import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { format } from "prettier";
import { detailedLand } from "../build-land.ts";
import previous from "../../data-src/samos-islands.json" with { type: "json" };
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-west-asia/archipelago-scan.json"),
);
const rules = [],
  masks = {};
for (const [index, name_ko, slug, periods] of [
  [
    893,
    "사모스",
    "sisam",
    [
      [1000, 1084],
      [1094, 1201],
      [1206, 1219, "Q178897"],
      [1333, 1343],
      [1352, 1474, "Q174306"],
      [1482, 1499, "Q12560"],
    ],
  ],
  [
    907,
    "임브로스",
    "imroz",
    [
      [1000, 1201],
      [1206, 1259, "Q178897"],
      [1279, 1401],
      [1407, 1452],
      [1475, 1499, "Q12560"],
    ],
  ],
]) {
  assert.equal(land[index].length, 1);
  masks[index] = land[index][0];
  const sha256 = createHash("sha256")
    .update(JSON.stringify(masks[index]))
    .digest("hex");
  if (index === 893) assert.equal(sha256, previous.rules[0].sha256);
  for (const [start, end, owner = "Q12544"] of periods) {
    const parts = {};
    const states = scan.filter(
      ([, a, b, , p]) => p === index && a >= start && Math.min(b, 1499) <= end,
    );
    assert.equal(states[0][1], start);
    assert.equal(Math.min(states.at(-1)[2], 1499), end);
    for (const [v, , , , , size, hits] of states) {
      const candidates = inv[v].output.filter((r) => r[0] === owner);
      assert.equal(candidates.length, 1);
      const [row] = candidates[0][2];
      let j = -1;
      if (hits.length) {
        assert.equal(hits.length, 1);
        const [[id, n, k, area]] = hits;
        assert.equal(id, owner);
        assert.equal(row, n);
        assert(area > size / 2 && area < size);
        j = k;
      } else assert.equal(index, 893);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
    rules.push({
      id: "archipelago-" + index + "-" + start,
      owner,
      start,
      end,
      confidence: 1,
      reviewed: false,
      parts,
      name_ko,
      source: "https://islamansiklopedisi.org.tr/" + slug,
      index,
      sha256,
    });
  }
}
fs.writeFileSync(
  "data-src/medieval-aegean-islands.json",
  await format(JSON.stringify({ coast: previous.coast, rules, masks }), {
    parser: "json",
  }),
  { flag: "wx" },
);
