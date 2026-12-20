import fs from "node:fs";
import { format } from "prettier";
import { toPolities } from "../../src/data/loader.ts";
const get = (f) => JSON.parse(fs.readFileSync(f)),
  inv = fs
    .readFileSync("coverage/boundaries/inventory.jsonl", "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse),
  raw = get("data-raw/cliopatria/cliopatria.geojson").features;
const m = (f) =>
  f.geometry.type === "Polygon"
    ? [f.geometry.coordinates]
    : f.geometry.coordinates;
let table = new Map();
import clip from "polygon-clipping";
import { area, bounds } from "../remaining/measure.ts";
const info = [];
for (const [v, o, j, z, l, x] of get(
  "docs/review/boundaries/pre-europe-500/2-europe-islands.json",
).conflicts) {
  const b = inv[v],
    [k, , [u]] = b.output[o],
    [h, , [w]] = b.output[z],
    key = [u, w].join();
  if (table.has(key)) continue;
  const hit = clip.intersection(m(raw[u])[j], m(raw[w])[l]);
  info.push([
    v,
    u,
    j,
    w,
    l,
    k,
    h,
    x,
    area(hit),
    hit.length ? bounds(hit) : null,
  ]);
  let t = toPolities(get("public/data/base/" + b.file)),
    P = t.find((x) => x.properties.row === u),
    Q = t.find((x) => x.properties.row === w);
  let pts = [];
  for (let [f, g, s, d, aPart, bPart] of [
    [P, Q, u, w, j, l],
    [Q, P, w, u, l, j],
  ])
    for (let [x, y] of m(f)[aPart].flat())
      for (let ring of m(g)[bPart])
        for (let n = 1; n < ring.length; n++) {
          let [a, b] = ring[n - 1],
            [c, e] = ring[n],
            dx = c - a,
            dy = e - b,
            k = ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy);
          if (
            k > 1e-8 &&
            k < 1 - 1e-8 &&
            Math.hypot(a + k * dx - x, b + k * dy - y) < 1e-6
          ) {
            let closest = (id, x, y) =>
              m(raw[id])
                .flat(2)
                .filter(([a, b]) => Math.hypot(a - x, b - y) < 1e-6)
                .sort(
                  ([a, b], [c, d]) =>
                    Math.hypot(a - x, b - y) - Math.hypot(c - x, d - y),
                )[0] || [];
            let [A, B] = closest(d, a, b),
              [C, D] = closest(d, c, e),
              [X, Y] = closest(s, x, y);
            let dist =
              Math.abs((X - A) * (D - B) - (Y - B) * (C - A)) /
              Math.hypot(C - A, D - B);
            if (!(dist < 1e-14)) continue;
            const onSegment = (X - A) * (X - C) + (Y - B) * (Y - D) < 0;
            if (
              !onSegment ||
              !m(raw[d])
                .flat()
                .some((r) =>
                  r.some(([x1, y1], i) => {
                    if (!i) return false;
                    const [x0, y0] = r[i - 1];
                    return (
                      (x0 === A && y0 === B && x1 === C && y1 === D) ||
                      (x0 === C && y0 === D && x1 === A && y1 === B)
                    );
                  }),
                )
            )
              throw Error("Missing original edge " + [s, d, x, y]);
            pts.push([s, d, x, y]);
          }
        }
  const boundary = clip.intersection(m(P)[j], m(Q)[l]).flat(2);
  table.set(
    key,
    pts.filter(([, , x, y]) => boundary.some(([a, b]) => a === x && b === y)),
  );
}
const nodes = [
  ...new Map([...table.values()].flat().map((p) => [p.join(), p])).values(),
];
import console from "node:console";
console.log(nodes.length, new Set(nodes.map((p) => p.join())).size);
fs.writeFileSync(
  "docs/review/boundaries/europe-500-contacts.json",
  await format(JSON.stringify(info), { parser: "json" }),
);
fs.writeFileSync(
  "coverage/boundaries/2-europe/interior.json",
  await format(JSON.stringify(nodes), { parser: "json" }),
);
