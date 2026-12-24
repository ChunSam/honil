import { readFileSync } from "node:fs";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { frames } from "./export.ts";
import { restoreBorders } from "../../src/data/merge.ts";
import { intersect, area, bounds, overlaps } from "./measure.ts";
import type { MultiPolygon } from "polygon-clipping";

const atlas = JSON.parse(readFileSync("public/data/base/coast.json", "utf8"));
const region: MultiPolygon = [
  [
    [
      [125, 33],
      [130, 33],
      [130, 38.5],
      [125, 38.5],
      [125, 33],
    ],
  ],
];
const box = bounds(region);
let changed = 0,
  maxMs = 0,
  elapsed = 0;
let count = 0,
  failures = 0;
for (const { rows, start, end, view } of frames(true)) {
  count++;
  const source = restoreBorders(rows);
  const t = performance.now();
  const rendered = shoreFit(displayBorders(source), (x, y) =>
    isLand(atlas, x, y),
  );
  const dt = performance.now() - t;
  maxMs = Math.max(maxMs, dt);
  elapsed += dt;
  changed += rendered.filter((f, i) => f !== source[i]).length;
  const local = rendered.flatMap(({ geometry, properties }) => {
    const parts = (
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.coordinates
    ) as MultiPolygon;
    const bbox = bounds(parts);
    return overlaps(bbox, box) ? [{ name: properties.name, parts, bbox }] : [];
  });
  for (const [i, a] of local.entries())
    for (const b of local.slice(i + 1)) {
      if (!overlaps(a.bbox, b.bbox)) continue;
      const common = intersect(a.parts, b.parts);
      if (!common.length) continue;
      const km2 = area(intersect(common, region));
      if (km2 > 1e-6) {
        failures++;
        console.error({ start, end, view, a: a.name, b: b.name, km2 });
      }
    }
}
console.log({ count, failures, changed, maxMs, meanMs: elapsed / count });
if (failures) process.exitCode = 1;
