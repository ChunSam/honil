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
const base = toPolities(read("base/443.topojson"));
const scene = mergeYear(
  base,
  runtimeOverlays(read("overlay/east-asia.geojson").features, false),
  443,
  new Set(),
).map((f) =>
  f.properties.row === 1675 || f.properties.row === 1676
    ? { ...f, properties: { ...f.properties } }
    : f,
);
const before = show(scene),
  after = show(markDisplayCuts(scene, 443, true));
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const overlap = clip.intersection(multi(before[45]), multi(before[44]));
assert(Math.abs(area(overlap) - 79732.47621) < 1e-6);
assert.deepEqual(clip.intersection(multi(after[45]), multi(after[44])), []);
assert.deepEqual(
  clip.xor(
    clip.union(multi(after[45]), multi(after[44])),
    clip.union(multi(before[45]), multi(before[44])),
  ),
  [],
);
for (const [i, f] of before.entries())
  if (i !== 44) assert.deepEqual(f.geometry, after[i].geometry);
assert.equal(before[44].properties.row, 1675);
assert.equal(before[45].properties.row, 1676);
assert.deepEqual(clip.difference(multi(before[45]), multi(before[44])), []);
const source = JSON.parse(
  fs.readFileSync("data-raw/cliopatria/cliopatria.geojson"),
).features;
const raw = source[1676].geometry.coordinates;
assert.deepEqual(clip.difference(raw, source[1675].geometry.coordinates), []);
assert(Math.abs(area([raw]) - 79732.471144) < 1e-6);
for (let y = 443; y <= 450; y++) {
  const rows = mergeYear(
    base,
    runtimeOverlays(read("overlay/east-asia.geojson").features, false),
    y,
    new Set(),
  );
  const plain = show(
    rows.map((f) =>
      [1675, 1676].includes(f.properties.row)
        ? { ...f, properties: { ...f.properties } }
        : f,
    ),
  );
  const proposed = show(markDisplayCuts(rows, y, true));
  for (const [i, f] of proposed.entries()) {
    if ([1675, 1676].includes(f.properties.row))
      assert.deepEqual(
        f.geometry,
        after.find((g) => g.properties.row === f.properties.row).geometry,
      );
    if (f.properties.row !== 1675)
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
    [multi(rows[44]), "#76a7dc"],
    [multi(rows[45]), "#dc7892"],
    [i ? [] : overlap, "#ffca63"],
  ]) {
    for (const p of parts) {
      if (!overlaps(bounds([p]), [1, 44, 10, 49])) continue;
      const path = p
        .map(
          (r) =>
            "M" +
            r
              .map(([x, y]) =>
                [220 + (x - 5.83) * 60, 154 - (y - 46.75) * 87].join(),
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
  "docs/review/boundaries/europe-ce-burgundy.png",
  new Resvg(svg + "</svg>").render().asPng(),
);
