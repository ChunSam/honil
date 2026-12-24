import assert from "node:assert/strict";
import fs from "node:fs";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const overlays = runtimeOverlays(
  get("overlay/east-asia.geojson").features,
  false,
);
const rules = [];
import { createHash } from "node:crypto";
import { detailedLand, landSource as coast } from "../build-land.ts";
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
for (const [name, index, name_ko, source] of [
  [
    "awaji",
    1062,
    "아와지섬",
    "https://www.city.awaji.lg.jp/uploaded/attachment/27207.pdf#page=6",
  ],
  [
    "yashiro",
    1059,
    "야시로섬",
    "https://mokkanko.nabunken.go.jp/ja/6AFITC11000222",
  ],
  [
    "kyushu",
    15,
    "규슈 본섬",
    "https://www.city.dazaifu.lg.jp/site/bunkazai/2379.html",
  ],
]) {
  const mask = land[index];
  assert.equal(mask.length, 1);
  const ring = mask[0],
    sha256 = createHash("sha256").update(JSON.stringify(ring)).digest("hex");
  const rows = [];
  for (const [v, s] of fs
    .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse)
    .entries()) {
    if (s.start < 500 || s.start > 999) continue;
    const features = mergeYear(
      toPolities(get("base/" + s.file)),
      overlays,
      s.start,
      new Set(s.choices),
    );
    const hits = [];
    for (const { properties: p, geometry: g } of features)
      for (const [i, part] of (g.type === "Polygon"
        ? [g.coordinates]
        : g.coordinates
      ).entries()) {
        if (!overlaps(bounds([mask]), bounds([part]))) continue;
        const hit = clip.intersection(mask, part);
        if (hit.length)
          hits.push([p.id, p.row, i, area(clip.difference(mask, part))]);
      }
    rows.push([v, s.start, s.end, hits]);
  }
  fs.writeFileSync(
    "coverage/boundaries/2-east-asia/" + name + ".json",
    JSON.stringify(rows),
  );

  assert.equal(rows.length, 105);

  assert.equal(rows.length, 105);
  for (const [key, start, end, owner] of [
    ["nara", index === 15 ? 724 : 710, 792, "Q189178"],
    ["heian", 793, 999, "Q193292"],
  ]) {
    const parts = {};
    for (const [, s, e, hits] of rows) {
      if (s > end || e < start) continue;
      assert(s >= start && e <= end);
      assert.equal(hits.length, 1);
      const [id, row, j, gap] = hits[0];
      assert.equal(id, owner);
      assert.equal(j, 0);
      assert(gap > 0);
      parts[row] = j;
    }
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
      sha256,
      ring,
    });
  }
}
fs.writeFileSync(
  "docs/review/boundaries/japan-medieval-draft.json",
  JSON.stringify({ coast, rules }),
);
