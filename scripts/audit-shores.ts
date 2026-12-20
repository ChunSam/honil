import { readFileSync } from "node:fs";
import { frames } from "./remaining/export.ts";
import { restoreBorders } from "../src/data/merge.ts";
import { displayBorders } from "../src/globe/border-display.ts";
import { isLand, shoreFit } from "../src/globe/shore-fit.ts";
import type { CoastAtlas } from "../src/globe/world-coast.ts";

const atlas: CoastAtlas = JSON.parse(
  readFileSync("public/data/base/coast.json", "utf8"),
);
const coast = (x: number, y: number) => isLand(atlas, x, y);
const detail = { ...atlas, overview: atlas.overview.slice() };
for (const id of atlas.detail)
  detail.overview[id] = JSON.parse(
    readFileSync("public/data/base/coast/" + id + ".json", "utf8"),
  );
const seen = new Map<string, number>();
const ids = new Set<string>(),
  adjusted = new Set<string>();
let count = 0,
  rows = 0,
  changes = 0,
  before = 0,
  after = 0;
function cuts(ring: number[][]) {
  let total = 0;
  for (let j = 1; j < ring.length; j++) {
    const [x, y] = ring[j - 1],
      dx = ring[j][0] - x,
      dy = ring[j][1] - y;
    const n = Math.ceil(Math.hypot(dx, dy) / 0.0125);
    for (let k = 0; k < n; k++)
      if (isLand(detail, x + (dx * (k + 0.5)) / n, y + (dy * (k + 0.5)) / n))
        total += Math.hypot(dx, dy) / n;
  }
  return total;
}
for (const { rows: fills } of frames(true)) {
  const base = displayBorders(restoreBorders(fills));
  const output = shoreFit(base, coast);
  for (const [i, f] of output.entries()) {
    rows++;
    ids.add(f.properties.id);
    if (f === base[i]) continue;
    changes++;
    adjusted.add(f.properties.id);
    const length = (g: typeof f.geometry) => {
      const key = JSON.stringify(g.coordinates);
      let n = seen.get(key);
      if (n === undefined) {
        n = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).reduce(
          (s, p) => s + cuts(p[0]),
          0,
        );
        seen.set(key, n);
      }
      return n;
    };
    before += length(base[i].geometry);
    after += length(f.geometry);
  }
  if (++count % 100 === 0) console.log(count);
}
console.log({
  count,
  rows,
  ids: ids.size,
  changes,
  adjusted: adjusted.size,
  before,
  after,
});
if (!(after < before)) throw Error("No reduction in land crossings");
