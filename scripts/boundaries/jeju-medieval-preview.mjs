import assert from "node:assert/strict";
import fs from "node:fs";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { markEasternIslands } from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import recipes from "../../data-src/jeju-islands.json" with { type: "json" };
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const atlas = get("base/coast.json"),
  overlays = runtimeOverlays(get("overlay/east-asia.geojson").features, false);
const mask = [recipes.rules[0].ring];
const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
let baseline;
for (const r of recipes.rules) {
  const s = inv.find((s) => s.start === r.start);
  const rows = mergeYear(
    toPolities(get("base/" + s.file)),
    overlays,
    s.start,
    new Set(s.choices),
  );
  const shapes = [rows, markEasternIslands(rows, s.start, true)].map((data) => {
    const f = shoreFit(displayBorders(data), (x, y) =>
      isLand(atlas, x, y),
    ).find((f) => f.properties.id === r.owner);
    const part =
      f.geometry.type === "Polygon"
        ? f.geometry.coordinates
        : f.geometry.coordinates[r.parts[f.properties.row]];
    return clip.intersection(part, mask);
  });
  if (baseline) assert.deepEqual(shapes, baseline);
  baseline = shapes;
}
const path = (polys) =>
  polys
    .flat()
    .map(
      (r) =>
        "M" +
        r
          .map(([x, y]) => [(x - 126.1) * 450, (33.67 - y) * 540].join())
          .join("L") +
        "Z",
    )
    .join("");
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="820" height="320"><rect width="820" height="320" fill="#184665"/>' +
  baseline
    .map(
      (shape, i) =>
        '<g transform="translate(' +
        410 * i +
        ',0)"><path fill="#ffcd73" d="' +
        path([mask]) +
        '"/><path fill="#80cbb0" d="' +
        path(shape) +
        '"/></g>',
    )
    .join("") +
  '<path d="M410 0V320" stroke="#fff" opacity=".45"/></svg>';
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
fs.writeFileSync(
  "docs/review/boundaries/jeju-medieval.png",
  new Resvg(svg).render().asPng(),
);
