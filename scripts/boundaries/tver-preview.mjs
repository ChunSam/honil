import fs from "node:fs";
import assert from "node:assert/strict";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import clip from "polygon-clipping";
import { area, bounds, overlaps } from "../remaining/measure.ts";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { markDisplayCuts } from "../../src/data/display-cuts.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
const read = (f) => JSON.parse(fs.readFileSync("public/data/" + f));
const atlas = read("base/coast.json");
const show = (rows) =>
  shoreFit(displayBorders(rows), (x, y) => isLand(atlas, x, y));
const base = toPolities(read("base/1482.topojson"));
const scene = mergeYear(
  base,
  runtimeOverlays(read("overlay/east-asia.geojson").features, false),
  1482,
  new Set(),
).map((f) =>
  f.properties.row === 7219 || f.properties.row === 7213
    ? { ...f, properties: { ...f.properties } }
    : f,
);
const before = show(scene),
  after = show(markDisplayCuts(scene, 1482, true));
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const overlap = clip.intersection(multi(before[107]), multi(before[112]));
assert(Math.abs(area(overlap) - 6875.014586) < 1e-6);
assert.deepEqual(clip.intersection(multi(after[107]), multi(after[112])), []);
assert.deepEqual(
  clip.xor(
    clip.union(multi(after[107]), multi(after[112])),
    clip.union(multi(before[107]), multi(before[112])),
  ),
  [],
);
for (const [i, f] of before.entries())
  if (i !== 112) assert.deepEqual(f.geometry, after[i].geometry);
assert.equal(before[112].properties.row, 7219);
assert.equal(before[107].properties.row, 7213);
assert.deepEqual(clip.difference(multi(before[107]), multi(before[112])), []);
const source = JSON.parse(
  fs.readFileSync("data-raw/cliopatria/cliopatria.geojson"),
).features;
const raw = source[7213].geometry.coordinates;
assert.deepEqual(clip.difference(raw, source[7219].geometry.coordinates), []);
assert(Math.abs(area([raw]) - 6875.015935) < 1e-6);
for (let y = 1482; y <= 1486; y++) {
  const rows = mergeYear(
    base,
    runtimeOverlays(read("overlay/east-asia.geojson").features, false),
    y,
    new Set(),
  );
  const plain = show(
    rows.map((f) =>
      [7219, 7213].includes(f.properties.row)
        ? { ...f, properties: { ...f.properties } }
        : f,
    ),
  );
  const proposed = show(markDisplayCuts(rows, y, true));
  for (const [i, f] of proposed.entries()) {
    if ([7219, 7213].includes(f.properties.row))
      assert.deepEqual(
        f.geometry,
        after.find((g) => g.properties.row === f.properties.row).geometry,
      );
    if (f.properties.row !== 7219)
      assert.deepEqual(f.geometry, plain[i].geometry);
  }
}
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="320"><rect width="900" height="320" fill="#0b1929"/>';
for (const [i, rows] of [before, after].entries()) {
  svg +=
    '<svg x="' +
    (6 + 447 * i) +
    '" y="6" width="441" height="308" overflow="hidden"><rect width="441" height="308" fill="#b4b8a3"/>';
  for (const [parts, color] of [
    [multi(rows[112]), "#76a7dc"],
    [multi(rows[107]), "#dc7892"],
    [i ? [] : overlap, "#ffca63"],
  ]) {
    for (const p of parts) {
      if (!overlaps(bounds([p]), [34, 55, 39, 59])) continue;
      const path = p
        .map(
          (r) =>
            "M" +
            r
              .map(([x, y]) =>
                [220 + (x - 36.85) * 115, 154 - (y - 57.28) * 208].join(),
              )
              .join("L") +
            "Z",
        )
        .join("");
      svg +=
        '<path fill="' +
        color +
        '" d="' +
        path +
        '" fill-rule="evenodd" stroke="#223648" stroke-width="1"/>';
    }
  }
  svg += "</svg>";
}
fs.writeFileSync(
  "docs/review/boundaries/tver-preview.png",
  new Resvg(svg + "</svg>").render().asPng(),
);
