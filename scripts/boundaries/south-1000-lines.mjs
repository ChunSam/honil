import { auditBudget } from "./budget.ts";
const pace = auditBudget();
import console from "node:console";
import assert from "node:assert/strict";
import fs from "node:fs";
import { toPolities } from "../../src/data/loader.ts";
import { mergeYear, runtimeOverlays } from "../../src/data/merge.ts";
import { displayBorders } from "../../src/globe/border-display.ts";
import { shoreFit, isLand } from "../../src/globe/shore-fit.ts";
import { beforeLanka } from "../../src/data/roman-islands.ts";
import { withoutSouth500 } from "../../src/data/display-cuts.ts";
import { capGeometry, surface } from "../../src/globe/surface.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  d = "public/data/",
  atlas = get(d + "base/coast.json"),
  all = runtimeOverlays(get(d + "overlay/east-asia.geojson").features, false);
const path = "coverage/boundaries/south-1000-lossless/screens/",
  data = get(path + "south-results.json");
const applications = ["kutch", "pandya", "south-1000"].flatMap((name) =>
  get("docs/review/boundaries/" + name + "-measures.json"),
);
const interior = [];
const distances = [],
  failures = [];
for (const { v, start, file, choices, frames } of get(path + "index.json")) {
  await pace();
  const mask = [304, 305, 306, 307, 313].includes(v);
  const rows = mergeYear(
    toPolities(get(d + "base/" + file)),
    all,
    start,
    new Set(choices),
  );
  const sets = [withoutSouth500(beforeLanka(rows)), rows].map((r) =>
    shoreFit(displayBorders(r), (x, y) => isLand(atlas, x, y)),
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
        // Check the removed overlap interior separately from the stroke.
        const inside = (features, row) => {
          const g = capGeometry(
            features.find((f) => f.properties.row === row).geometry,
          );
          return (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some(
            (poly) =>
              poly.reduce((odd, ring) => {
                const points = ring.map(project(1 + surface.polity));
                for (let z = 1; z < points.length; z++) {
                  const [a, b] = points[z - 1],
                    [u, w] = points[z];
                  if (
                    b > k + 0.5 !== w > k + 0.5 &&
                    i + 0.5 < a + ((u - a) * (k + 0.5 - b)) / (w - b)
                  )
                    odd = !odd;
                }
                return odd;
              }, false),
          );
        };
        const match = applications.find(
          ([state, , , trim, keep]) =>
            state === v &&
            inside(sets[0], trim) &&
            !inside(sets[1], trim) &&
            inside(sets[0], keep) &&
            inside(sets[1], keep),
        );
        if (match) interior.push([v, j, i, k, delta, match[3], match[4]]);
        else failures.push({ v, j, i, k, delta, best });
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
fs.writeFileSync(path + "interior.json", JSON.stringify(interior));
console.log("Matched interiors", interior.length);
assert.equal(failures.length, 0);
