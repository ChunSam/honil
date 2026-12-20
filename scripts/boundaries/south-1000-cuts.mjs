import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
const d = "docs/review/boundaries/",
  read = (p) => JSON.parse(fs.readFileSync(p));
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const names = read("public/data/names/ko.json");
const pairs = [
  ["paramara-chandela", "Q7135130", "Q2039087"],
  ["pala-chandela", "Q668412", "Q2039087"],
  ["chauhan-chaulukya", "Q1068371", "Q18211496"],
  ["western-chalukya-paramara", "Q14624218", "Q7135130"],
  ["sena-ganga", "Q2428714", "Q250515"],
  ["ganga-pala", "Q250515", "Q668412"],
  ["ghurid-lohara", "Q199443", "Q1315339"],
  ["khwarazm-lohara", "Q63134381", "Q1315339"],
];
const cases = read(d + "pre-south-1000/post-nodes.json").conflicts;
const draft = [];
let total = 0;
for (const [name, trim, retain] of pairs) {
  let prev;
  for (const [v, i, , j] of cases) {
    const { output, start, end } = inv[v],
      members = [output[i], output[j]];
    const row = (id) => members.find((r) => r[0] === id)?.[2][0];
    if (!row(trim) || !row(retain)) continue;
    if (prev !== v - 1)
      draft.push({
        id: name + "-" + start,
        trim,
        rows: [],
        retain,
        retainRow: [],
        start,
        end,
        confidence: 1,
        reviewed: false,
        source: read(d + "pandya-draft.json")[0].source,
        note_ko:
          names[trim] +
          "·" +
          names[retain] +
          "의 원자료가 겹치는 곳은 " +
          names[retain] +
          " 쪽 외곽을 우선 표시합니다. 실제 귀속은 불확실합니다.",
      });
    const r = draft.at(-1);
    for (const [a, b] of [
      [r.rows, row(trim)],
      [r.retainRow, row(retain)],
    ])
      if (!a.includes(b)) a.push(b);
    r.end = end;
    prev = v;
    total++;
  }
}
assert.equal(total, 84);
assert.equal(draft.length, 9);
for (const a of draft)
  for (const b of draft)
    if (a !== b && a.trim === b.trim)
      assert(a.end < b.start || b.end < a.start);
fs.writeFileSync(
  d + "south-1000-draft.json",
  await format(JSON.stringify(draft), { parser: "json" }),
);
