import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import console from "node:console";
import assert from "node:assert/strict";
import fs from "node:fs";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { beforeEurope500 } from "./europe-500-camera.ts";
import { capGeometry, surface } from "../../src/globe/surface.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  d = "public/data/",
  atlas = get(d + "base/coast.json"),
  all = runtimeOverlays(get(d + "overlay/east-asia.geojson").features, false);
const path = "coverage/boundaries/europe-500-lossless/screens/",
  data = get(path + "europe-results.json");
const distances = [],
  failures = [];
for (const { v, start, file, choices, frames } of get(path + "index.json")) {
  const mask = start >= 860 && start <= 935;
  const rows = mergeYear(
    toPolities(get(d + "base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const sets = [beforeEurope500(rows), rows].map((r, index) =>
    shoreFit(
      displayBorders(r),
      (x, y) => isLand(atlas, x, y),
      false,
      index === 0 ? "preEurope500" : "current",
    ),
  );
  const ids = sets[0].map(
    (f, i) =>
      JSON.stringify(f.geometry) !== JSON.stringify(sets[1][i].geometry),
  );
  const rings = sets.flatMap((s) =>
    s.flatMap((f, i) => {
      if (!ids[i]) return [];
      const g = capGeometry(f.geometry);
      return g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
    }),
  );
  const pts = data.filter((r) => r[0] === v);
  for (const [j, [y, x, h]] of frames.entries()) {
    await pace();
    const list = pts.filter((r) => r[1] === j);
    if (!list.length) continue;
    const c = Math.PI / 180,
      w = y * c;
    const project =
      (radius) =>
      ([lon, lat]) => {
        const t = (lon - x) * c,
          u = lat * c,
          scale =
            192 /
            Math.tan(25 * c) /
            ((1 + h) / radius -
              Math.sin(u) * Math.sin(w) -
              Math.cos(u) * Math.cos(w) * Math.cos(t));
        return [
          192 + scale * Math.cos(u) * Math.sin(t),
          192 -
            scale *
              (Math.cos(w) * Math.sin(u) -
                Math.sin(w) * Math.cos(u) * Math.cos(t)),
        ];
      };
    const lines = [1 + surface.polity, 1 + surface.polity + 0.0001].flatMap(
      (radius) =>
        rings
          .flatMap((r) => {
            const a = r.map(project(radius));
            return a.slice(1).map(([b, d], i) => [...a[i], b, d]);
          })
          .filter(
            ([a, b, u, w]) =>
              Math.max(a, u) > -20 &&
              Math.max(b, w) > -20 &&
              Math.min(a, u) < 404 &&
              Math.min(b, w) < 404,
          ),
    );
    for (const [, , i, k, delta] of list) {
      let best = Number.POSITIVE_INFINITY;
      for (const [ax, ay, bx, by] of lines) {
        const dx = bx - ax,
          dy = by - ay,
          p = i + 0.5 - ax,
          q = k + 0.5 - ay,
          t = Math.min(
            1,
            Math.max(0, (p * dx + q * dy) / (dx * dx + dy * dy) || 0),
          );
        best = Math.min(best, Math.hypot(p - dx * t, q - dy * t));
      }
      if (!(best < 1) && delta !== 0) {
        failures.push({ v, j, i, k, delta, best });
      }
      distances.push([v, j, i, k, delta, best, mask]);
    }
  }
}
assert.equal(distances.length, data.length);
for (const m of [false, true]) {
  let a = distances.filter((r) => r[6] === m).sort((a, b) => b[5] - a[5]);
  console.log(m, a.length, a.filter((r) => r[5] > 1).length, a.slice(0, 3));
}
fs.writeFileSync(path + "distances.json", JSON.stringify(distances));
console.log("outside edge tolerance", failures.length, failures.slice(0, 3));
assert.equal(failures.length, 0);
