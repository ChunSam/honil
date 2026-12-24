import process from "node:process";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { markEasternIslands } from "../../src/data/roman-islands.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import japan from "../../data-src/japan-islands.json" with { type: "json" };
import korean from "../../data-src/korean-islands.json" with { type: "json" };
const peninsula = process.argv.includes("--korean");
const recipes = peninsula ? korean : japan;
const frames = peninsula
  ? [
      [3386, 128.62, 34.87, 540],
      [1065, 127.95, 34.82, 730],
      [1061, 126.24, 34.465, 810],
      [1067, 126.455, 37.71, 805],
    ]
  : [
      [1062, 134.845, 34.4, 460],
      [1059, 132.33, 33.89, 950],
      [15, 130.82, 32.48, 65],
    ];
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
    const k = frames.findIndex(([id]) => id === r.index);
    if (groups.has(k)) assert.deepEqual(shapes, groups.get(k).shapes);
    groups.set(k, { shapes, mask });
  }
}
assert.equal(groups.size, frames.length);
const height = 250 * frames.length;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="${height}"><rect width="660" height="${height}" fill="#184665"/>`;
for (const [k, [, cx, cy, scale]] of frames.entries()) {
  const { shapes: baseline, mask } = groups.get(k);
  const path = (polys) =>
    polys
      .flat()
      .map(
        (r) =>
          "M" +
          r
            .map(([x, y]) =>
              [165 + (x - cx) * scale, 125 + (cy - y) * scale * 1.2].join(),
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
  '<path d="M330 0V' +
  height +
  ' M0 250H660 M0 500H660 M0 750H660" stroke="#fff" opacity=".45"/></svg>';
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
fs.writeFileSync(
  "docs/review/boundaries/" +
    (peninsula ? "korean" : "japan") +
    "-medieval.png",
  new Resvg(svg).render().asPng(),
);
