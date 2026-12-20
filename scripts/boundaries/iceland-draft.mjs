import fs from "node:fs";
import assert from "node:assert/strict";
import { toPolities } from "../../src/data/loader.ts";
import { format } from "prettier";
const file = "data-src/display-omissions.json";
const rules = JSON.parse(fs.readFileSync(file));
assert(!rules.some((r) => r.owner === "Q46370"));
const parts = {},
  rings = [];
for (const { file, start, end } of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .slice(262, 282)) {
  const f = toPolities(
    JSON.parse(fs.readFileSync("public/data/base/" + file)),
  ).find((f) => f.properties.id === "Q46370" && !f.properties.group);
  const { row, from, to } = f.properties;
  assert(from <= start && to >= end);
  const c = f.geometry.coordinates;
  const j = c.length - (start < 875 ? 4 : 3);
  const indices = c.slice(j).map((p) => {
    assert.equal(p.length, 1);
    assert.equal(p[0].length, 5);
    assert(p[0].every(([x, y]) => x > -25 && x < -14 && y > 64 && y < 67));
    const index = rings.findIndex(
      (r) => JSON.stringify(r) === JSON.stringify(p[0]),
    );
    return index < 0 ? rings.push(p[0]) - 1 : index;
  });
  parts[row] = [from, to, j, ...indices];
}
rules.push({
  id: "west-franks-iceland-860",
  owner: "Q46370",
  start: 860,
  end: 935,
  confidence: 1,
  reviewed: false,
  parts,
  rings,
  note_ko:
    "아이슬란드에서 서프랑크 왕국의 지배 근거가 부족한 도형은 제외했습니다. 해당 지역의 귀속은 미확정입니다.",
  source:
    "https://www.thingvellir.is/en/education/history/settlement-of-iceland/",
  additional:
    "https://www.larousse.fr/encyclopedie/divers/trait%C3%A9_de_Verdun/148594",
});
fs.writeFileSync(file, await format(JSON.stringify(rules), { parser: "json" }));
