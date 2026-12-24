import fs from "node:fs";
import assert from "node:assert/strict";
import clip from "polygon-clipping";
import { detailedLand } from "../build-land.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import {
  beforeEastern,
  markEasternIslands,
} from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import bali from "../../data-src/bali-islands.json" with { type: "json" };
import { format } from "prettier";
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const atlas = get("base/coast.json"),
  overlays = runtimeOverlays(get("overlay/east-asia.geojson").features, false);
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const land = (await detailedLand()).features.flatMap((f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates,
);
const island = land[6797],
  java = land[5];
assert.deepEqual([bali.rules[0].ring], island);
assert(!firstCrossing(island[0]));
import { Resvg, initWasm } from "@resvg/resvg-wasm";
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const result = [];
for (const [v, s] of fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .entries()) {
  if (v < 188 || v > 293) continue;
  const rows = mergeYear(
    toPolities(get("base/" + s.file)),
    overlays,
    s.start,
    new Set(s.choices),
  );
  const prev = show(beforeEastern(rows, [6797])),
    next = show(markEasternIslands(rows, s.start, true));
  if (bali.rules[0].reviewed) assert.deepEqual(show(rows), next);
  else assert.deepEqual(show(rows), prev);
  if (v < 280 || v > 292) {
    assert.deepEqual(next, prev);
    continue;
  }
  const i = next.findIndex((f) => f.properties.id === "Q12491027");
  const p = prev[i].geometry.coordinates;
  assert.equal(prev[i].properties.row, 3528);
  assert.deepEqual(next[i].geometry.coordinates, island);
  for (const [j, f] of next.entries()) {
    if (j === i) continue;
    assert.deepEqual(f, prev[j]);
    for (const poly of f.geometry.type === "Polygon"
      ? [f.geometry.coordinates]
      : f.geometry.coordinates)
      if (overlaps(bounds(island), bounds(poly)))
        assert.deepEqual(clip.intersection(island, poly), []);
  }
  const other = land.flatMap((l, k) =>
    k !== 6797 &&
    overlaps(bounds(p), bounds(l)) &&
    clip.intersection(l, p).length
      ? [k]
      : [],
  );
  assert.deepEqual(other, [5]);
  const extra = area(clip.difference(island, p)),
    spill = area(clip.intersection(java, p));
  assert(extra > 0 && spill > 0);
  if (v === 280) {
    const draw = (g, fill) =>
      '<path fill="' +
      fill +
      '" d="' +
      g
        .flat()
        .map(
          (r) =>
            "M" +
            r
              .map(([x, y]) => [(x - 114.1) * 240, (-7.9 - y) * 240].join())
              .join("L") +
            "Z",
        )
        .join("") +
      '"/>';
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="260"><rect width="800" height="260" fill="#184665"/>' +
      [p, island]
        .map(
          (shape, n) =>
            '<svg x="' +
            400 * n +
            '" width="400" height="260">' +
            draw([java, island], "#c2bdad") +
            draw(
              clip.intersection(shape, clip.union(java, island)),
              "#80cbb0",
            ) +
            "</svg>",
        )
        .join("") +
      "</svg>";
    fs.writeFileSync(
      "docs/review/boundaries/bali-preview.png",
      new Resvg(svg).render().asPng(),
    );
  }
  result.push([v, s.start, s.end, extra, spill]);
}
assert.equal(result.length, 13);
fs.writeFileSync(
  "docs/review/boundaries/bali-measures.json",
  await format(JSON.stringify(result), { parser: "json" }),
);
