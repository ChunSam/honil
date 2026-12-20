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
  JSON.parse(fs.readFileSync("data-src/east-asia-islands.json")).rules.at(-1)
    .ring,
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
  "coverage/boundaries/2-east-asia/jeju.json",
  JSON.stringify(rows),
);
import assert from "node:assert/strict";
const template = JSON.parse(fs.readFileSync("data-src/east-asia-islands.json"));
assert.equal(rows.length, 105);
const rules = [
  ["tamna", 500, 681, "Q28057"],
  ["silla", 748, 935, "Q715257"],
  ["tamna", 936, 999, "Q28057"],
].map(([key, start, end, owner]) => {
  const parts = {};
  for (const [, s, e, hits] of rows) {
    if (s >= 682 && e <= 747) assert.equal(hits.length, 0);
    if (s > end || e < start) continue;
    assert(s >= start && e <= end);
    assert.equal(hits.length, 1);
    const [id, row, j] = hits[0];
    assert.equal(id, owner);
    assert.equal(j, 0);
    parts[row] = j;
  }
  return {
    ...template.rules.at(-1),
    id: key + "-" + start + "-jeju",
    owner,
    start,
    end,
    parts,
    confidence: key === "silla" ? 1 : 2,
    reviewed: false,
  };
});
fs.writeFileSync(
  "docs/review/boundaries/jeju-medieval-draft.json",
  JSON.stringify({ coast: template.coast, rules }),
);
