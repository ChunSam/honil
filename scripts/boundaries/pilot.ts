import { newOverlap } from "./overlap.ts";
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { geoArea } from "d3-geo";
import type { MultiPolygon } from "polygon-clipping";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import { intersect, bounds, overlaps } from "../remaining/measure.ts";
import { epochs } from "../remaining/fingerprint.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { strips } from "./baseline.ts";
import jpeg from "jpeg-js";
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const atlas = read("base/coast.json");
const land = (x: number, y: number) => isLand(atlas, x, y);
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const isIsland = (f: (typeof overlays)[number]) =>
  f.properties.id.startsWith("austria-1815-");
assert.equal(overlays.filter(isIsland).length, 6);
const parts = (f: PolityFeature) =>
  (f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates) as MultiPolygon;
let failures = 0;
for (const year of [538, 1815, 1818, 2024]) {
  const epoch = epochs().find((e) => e.start <= year && e.end >= year)!;
  const base = toPolities(read("base/" + epoch.file));
  for (const includeIslands of year === 1818 || year === 1815
    ? [false, true]
    : [true]) {
    const rows = displayBorders(
      mergeYear(
        base,
        includeIslands ? overlays : overlays.filter((f) => !isIsland(f)),
        year,
        new Set(),
      ),
    );
    const before = shoreFit(rows, land).map(parts);
    const after = shoreFit(rows, land, true).map(parts);
    const boxes = after.map((p) => bounds(p));
    let pairs = 0,
      changed = 0;
    for (const [i, group] of after.entries()) {
      assert.equal(group.length, before[i].length);
      for (const [j, poly] of group.entries()) {
        const [r, ...holes] = poly;
        assert.deepEqual(holes, before[i][j].slice(1));
        if (JSON.stringify(r) === JSON.stringify(before[i][j][0])) continue;
        changed++;
        assert.deepEqual(r[0], r.at(-1));
        assert(!firstCrossing(r));
        assert(geoArea({ type: "Polygon", coordinates: [r] }) < 2 * Math.PI);
        assert(r.every(([x, y]) => Math.abs(x) <= 180 && Math.abs(y) <= 90));
      }
      for (let j = 0; j < i; j++) {
        if (!overlaps(boxes[i], boxes[j])) continue;
        pairs++;
        const shared = (p: MultiPolygon[]) => intersect(p[i], p[j]);
        const gain = newOverlap(shared(before), shared(after));
        if (gain > 1e-6) {
          console.error(
            year,
            includeIslands,
            rows[i].properties.id,
            rows[j].properties.id,
            gain,
          );
          failures++;
        }
      }
    }
    console.log({ year, includeIslands, rows: rows.length, changed, pairs });
  }
}
for (const name of [
  "france",
  "italy",
  "dalmatia",
  "seto",
  "seto-modern",
  "korea",
  "europe",
  "northeast",
  "brazil",
]) {
  const count = (version: string) =>
    strips(
      jpeg.decode(
        readFileSync("docs/review/boundaries/" + name + "-" + version + ".jpg"),
      ),
    );
  console.log(
    name,
    count("before"),
    name === "dalmatia" ? null : count("pilot"),
    ["italy", "dalmatia"].includes(name) ? count("draft") : null,
  );
}
assert.equal(failures, 0);
