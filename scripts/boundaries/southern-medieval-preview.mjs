import assert from "node:assert/strict";
import fs from "node:fs";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { markEasternIslands } from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import recipes from "../../data-src/southern-islands.json" with { type: "json" };
const get = (p) => JSON.parse(fs.readFileSync("public/data/" + p));
const atlas = get("base/coast.json"),
  overlays = runtimeOverlays(get("overlay/east-asia.geojson").features, false);

const inv = fs
  .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const groups = new Map();
for (const s of inv) {
  if (s.start < 500 || s.start > 999) continue;
  for (const r of recipes.rules.filter(
    (r) => s.start >= r.start && s.end <= r.end,
  )) {
    const mask = [r.ring];
    const rows = mergeYear(
      toPolities(get("base/" + s.file)),
      overlays,
      s.start,
      new Set(s.choices),
    );
    const shapes = [rows, markEasternIslands(rows, s.start, true)].map(
      (data) => {
        const f = shoreFit(displayBorders(data), (x, y) =>
          isLand(atlas, x, y),
        ).find((f) => f.properties.id === r.owner);
        const part =
          f.geometry.type === "Polygon"
            ? f.geometry.coordinates
            : f.geometry.coordinates[r.parts[f.properties.row]];
        return clip
          .intersection(part, mask)
          .map((p) =>
            p.map((r) => r.map((pt) => pt.map((v) => Number(v.toFixed(9))))),
          );
      },
    );
    const k = r.index === 1438 ? 2 : s.start >= 880 && s.start <= 883 ? 1 : 0;
    if (groups.has(k)) assert.deepEqual(shapes, groups.get(k).shapes);
    groups.set(k, { shapes, mask });
  }
}
assert.equal(groups.size, 3);
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="660" height="750"><rect width="660" height="750" fill="#184665"/>';
for (let k = 0; k < 3; k++) {
  const { shapes: baseline, mask } = groups.get(k);
  const [cx, cy] = k === 2 ? [117.424, 23.673] : [113.946, 22.271];
  const path = (polys) =>
    polys
      .flat()
      .map(
        (r) =>
          "M" +
          r
            .map(([x, y]) =>
              [165 + (x - cx) * 1020, 125 + (cy - y) * 1100].join(),
            )
            .join("L") +
          "Z",
      )
      .join("");
  svg += baseline
    .map(
      (shape, i) =>
        '<g transform="translate(' +
        330 * i +
        "," +
        250 * k +
        ')"><path fill="#ffcd73" d="' +
        path([mask]) +
        '"/><path fill="#80cbb0" d="' +
        path(shape) +
        '"/></g>',
    )
    .join("");
}
svg +=
  '<path d="M330 0V750 M0 250H660 M0 500H660" stroke="#fff" opacity=".45"/></svg>';
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
fs.writeFileSync(
  "docs/review/boundaries/southern-medieval.png",
  new Resvg(svg).render().asPng(),
);
