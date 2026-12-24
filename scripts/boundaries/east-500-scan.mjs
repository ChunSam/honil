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
const mask = [
  JSON.parse(fs.readFileSync("data-src/east-asia-islands.json")).rules[0].ring,
];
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
  "coverage/boundaries/2-east-asia/zhoushan.json",
  JSON.stringify(rows),
);
import assert from "node:assert/strict";
const template = JSON.parse(fs.readFileSync("data-src/east-asia-islands.json"));
assert.equal(rows.length, 105);
const rules = [
  ["qi", 500, 500],
  ["liang", 510, 545],
  ["chen", 561, 586],
  ["sui", 592, 616],
  ["tang", 626, 675],
  ["tang", 676, 899],
  ["wuyue", 911, 969],
  ["song", 980, 999],
].map(([key, start, end]) => {
  const active = rows.filter(([, s, e]) => s <= end && e >= start);
  assert.equal(active[0][1], start);
  assert.equal(active.at(-1)[2], end);
  const owner = active[0][3][0][0],
    parts = {};
  for (const [, s, e, hits] of active) {
    assert(s >= start && e <= end);
    assert.equal(hits.length, 1);
    const [id, row, j, gap] = hits[0];
    assert.equal(id, owner);
    assert(Math.abs(gap - 88.383419) < 1e-6);
    if (Object.hasOwn(parts, row)) assert.equal(parts[row], j);
    parts[row] = j;
  }
  return {
    ...template.rules[0],
    id: key + "-" + start + "-zhoushan",
    start,
    end,
    owner,
    parts,
    reviewed: false,
    confidence: 2,
    source:
      "https://zsdag.zhoushan.gov.cn/attach/0/10dh-2/%E5%AE%9A%E6%B5%B7%E5%B9%B4%E9%89%B42017%282%29.pdf#page=125",
  };
});
fs.writeFileSync(
  "docs/review/boundaries/zhoushan-medieval-draft.json",
  JSON.stringify({ coast: template.coast, rules }),
);
