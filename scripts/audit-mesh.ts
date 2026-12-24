import { readFileSync } from "node:fs";
import { frames } from "./remaining/export.ts";
import { restoreBorders } from "../src/data/merge.ts";
import { displayBorders } from "../src/globe/border-display.ts";
import { isLand, shoreFit } from "../src/globe/shore-fit.ts";
import { capGeometry } from "../src/globe/surface.ts";
import type { CoastAtlas } from "../src/globe/world-coast.ts";
import { createHash } from "node:crypto";

Object.assign(globalThis, { window: {} });
const name = "three-conic-polygon-geometry";
const { default: Conic } = await import(name);
const atlas: CoastAtlas = JSON.parse(
  readFileSync("public/data/base/coast.json", "utf8"),
);
const detail = { ...atlas, overview: atlas.overview.slice() };
for (const id of atlas.detail)
  detail.overview[id] = JSON.parse(
    readFileSync("public/data/base/coast/" + id + ".json", "utf8"),
  );
const seen = new Set<string>();
let count = 0,
  polygons = 0,
  rows = 0,
  flagged = 0;
function inspect(poly: number[][][]) {
  const mesh = new Conic(poly, 0, 100, false, true, false, 1);
  const ix = mesh.index.array,
    pos = mesh.getAttribute("position");
  const point = (i: number) =>
    [Math.atan2(pos.getX(i), pos.getZ(i)), Math.asin(pos.getY(i) / 100)].map(
      (v) => (v * 180) / Math.PI,
    );
  const edges = new Set<number>(),
    size = pos.count;
  for (let i = 0; i < ix.length; i++) {
    const a = ix[i],
      b = ix[i % 3 === 2 ? i - 2 : i + 1],
      k = Math.min(a, b) * size + Math.max(a, b);
    if (!edges.delete(k)) edges.add(k);
  }
  mesh.dispose();
  const grid = new Map<number, number[][]>();
  for (const r of poly)
    for (let i = 1; i < r.length; i++) {
      const [x, y] = r[i - 1],
        [u, v] = r[i];
      for (
        let a = Math.floor(Math.min(x, u) - 0.02);
        a <= Math.max(x, u) + 0.02;
        a++
      )
        for (
          let b = Math.floor(Math.min(y, v) - 0.02);
          b <= Math.max(y, v) + 0.02;
          b++
        ) {
          const key = a * 256 + b;
          const list = grid.get(key) ?? [];
          list.push([x, y, u - x, v - y]);
          grid.set(key, list);
        }
    }
  let worst = 0.015,
    location: number[] = [];
  for (const k of edges) {
    const [a, b] = point(Math.floor(k / size)),
      [c, d] = point(k % size);
    if (Math.abs(a - c) > 180 || Math.hypot(c - a, d - b) < 0.03) continue;
    const x = (a + c) / 2,
      y = (b + d) / 2;
    let dist = Infinity;
    for (const [u, v, dx, dy] of grid.get(
      Math.floor(x) * 256 + Math.floor(y),
    ) ?? []) {
      const t = Math.max(
        0,
        Math.min(1, ((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy) || 0),
      );
      dist = Math.min(dist, Math.hypot(x - u - t * dx, y - v - t * dy));
      if (dist <= worst) break;
    }
    if (dist > worst && isLand(detail, x, y)) {
      worst = dist;
      location = [x, y, dist];
    }
  }
  return location;
}
for (const { rows: fills, start } of frames(true)) {
  const output = shoreFit(displayBorders(restoreBorders(fills)), (x, y) =>
    isLand(atlas, x, y),
  );
  for (const f of output) {
    rows++;
    const g = capGeometry(f.geometry);
    for (const poly of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
      const key = createHash("sha256")
        .update(JSON.stringify(poly))
        .digest("hex");
      if (seen.has(key)) continue;
      seen.add(key);
      polygons++;
      const hit = inspect(poly);
      if (hit.length) {
        flagged++;
        console.log([start, f.properties.id, ...hit].join(","));
      }
    }
  }
  if (++count % 50 === 0) console.error({ count, rows, polygons, flagged });
}
console.error({ count, rows, polygons, flagged });
