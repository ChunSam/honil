import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
import med from "../../data-src/mediterranean-islands.json" with { type: "json" };
import aegean from "../../data-src/aegean-islands.json" with { type: "json" };
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/2-west-asia/scan.json"),
);
const rules = [];
for (const m of [...med.rules, ...aegean.rules].filter((r) => r.end === 499)) {
  const index = m.index;
  const periods =
    index === 3911
      ? [
          [500, 813],
          [830, 960],
          [962, 999],
        ]
      : index === 3912
        ? [
            [500, 646],
            [970, 999],
          ]
        : index === 3694
          ? [
              [500, 646],
              [682, 999],
            ]
          : [[500, 999]];
  for (const [start, end] of periods) {
    const owner = start === 830 ? "Q603771" : "Q12544";
    const id =
      (start === 830 ? "emirate-" : "byzantine-") +
      m.id.split("-")[1] +
      "-" +
      start;
    const parts = {};
    const states = scan.filter(
      ([, a, b, , i]) => i === index && a >= start && b <= end,
    );
    assert.equal(states[0][1], start);
    assert.equal(states.at(-1)[2], end);
    for (const [, , , , , size, hits] of states) {
      assert.equal(hits.length, 1);
      const [[q, row, j, n]] = hits;
      assert.equal(q, owner);
      assert(n > size / 2);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
    const source =
      index === 3911
        ? "https://www.heraklion.gr/files/items/1/19918/programma_vikelaia_web_sm.pdf#page=1"
        : index === 3912
          ? "https://www.visitcyprus.com/wp-content/uploads/files/audio_guides/written_form/The_Medieval_Castle_of_Paphos_afigisi_en.pdf#page=3"
          : index === 3694
            ? "https://www.rhodes.gr/wp-content/uploads/2016/08/RHODESHISTORICALENG_1.pdf#page=1"
            : "https://books.ub.uni-heidelberg.de/propylaeum/catalog/view/910/1530/97526#page=12";
    rules.push({
      ...m,
      id,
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
  "data-src/levant-islands.json",
  await format(JSON.stringify({ coast: med.coast, rules }), { parser: "json" }),
  { flag: "wx" },
);
