import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
import previous from "../../data-src/levant-islands.json" with { type: "json" };
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/3-west-asia/island-scan.json"),
);
const periods = [
  [
    3911,
    "https://assets.cambridge.org/97805211/84342/excerpt/9780521184342_excerpt.pdf#page=5",
    [
      [1000, 1201],
      [1216, 1499, "Q4948"],
    ],
  ],
  [
    3912,
    "https://www.visitcyprus.com/wp-content/uploads/files/PracticalInfo/travel_planner/Travel_Planner_-_English_web.pdf#page=6",
    [
      [1000, 1176],
      [1192, 1486, "Q213638"],
      [1492, 1499, "Q4948"],
    ],
  ],
  [
    43,
    "https://www.etd.ceu.edu/2007/sipos_florian.pdf#page=21",
    [
      [1000, 1084],
      [1099, 1201],
      [1279, 1351],
      [1463, 1499, "Q12560"],
    ],
  ],
  [884, "https://kos.gr/history", [[1000, 1201]]],
  [892, "https://www.visitikaria.gr/en/ikaria/history", [[1000, 1201]]],
  [
    3694,
    "https://www.rhodes.gr/wp-content/uploads/2016/08/RHODESHISTORICALENG_1.pdf#page=1",
    [
      [1000, 1201],
      [1279, 1304],
    ],
  ],
  [
    3697,
    "https://mail.chios.gr/en/kastro-tis-xiou",
    [
      [1000, 1084],
      [1099, 1201],
      [1333, 1343],
      [1352, 1499, "Q174306"],
    ],
  ],
];
const rules = [];
for (const [index, source, intervals] of periods) {
  const { ring, ...mask } = previous.rules.find((r) => r.index === index);
  assert(ring.length);
  for (const [start, end, owner = "Q12544"] of intervals) {
    const parts = {};
    const states = scan.filter(
      ([, a, b, , i]) => i === index && a >= start && Math.min(b, 1499) <= end,
    );
    assert.equal(states[0][1], start);
    assert.equal(Math.min(states.at(-1)[2], 1499), end);
    for (const [, , , , , size, hits] of states) {
      assert.equal(hits.length, 1);
      const [[id, row, j, paint]] = hits;
      assert.equal(id, owner);
      assert(paint > size / 2 && paint < size);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
    rules.push({
      ...mask,
      id: "straits-" + index + "-" + start,
      owner,
      start,
      end,
      confidence: 1,
      reviewed: false,
      parts,
      source,
    });
  }
}
fs.writeFileSync(
  "data-src/straits-islands.json",
  await format(JSON.stringify({ coast: previous.coast, rules }), {
    parser: "json",
  }),
  { flag: "wx" },
);
