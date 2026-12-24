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

const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-europe/coasts.json"),
);
const rules = [],
  masks = {};
const north = "https://www.althingi.is/pdf/enska.pdf#page=9";
const aragon =
  "https://www.barcelona.cat/museuhistoria/sites/default/files/activitats_pdf/2025-07/barcelonaofthecounts.pdf#page=20";
for (const [index, name_ko, source, periods] of [
  [
    25,
    "아이슬란드",
    north,
    [
      [1000, 1259, "Q62389"],
      [1272, 1394, "Q20"],
      [1402, 1449, "Q62623"],
      [1453, 1499, "Q62623"],
    ],
  ],
  [
    3913,
    "시칠리아",
    "https://www.archcalc.cnr.it/indice/PDF27/06_Bruzelius_Vitolo.pdf#page=1",
    [[1139, 1278, "Q188586"]],
  ],
  [
    3914,
    "사르데냐",
    "https://iris.uniss.it/retrieve/e1dc1a2d-0595-1507-e053-3a05fe0ac7a3/Meloni_G_Periodo_aragonese.pdf#page=6",
    [[1482, 1499]],
  ],
  [
    903,
    "이비사",
    aragon,
    [
      [1236, 1271],
      [1352, 1499],
    ],
  ],
  [
    3698,
    "마요르카",
    aragon,
    [
      [1236, 1271],
      [1352, 1499],
    ],
  ],
  [3699, "메노르카", aragon, [[1352, 1499]]],
]) {
  assert.equal(land[index].length, 1);
  masks[index] = land[index][0];
  const sha256 = createHash("sha256")
    .update(JSON.stringify(masks[index]))
    .digest("hex");

  const { states: all, size } = scan.find((m) => m.index === index);
  for (const [start, end, owner = "Q204920"] of periods) {
    const parts = {};
    const states = all.filter(([, a, b]) => a >= start && b <= end);
    assert.equal(states[0][1], start);
    assert.equal(states.at(-1)[2], end);
    for (const [, , , hits] of states) {
      assert.equal(hits.length, 1);
      const [[id, row, j, area]] = hits;
      assert.equal(id, owner);
      assert(Number.isInteger(row) && area > size / 2 && area < size);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
    rules.push({
      id: "eucoast-" + index + "-" + start,
      owner,
      start,
      end,
      confidence: 1,
      reviewed: false,
      parts,
      name_ko,
      source,
      index,
      sha256,
    });
  }
}
fs.writeFileSync(
  "data-src/europe-1000-islands.json",
  await format(JSON.stringify({ coast: previous.coast, rules, masks }), {
    parser: "json",
  }),
  { flag: "wx" },
);
