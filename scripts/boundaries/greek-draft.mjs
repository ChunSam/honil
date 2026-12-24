import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { toPolities } from "../../src/data/loader.ts";
import { bounds, overlaps } from "../remaining/measure.ts";
import { detailedLand } from "../build-land.ts";
import clip from "polygon-clipping";
import prior from "../../data-src/aegean-islands.json" with { type: "json" };
const group = [
  [881, "kythera", "키티라", "https://chronique.efa.gr/?id=1946&r=report"],
  [
    888,
    "naxos",
    "낙소스",
    "https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/25563/Sweetman_2019_ChangeResilience_Islands_8_VoR.pdf?sequence=1#page=20",
  ],
  [
    890,
    "tinos",
    "티노스",
    "https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/19872/Rebecca_Sweetman_Alice_Devlin_and_Nefeli_Pir_e_Iliou.pdf#page=7",
  ],
  [
    891,
    "kythnos",
    "키트노스",
    "https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/19872/Rebecca_Sweetman_Alice_Devlin_and_Nefeli_Pir_e_Iliou.pdf#page=7",
  ],
  [
    894,
    "zakynthos",
    "자킨토스",
    "https://visitkefaloniaisland.gr/wp-content/uploads/2022/01/%CE%91-STROLL-DOWN-HIST.-KEFALONIA.pdf#page=18",
  ],
  [
    895,
    "andros",
    "안드로스",
    "https://research-repository.st-andrews.ac.uk/bitstream/handle/10023/25563/Sweetman_2019_ChangeResilience_Islands_8_VoR.pdf?sequence=1#page=20",
  ],
  [
    902,
    "skyros",
    "스키로스",
    "https://oxrep.classics.ox.ac.uk/docs/Stone_Quarries_Database.pdf#page=48",
  ],
  [
    906,
    "lemnos",
    "림노스",
    "https://efales-lem.gr/en/%CF%87%CF%81%CE%BF%CE%BD%CE%BF%CE%BB%CF%8C%CE%B3%CE%B9%CE%BF/",
  ],
  [
    3696,
    "kefalonia",
    "케팔로니아",
    "https://visitkefaloniaisland.gr/wp-content/uploads/2022/01/%CE%91-STROLL-DOWN-HIST.-KEFALONIA.pdf#page=18",
  ],
];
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
const rules = [];
for (const [owner, start, end] of [
  ["Q2277", 1, 394],
  ["Q12544", 395, 499],
]) {
  const states = inv
    .filter((s) => s.start >= start && s.end <= end)
    .map((s) =>
      toPolities(
        JSON.parse(fs.readFileSync("public/data/base/" + s.file)),
      ).find((f) => f.properties.id === owner),
    );
  for (const [index, key, name_ko, source] of group) {
    const [ring] = land[index];
    assert.equal(land[index].length, 1);
    const parts = {};
    for (const f of states) {
      assert.equal(f.geometry.type, "MultiPolygon");
      const matches = f.geometry.coordinates.flatMap((q, i) =>
        overlaps(bounds([q]), bounds([land[index]])) &&
        clip.intersection(q, land[index]).length
          ? [i]
          : [],
      );
      assert.equal(matches.length, 1, key);
      const row = f.properties.row;
      assert(
        row !== undefined &&
          (parts[row] === undefined || parts[row] === matches[0]),
      );
      parts[row] = matches[0];
    }
    rules.push({
      id: (start === 1 ? "empire" : "byzantine") + "-" + key + "-ce",
      owner,
      start,
      end,
      confidence: 1,
      reviewed: false,
      parts,
      name_ko,
      source,
      index,
      sha256: createHash("sha256").update(JSON.stringify(ring)).digest("hex"),
      ring,
    });
  }
}
fs.writeFileSync(
  "docs/review/boundaries/pre-greek/draft.json",
  JSON.stringify({ coast: prior.coast, rules }, null, 2) + "\n",
);
