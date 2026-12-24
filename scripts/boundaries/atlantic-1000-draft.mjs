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
  fs.readFileSync("coverage/boundaries/3-africa-replay/coasts.json"),
);
const rules = [],
  masks = {};

const canary =
  "https://www3.gobiernodecanarias.org/medusa/ecoblog/vsansanc/2020/08/22/cronologia-elemental-de-la-historia-de-canarias/";
for (const [index, name_ko, source, periods] of [
  [
    3693,
    "마데이라",
    "https://www.visitmadeira.com/en/what-to-do/culture-passionates/history/",
    [[1429, 1499, "Q45670"]],
  ],
  [
    3686,
    "산티아구",
    "https://whc.unesco.org/document/152321#page=1",
    [[1463, 1499, "Q45670"]],
  ],
  [
    868,
    "포구",
    "https://almakv.cv/wp-content/uploads/2024/11/AGeneseLinguisticaIlhasSantiagoFogo.pdf#page=2",
    [[1475, 1499, "Q45670"]],
  ],
  [875, "엘이에로", canary, [[1407, 1499]]],
  [3690, "푸에르테벤투라", canary, [[1407, 1499]]],
  [3692, "란사로테", canary, [[1407, 1499]]],
  [3688, "그란카나리아", canary, [[1487, 1499]]],
  [876, "라고메라", canary, [[1492, 1499]]],
  [3689, "테네리페", canary, [[1497, 1499]]],
  [3691, "라팔마", canary, [[1497, 1499]]],
]) {
  assert.equal(land[index].length, 1);
  masks[index] = land[index][0];
  const sha256 = createHash("sha256")
    .update(JSON.stringify(masks[index]))
    .digest("hex");

  const { states: all, size } = scan.find((m) => m.index === index);
  for (const [start, end, owner = "Q217196"] of periods) {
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
      id: "atlantic-" + index + "-" + start,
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
  "data-src/atlantic-1000-islands.json",
  await format(JSON.stringify({ coast: previous.coast, rules, masks }), {
    parser: "json",
  }),
  { flag: "wx" },
);
