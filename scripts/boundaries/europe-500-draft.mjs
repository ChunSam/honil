import fs from "node:fs";
import assert from "node:assert/strict";
import { format } from "prettier";
import italian from "../../data-src/italian-balearic-islands.json" with { type: "json" };
import greek from "../../data-src/greek-islands.json" with { type: "json" };
const scan = JSON.parse(
  fs.readFileSync("coverage/boundaries/2-europe/scan.json"),
);
const rules = [];
const sicily =
  "https://www.treccani.it/enciclopedia/sicilia_%28Dizionario-di-Storia%29/";
const sardinia =
  "https://www.sardegnacultura.it/en/categories/storia/bizantino";
const corsica = "https://artistproject.metmuseum.org/toah/ht/06/eust.html";
const balearic =
  "https://diposit.ub.edu/dspace/bitstream/2445/217765/7/1-s2.0-S2352409X24000105-main.pdf#page=2";
const cordoba =
  "https://www.museudemanacor.com/en/museum/permanent-exhibition/islamic-hall";
const ionian =
  "https://visitkefaloniaisland.gr/wp-content/uploads/2022/01/%CE%91-STROLL-DOWN-HIST.-KEFALONIA.pdf#page=23";
const aegean =
  "https://bora.uib.no/bora-xmlui/bitstream/handle/1956/24213/Abstracts.pdf?isAllowed=y&sequence=27#page=5";
const periods = {
  3913: [
    [500, 533, sicily],
    [536, 545, sicily],
    [555, 824, sicily],
  ],
  3914: [
    [500, 533, sardinia],
    [555, 839, sardinia],
  ],
  3915: [
    [500, 533, corsica],
    [555, 723, corsica],
    [732, 771, corsica],
  ],
  910: [[644, 771, "https://www.treccani.it/enciclopedia/elba/"]],
};
for (const k of [3698, 3699])
  periods[k] = [
    [500, 533, balearic],
    [536, 704, balearic],
    [911, 925, cordoba],
    [936, 999, cordoba],
  ];
for (const k of [894, 3696])
  periods[k] = [
    [500, 601, ionian],
    [800, 999, ionian],
  ];
periods[888] = [
  [
    500,
    813,
    "https://www.naxos.gr/wp-content/uploads/2018/04/Naxos-Guide-EN.pdf#page=13",
  ],
];
for (const m of [...italian.rules, ...greek.rules].filter(
  (r) => r.end === 438 || r.end === 499,
)) {
  for (const [start, end, source] of periods[m.index] ?? [[500, 601, aegean]]) {
    const a = scan.filter(
      (r) => r[4] === m.index && r[1] >= start && r[2] <= end,
    );
    assert.equal(a[0][1], start);
    assert.equal(a.at(-1)[2], end);
    const owner = a[0][6][0][0],
      parts = {};
    for (const [, , , , , size, hits] of a) {
      assert.equal(hits.length, 1);
      const [[q, row, j, painted]] = hits;
      assert.equal(q, owner);
      assert(painted > size / 2);
      assert.equal(parts[row] ?? j, j);
      parts[row] = j;
    }
    rules.push({
      ...m,
      id: "med-" + m.id.split("-")[1] + "-" + start,
      owner,
      start,
      end,
      parts,
      confidence: 1,
      reviewed: false,
      source,
    });
  }
}
fs.writeFileSync(
  "data-src/medieval-europe-islands.json",
  await format(JSON.stringify({ coast: italian.coast, rules }), {
    parser: "json",
  }),
);
