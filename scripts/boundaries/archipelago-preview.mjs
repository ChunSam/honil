import goryeo from "../../data-src/goryeo-islands.json" with { type: "json" };
import process from "node:process";
import fs from "node:fs";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import { detailedLand } from "../build-land.ts";
import { bounds, overlaps } from "../remaining/measure.ts";
import offshore from "../../data-src/offshore-islands.json" with { type: "json" };
import archipelago from "../../data-src/archipelago-islands.json" with { type: "json" };
const extra = process.argv.includes("--offshore");
const korean = process.argv.includes("--goryeo");
const draft = korean ? goryeo : extra ? offshore : archipelago;
const land = (await detailedLand()).features.flatMap(({ geometry: g }) =>
  g.type === "Polygon" ? [g.coordinates] : g.coordinates,
);
const boxes = land.map((p) => bounds([p]));
let svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="700" height="900"><rect width="700" height="900" fill="#184665"/>';
for (const [j, indices] of (korean
  ? [[3386], [1065], [1061], [1067]]
  : extra
    ? [[1316], [1051], [1052], [1053, 1054], [1057]]
    : [[6732], [3748], [1063, 1060], [1058], [1066]]
).entries()) {
  const [a, b, c, d] = bounds(indices.map((k) => land[k]));
  const m = Math.cos(((b + d) * Math.PI) / 360),
    z = Math.min(290 / ((c - a) * m), 155 / (d - b));
  const x = (a + c) / 2,
    y = (b + d) / 2;
  const box = [x - 177 / (z * m), y - 92 / z, x + 177 / (z * m), y + 92 / z];
  for (let i = 0; i < 2; i++) {
    svg +=
      '<svg x="' +
      350 * i +
      '" y="' +
      180 * j +
      '" width="350" height="180" viewBox="0 0 350 180" overflow="hidden">';
    for (const [k, p] of land.entries()) {
      if (!overlaps(box, boxes[k])) continue;
      const target = indices.includes(k);
      const r = target ? draft.rules.find((r) => r.index === k).ring : p[0];
      const path = r
        .map(([u, v]) =>
          [
            (175 + (u - x) * z * m).toFixed(2),
            (90 + (y - v) * z).toFixed(2),
          ].join(),
        )
        .join("L");
      svg +=
        '<path fill="' +
        (target ? (i ? "#80cbb0" : "#ffcd73") : "#7895a6") +
        '" d="M' +
        path +
        'Z"/>';
    }
    svg += "</svg>";
  }
}
svg +=
  '<path d="M350 0V900 M0 180H700 M0 360H700 M0 540H700 M0 720H700" stroke="#fff" opacity=".55"/></svg>';
if (korean) svg = svg.replaceAll('height="900"', 'height="720"');
await initWasm(fs.readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
fs.writeFileSync(
  "docs/review/boundaries/" +
    (korean ? "goryeo" : extra ? "offshore" : "archipelago") +
    "-medieval.png",
  new Resvg(svg).render().asPng(),
);
