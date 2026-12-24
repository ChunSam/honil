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
    "shikoku",
    6732,
    "시코쿠 본섬",
    "https://sitereports.nabunken.go.jp/files/attach/18/18206/13733_2_%E5%8F%A4%E7%94%BA%E9%81%BA%E8%B7%A1.pdf#page=90",
  ],
  [
    "sado",
    3748,
    "사도섬",
    "https://www.city.sado.niigata.jp/uploaded/attachment/15180.pdf#page=40",
  ],
  [
    "tsushima-north",
    1063,
    "쓰시마섬 북부",
    "https://www.city.tsushima.nagasaki.jp/material/files/group/6/keikankeikaku.pdf#page=36",
  ],
  [
    "tsushima-south",
    1060,
    "쓰시마섬 남부",
    "https://www.city.tsushima.nagasaki.jp/material/files/group/6/keikankeikaku.pdf#page=36",
  ],
  [
    "iki",
    1058,
    "이키섬",
    "https://kotobank.jp/word/%E5%A3%B1%E5%B2%90%E5%9B%BD-30106",
  ],
  [
    "dogo",
    1066,
    "오키 도고섬",
    "https://www.pref.shimane.lg.jp/life/bunka/bunkazai/shiseki/sanninshisekinwkaigi/shiseki-exploration/oki-kofun_index.html",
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
for (const [key, start, end, owner, count] of [
  ["nara", 710, 792, "Q189178", 22],
  ["heian", 793, 999, "Q193292", 39],
]) {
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
      for (const p of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
        const box = bounds([p]);
        for (const [, index] of masks)
          if (overlaps(box, bounds([land[index]])))
            assert.deepEqual(clip.intersection(p, land[index]), []);
      }
  }
  for (const [name, index, name_ko, source] of masks) {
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
  "docs/review/boundaries/archipelago-medieval-draft.json",
  JSON.stringify({ coast, rules }),
);
