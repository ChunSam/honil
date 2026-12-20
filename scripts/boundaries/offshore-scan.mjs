import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { detailedLand, landSource as coast } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { bounds, overlaps } from "../remaining/measure.ts";
import clip from "polygon-clipping";
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const overlays = runtimeOverlays(
  get("overlay/east-asia.geojson").features,
  false,
);
const masks = [
  [
    "shodoshima",
    1316,
    "쇼도시마섬",
    "https://www.town.shodoshima.lg.jp/material/files/group/26/02_gaiyou.pdf#page=6",
    710,
  ],
  [
    "yakushima",
    1051,
    "야쿠시마섬",
    "https://kotobank.jp/word/%E9%A6%AD%E8%AC%A8%E9%83%A1-3106457",
    710,
  ],
  [
    "tanegashima",
    1052,
    "다네가시마섬",
    "https://www.city.nishinoomote.lg.jp/material/files/group/15/kuroshioart2.pdf#page=13",
    710,
  ],
  [
    "kamishima",
    1053,
    "아마쿠사 가미시마섬",
    "https://kotobank.jp/word/%E5%A4%A9%E8%8D%89%E9%83%A1-1264063",
    748,
  ],
  [
    "shimoshima",
    1054,
    "아마쿠사 시모시마섬",
    "https://kotobank.jp/word/%E5%A4%A9%E8%8D%89%E9%83%A1-1264063",
    748,
  ],
  [
    "hirado",
    1057,
    "히라도섬",
    "https://kotobank.jp/word/%E5%BA%87%E8%89%AF%E5%B3%B6-3100491",
    806,
  ],
];
const rules = [];
const states = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .filter((s) => s.start >= 500 && s.end <= 999);
assert.equal(states.length, 105);
for (const [key, era, end, owner] of [
  ["nara", 710, 792, "Q189178"],
  ["heian", 793, 999, "Q193292"],
]) {
  for (const [name, index, name_ko, source, first] of masks) {
    const start = Math.max(era, first);
    if (start > end) continue;
    const count = new Map([
      [710, 22],
      [748, 12],
      [793, 39],
      [806, 37],
    ]).get(start);
    const active = states.filter((s) => s.start <= end && s.end >= start);
    assert.equal(active.length, count);
    const parts = {};
    for (const s of active) {
      assert(s.start >= start && s.end <= end);
      const rows = mergeYear(
        toPolities(get("base/" + s.file)),
        overlays,
        s.start,
        new Set(s.choices),
      );
      const matches = rows.filter((f) => f.properties.id === owner);
      assert.equal(matches.length, 1);
      const row = matches[0].properties.row;
      assert(Number.isInteger(row));
      parts[row] = -1;
      for (const { geometry: g } of rows)
        for (const p of g.type === "Polygon"
          ? [g.coordinates]
          : g.coordinates) {
          const box = bounds([p]);
          for (const [, index] of masks)
            if (overlaps(box, bounds([land[index]])))
              assert.deepEqual(clip.intersection(p, land[index]), []);
        }
    }

    assert.equal(land[index].length, 1);
    const ring = land[index][0];
    rules.push({
      id: key + "-" + start + "-" + name,
      owner,
      start,
      end,
      parts,
      reviewed: false,
      confidence: 1,
      name_ko,
      source,
      index,
      sha256: createHash("sha256").update(JSON.stringify(ring)).digest("hex"),
      ring,
    });
  }
}
fs.writeFileSync(
  "docs/review/boundaries/offshore-medieval-draft.json",
  JSON.stringify({ coast, rules }),
);
