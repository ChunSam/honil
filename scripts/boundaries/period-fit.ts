// Compare the general coast fit with the previous display over a whole period.
// Usage: node scripts/boundaries/period-fit.ts START END [--full-speed]
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { geoArea } from "d3-geo";
import type { MultiPolygon } from "polygon-clipping";
import { toPolities, type PolityFeature } from "../../src/data/loader.ts";
import { mergeDisplayYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { firstCrossing } from "../../src/globe/ring-check.ts";
import { isLand, shoreFit } from "../../src/globe/shore-fit.ts";
import built from "../../src/data/island-groups.json" with { type: "json" };
import {
  setIslandGroups,
  type IslandGroups,
} from "../../src/data/island-groups.ts";
import { epochs } from "../remaining/fingerprint.ts";
import { area, bounds, intersect, overlaps } from "../remaining/measure.ts";
import { auditBudget } from "./budget.ts";
import { newOverlap } from "./overlap.ts";

const [from, to] = process.argv.slice(2, 4).map(Number);
assert(from <= to);
const read = (file: string) =>
  JSON.parse(readFileSync("public/data/" + file, "utf8"));
const atlas = read("base/coast.json");
const land = (x: number, y: number) => isLand(atlas, x, y);
const overlays = runtimeOverlays(
  read("overlay/east-asia.geojson").features,
  false,
);
const parts = (f: PolityFeature) =>
  (f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates) as MultiPolygon;
const pace = auditBudget();
// Full outlines of every state would exhaust memory.
const digests = new WeakMap<object, string>();
function digest(poly: object) {
  let found = digests.get(poly);
  if (!found) {
    found = createHash("sha1").update(JSON.stringify(poly)).digest("base64");
    digests.set(poly, found);
  }
  return found;
}
const seen = new Set<string>();
const problems: unknown[] = [];
const rows = [];
let seam = 0;
for (const e of epochs().filter((e) => e.end >= from && e.start <= to)) {
  const year = Math.max(e.start, from);
  const base = toPolities(read("base/" + e.file));
  const merged = displayBorders(
    mergeDisplayYear(base, overlays, year, new Set()),
  );
  let t = performance.now();
  const before = shoreFit(merged, land).map(parts);
  const old = performance.now() - t;
  t = performance.now();
  const after = shoreFit(merged, land, true).map(parts);
  const ms = performance.now() - t;
  let changed = 0;
  const moved = after.map((group, i) => {
    assert.equal(group.length, before[i].length);
    return group.map((poly, j) => {
      if (JSON.stringify(poly) === JSON.stringify(before[i][j])) return false;
      changed++;
      const [ring] = poly;
      const id = [year, merged[i].properties.id, j];
      if (firstCrossing(ring)) problems.push(["crossing", ...id]);
      if (geoArea({ type: "Polygon", coordinates: [ring] }) > 2 * Math.PI)
        problems.push(["inverted", ...id]);
      if (ring.some(([x, y]) => Math.abs(x) > 180 || Math.abs(y) > 90))
        problems.push(["range", ...id]);
      return true;
    });
  });
  for (const [i, group] of after.entries())
    for (const [j, poly] of group.entries())
      for (const [k, other] of after.entries())
        for (const [l, q] of other.entries()) {
          if (k > i || (k === i && l >= j)) break;
          if (!moved[i][j] && !moved[k][l]) continue;
          if (!overlaps(bounds([poly]), bounds([q]))) continue;
          const key = digest(poly) + digest(q);
          if (seen.has(key)) continue;
          seen.add(key);
          await pace();
          const shared = intersect([poly], [q]);
          if (!shared.length || area(shared) < 1e-6) continue;
          const gain = newOverlap(
            intersect([before[i][j]], [before[k][l]]),
            shared,
          );
          if (gain > 1e-6)
            problems.push([
              "overlap",
              year,
              merged[i].properties.id,
              merged[k].properties.id,
              gain,
              bounds(shared),
            ]);
        }
  // Island outlines may replace rough pieces, so match the rest by shape.
  setIslandGroups(built as IslandGroups, true);
  const full = shoreFit(
    displayBorders(mergeDisplayYear(base, overlays, year, new Set())),
    land,
    true,
  );
  setIslandGroups();
  let islands = 0;
  const known = new Set(after.flat().map(digest));
  const pieces = full.flatMap((f) =>
    parts(f).map((poly) => ({
      id: f.properties.id,
      poly,
      box: bounds([poly]),
      key: digest(poly),
      added: !known.has(digest(poly)),
    })),
  );
  for (const [i, a] of pieces.entries()) {
    if (!a.added) continue;
    islands++;
    for (const [j, b] of pieces.entries()) {
      if (i === j || (b.added && j < i) || !overlaps(a.box, b.box)) continue;
      const key = a.key + b.key + (a.id === b.id);
      if (seen.has(key)) continue;
      seen.add(key);
      await pace();
      const shared = area(intersect([a.poly], [b.poly]));
      // Rounded patches of one country may share an eleven metre seam.
      if (a.id === b.id) seam = Math.max(seam, shared);
      if (shared > (a.id === b.id ? 0.5 : 1e-6)) {
        problems.push(["island", year, a.id, b.id, shared, a.box]);
        console.log(JSON.stringify(problems.at(-1)));
      }
    }
  }
  rows.push({
    year,
    changed,
    islands,
    old: Math.round(old),
    ms: Math.round(ms),
  });
  console.log(JSON.stringify(rows.at(-1)), problems.length);
}
mkdirSync("coverage/boundaries", { recursive: true });
writeFileSync(
  `coverage/boundaries/fit-${from}-${to}.json`,
  JSON.stringify({ rows, problems }, null, 1),
);
console.log("largest same-country seam km²", seam);
console.log(JSON.stringify(problems.slice(0, 40), null, 1));
process.exitCode = problems.length ? 1 : 0;
