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
const base = toPolities(read("base/451.topojson"));
const scene = mergeYear(
  base,
  runtimeOverlays(read("overlay/east-asia.geojson").features, false),
  451,
  new Set(),
).map((f) => ({ ...f, properties: { ...f.properties } }));
const before = show(scene),
  after = show(markDisplayCuts(scene, 451, true));
const multi = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
const overlap = clip.intersection(multi(before[29]), multi(before[32]));
assert(Math.abs(area(overlap) - 18951.972881) < 1e-6);
assert.deepEqual(clip.intersection(multi(after[29]), multi(after[32])), []);
assert.deepEqual(
  clip.xor(
    clip.union(multi(after[29]), multi(after[32])),
    clip.union(multi(before[29]), multi(before[32])),
  ),
  [],
);
for (const [i, f] of before.entries())
  if (i !== 32) assert.deepEqual(f.geometry, after[i].geometry);
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="320"><rect width="900" height="320" fill="#0b1929"/>';
for (const [i, rows] of [before, after].entries()) {
  svg +=
    '<svg x="' +
    (6 + 447 * i) +
    '" y="6" width="441" height="308" overflow="hidden"><rect width="441" height="308" fill="#b4b8a3"/>';
  for (const [parts, color] of [
    [multi(rows[32]), "#76a7dc"],
    [multi(rows[29]), "#dc7892"],
    [i ? [] : overlap, "#ffca63"],
  ]) {
    for (const p of parts) {
      if (!overlaps(bounds([p]), [8, 46, 16, 51])) continue;
      const path = p
        .map(
          (r) =>
            "M" +
            r
              .map(([x, y]) =>
                [220 + (x - 11.9) * 71, 154 - (y - 48.6) * 107].join(),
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
  "docs/review/boundaries/central-ce-hun.png",
  new Resvg(svg + "</svg>").render().asPng(),
);
